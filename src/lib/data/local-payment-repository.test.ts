import { describe, expect, it } from 'vitest';
import { PaymentError } from '../payments/payment-error';
import type { PaymentRecord, PaymentShare } from '../payments/payment-model';
import { checkPaymentAllowed } from '../payments/payment-rules';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';
import { LocalPaymentRepository } from './local-payment-repository';

const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };

describe('F-64 AK21: Verbuchen ist idempotent', () => {
  it('F-64 AK21: dieselbe Zahlung cs_test_a1 zweimal verbucht ergibt genau einen Eintrag mit 5000 Cent', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.recordPayment(payment);
    await repository.recordPayment(payment);
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([payment]);
  });

  it('F-64 AK21: ohne Zahlung ist die Liste leer, andere Buchungen bleiben getrennt', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([]);
    await repository.recordPayment(payment);
    expect(await repository.listPayments('andere-buchung')).toEqual([]);
  });

  it('F-64 AK21: eine zweite Zahlung mit anderer Session-Kennung wird zusätzlich gespeichert', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.recordPayment(payment);
    await repository.recordPayment({ ...payment, checkoutSessionId: 'cs_test_a2', amountCents: 1000 });
    expect((await repository.listPayments('demo-anfrage-lea')).map((entry) => entry.checkoutSessionId)).toEqual(['cs_test_a1', 'cs_test_a2']);
  });

  it('F-64 AK21: beschädigter Speicher ergibt eine leere Liste statt einer Ausnahme', async () => {
    const storage = createMemoryStorage();
    storage.setItem('sportmate.payments', '{kaputt');
    expect(await new LocalPaymentRepository({ storage }).listPayments('demo-anfrage-lea')).toEqual([]);
  });
});

describe('F-64 AK22: Zahlungen überleben das Neuladen', () => {
  it('F-64 AK22: neu gebaute Dienste mit demselben dauerhaften Speicher liefern die Zahlung weiter', async () => {
    const persistent = createMemoryStorage();
    const first = buildLocalServices({ events: createMemoryStorage(), persistent });
    await first.payments?.recordPayment(payment);
    const reloaded = buildLocalServices({ events: createMemoryStorage(), persistent });
    expect(await reloaded.payments?.listPayments('demo-anfrage-lea')).toEqual([payment]);
  });
});

describe('F-65 AK9: Zahlungsart speichern', () => {
  const deposit = { mode: 'deposit', depositPercent: 20 } as const;

  it('F-65 AK9: ohne gespeicherten Plan liefert getPaymentPlan { mode: "full" }', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    expect(await repository.getPaymentPlan('demo-anfrage-lea')).toEqual({ mode: 'full' });
  });

  it('F-65 AK9: der gespeicherte Plan bleibt nach dem Neubau der Dienste erhalten', async () => {
    const persistent = createMemoryStorage();
    const first = buildLocalServices({ events: createMemoryStorage(), persistent });
    expect(await first.payments?.savePaymentPlan('demo-anfrage-lea', deposit)).toEqual(deposit);
    const reloaded = buildLocalServices({ events: createMemoryStorage(), persistent });
    expect(await reloaded.payments?.getPaymentPlan('demo-anfrage-lea')).toEqual(deposit);
    expect(await reloaded.payments?.getPaymentPlan('andere-buchung')).toEqual({ mode: 'full' });
  });

  it('F-65 AK9: ein ungültiger Prozentwert (100) wird mit der Meldung aus AK3 abgelehnt und nicht gespeichert', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await expect(repository.savePaymentPlan('demo-anfrage-lea', { mode: 'deposit', depositPercent: 100 })).rejects.toThrow('Bitte eine Anzahlung zwischen 1 und 99 % angeben.');
    expect(await repository.getPaymentPlan('demo-anfrage-lea')).toEqual({ mode: 'full' });
  });

  it('F-65 AK5: nach der ersten Zahlung lässt sich der Plan nicht mehr ändern', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.savePaymentPlan('demo-anfrage-lea', deposit);
    await repository.recordPayment({ ...payment, amountCents: 1000 });
    await expect(repository.savePaymentPlan('demo-anfrage-lea', { mode: 'full' })).rejects.toThrow('Die Zahlungsart lässt sich nach der ersten Zahlung nicht mehr ändern.');
    expect(await repository.getPaymentPlan('demo-anfrage-lea')).toEqual(deposit);
  });
});

describe('F-66 AK15 und AK16: Aufteilung speichern und anwenden', () => {
  const split: PaymentShare[] = [
    { userId: 'lea', displayName: 'Lea', amountCents: 1667 },
    { userId: 'tom', displayName: 'Tom', amountCents: 1667 },
    { userId: 'alex', displayName: 'Alex', amountCents: 1666 },
  ];

  /** Demo-Dienste mit angemeldeter Person; die Demo-Buchung demo-anfrage-lea (Endpreis 5000) und das Demo-Treffen mit Lea, Tom, Alex sind dabei. */
  async function setup(userId = 'lea', persistent = createMemoryStorage()) {
    const services = buildLocalServices({ events: createMemoryStorage(), persistent });
    await services.auth.signInAsDemo(userId);
    return { services, persistent };
  }

  it('F-66 AK15: gespeicherte Anteile bleiben nach dem Neubau der Dienste in derselben Reihenfolge erhalten', async () => {
    const { services, persistent } = await setup();
    expect(await services.payments?.listShares('demo-anfrage-lea')).toEqual([]);
    expect(await services.payments?.saveShares('demo-anfrage-lea', split)).toEqual(split);
    const reloaded = (await setup('lea', persistent)).services;
    expect(await reloaded.payments?.listShares('demo-anfrage-lea')).toEqual(split);
    expect(await reloaded.payments?.listShares('andere-buchung')).toEqual([]);
  });

  it('F-66 AK15: eine ungültige Aufteilung (Summe 30 € statt 50 €) wirft PaymentError mit der Meldung und speichert nichts', async () => {
    const { services } = await setup();
    const invalid = split.map((share) => ({ ...share, amountCents: 1000 }));
    const attempt = services.payments?.saveShares('demo-anfrage-lea', invalid);
    await expect(attempt).rejects.toThrow(PaymentError);
    await expect(attempt).rejects.toThrow('Die Anteile ergeben 30 €, die Buchung kostet 50 €. Es fehlen 20 €.');
    expect(await services.payments?.listShares('demo-anfrage-lea')).toEqual([]);
  });

  it('F-66 AK14: ein Anteil für Kim, die nicht teilnimmt, wird abgelehnt', async () => {
    const { services } = await setup();
    const withKim = [split[0], split[1], { userId: 'kim', displayName: 'Kim', amountCents: 1666 }];
    await expect(services.payments?.saveShares('demo-anfrage-lea', withKim)).rejects.toThrow('Kim nimmt nicht an diesem Treffen teil.');
  });

  it('F-66 AK11: Tom darf die Kosten nicht aufteilen', async () => {
    const { services } = await setup('tom');
    await expect(services.payments?.saveShares('demo-anfrage-lea', split)).rejects.toThrow('Nur die organisierende Person teilt die Kosten auf.');
    expect(await services.payments?.listShares('demo-anfrage-lea')).toEqual([]);
  });

  it('F-66 AK13: nach der ersten Zahlung lässt sich die Aufteilung nicht mehr ändern', async () => {
    const { services } = await setup();
    await services.payments?.recordPayment(payment);
    await expect(services.payments?.saveShares('demo-anfrage-lea', split)).rejects.toThrow('Die Aufteilung lässt sich nach der ersten Zahlung nicht mehr ändern.');
  });

  it('F-66 AK16: mit gespeicherter Aufteilung zahlt Lea 1667 statt 5000 und Tom darf bezahlen', async () => {
    const { services } = await setup();
    await services.payments?.saveShares('demo-anfrage-lea', split);
    const shares = (await services.payments?.listShares('demo-anfrage-lea')) ?? [];
    const booking = (await services.venues.listMyRequests()).find((request) => request.id === 'demo-anfrage-lea');
    expect(booking).toBeDefined();
    const now = new Date();
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'lea', shares }, now)).toEqual({ allowed: true, amountCents: 1667 });
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'tom', shares }, now)).toEqual({ allowed: true, amountCents: 1667 });
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'alex', shares }, now)).toEqual({ allowed: true, amountCents: 1666 });
  });

  it('F-66 AK16: ohne Aufteilung gilt weiter F-64 (Lea 5000, Tom nicht)', async () => {
    const { services } = await setup();
    const booking = (await services.venues.listMyRequests()).find((request) => request.id === 'demo-anfrage-lea');
    const now = new Date();
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'lea', shares: [] }, now)).toEqual({ allowed: true, amountCents: 5000 });
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'tom', shares: [] }, now)).toMatchObject({ allowed: false });
  });
});
