import { describe, expect, it } from 'vitest';
import { PaymentError } from '../payments/payment-error';
import type { PaymentRecord, PaymentShare } from '../payments/payment-model';
import { checkPaymentAllowed } from '../payments/payment-rules';
import { accessFromServices, createConfirmedBooking } from '../../../tests/fixtures/confirmed-booking';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';
import { LocalPaymentRepository } from './local-payment-repository';

const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };

describe('F-64 AK21: Verbuchen ist idempotent', () => {
  it('F-64 AK21: dieselbe Zahlung cs_test_a1 zweimal verbucht ergibt genau einen Eintrag mit 5000 Cent', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.recordPayment(payment);
    await repository.recordPayment(payment);
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([expect.objectContaining(payment)]);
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
    expect(await reloaded.payments?.listPayments('demo-anfrage-lea')).toEqual([expect.objectContaining(payment)]);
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
    { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
    { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
  ];

  /** Dienste mit selbst angelegter Buchung (Lea fragt an, Nora bestätigt mit 5000) und Treffen mit Lea und Tom; angemeldet ist `userId`. */
  async function setup(userId = 'lea') {
    const storages = { events: createMemoryStorage(), persistent: createMemoryStorage() };
    const services = buildLocalServices(storages);
    const { booking } = await createConfirmedBooking(accessFromServices(services), { meetingParticipantIds: ['tom'] });
    await services.auth.signInAsDemo(userId);
    return { services, storages, bookingId: booking.id };
  }

  it('F-66 AK15: gespeicherte Anteile bleiben nach dem Neubau der Dienste in derselben Reihenfolge erhalten', async () => {
    const { services, storages, bookingId } = await setup();
    expect(await services.payments?.listShares(bookingId)).toEqual([]);
    expect(await services.payments?.saveShares(bookingId, split)).toEqual(split);
    const reloaded = buildLocalServices(storages);
    await reloaded.auth.signInAsDemo('lea');
    expect(await reloaded.payments?.listShares(bookingId)).toEqual(split);
    expect(await reloaded.payments?.listShares('andere-buchung')).toEqual([]);
  });

  it('F-66 AK15: eine ungültige Aufteilung (Summe 20 € statt 50 €) wirft PaymentError mit der Meldung und speichert nichts', async () => {
    const { services, bookingId } = await setup();
    const invalid = split.map((share) => ({ ...share, amountCents: 1000 }));
    const attempt = services.payments?.saveShares(bookingId, invalid);
    await expect(attempt).rejects.toThrow(PaymentError);
    await expect(attempt).rejects.toThrow('Die Anteile ergeben 20 €, die Buchung kostet 50 €. Es fehlen 30 €.');
    expect(await services.payments?.listShares(bookingId)).toEqual([]);
  });

  it('F-66 AK14: ein Anteil für Kim, die nicht teilnimmt, wird abgelehnt', async () => {
    const { services, bookingId } = await setup();
    const withKim = [split[0], { userId: 'kim', displayName: 'Kim', amountCents: 2500 }];
    await expect(services.payments?.saveShares(bookingId, withKim)).rejects.toThrow('Kim nimmt nicht an diesem Treffen teil.');
  });

  it('F-66 AK11: Tom darf die Kosten nicht aufteilen', async () => {
    const { services, bookingId } = await setup('tom');
    await expect(services.payments?.saveShares(bookingId, split)).rejects.toThrow('Nur die organisierende Person teilt die Kosten auf.');
    expect(await services.payments?.listShares(bookingId)).toEqual([]);
  });

  it('F-66 AK13: nach der ersten Zahlung lässt sich die Aufteilung nicht mehr ändern', async () => {
    const { services, bookingId } = await setup();
    await services.payments?.recordPayment({ ...payment, bookingId });
    await expect(services.payments?.saveShares(bookingId, split)).rejects.toThrow('Die Aufteilung lässt sich nach der ersten Zahlung nicht mehr ändern.');
  });

  it('F-66 AK16: mit gespeicherter Aufteilung zahlt Lea 2500 statt 5000 und Tom darf bezahlen', async () => {
    const { services, bookingId } = await setup();
    await services.payments?.saveShares(bookingId, split);
    const shares = (await services.payments?.listShares(bookingId)) ?? [];
    const booking = (await services.venues.listMyRequests()).find((request) => request.id === bookingId);
    expect(booking).toBeDefined();
    const now = new Date();
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'lea', shares }, now)).toEqual({ allowed: true, amountCents: 2500 });
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'tom', shares }, now)).toEqual({ allowed: true, amountCents: 2500 });
  });

  it('F-66 AK16: ohne Aufteilung gilt weiter F-64 (Lea 5000, Tom nicht)', async () => {
    const { services, bookingId } = await setup();
    const booking = (await services.venues.listMyRequests()).find((request) => request.id === bookingId);
    const now = new Date();
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'lea', shares: [] }, now)).toEqual({ allowed: true, amountCents: 5000 });
    expect(checkPaymentAllowed({ booking: booking!, payments: [], viewerId: 'tom', shares: [] }, now)).toMatchObject({ allowed: false });
  });
});

describe('F-70 AK5, AK9: Zahlungsstand je Halle für die Betreiberin', () => {
  async function setupViewer(userId: string | null) {
    const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
    if (userId) await services.auth.signInAsDemo(userId);
    return services;
  }

  it('F-70 AK9: Tom (nicht Betreiber) bekommt PaymentError „Nur der Betreiber dieser Halle sieht den Zahlungsstand.“', async () => {
    const services = await setupViewer('tom');
    await expect(services.payments?.listPaymentStatesForVenue('demo-halle')).rejects.toThrow(PaymentError);
    await expect(services.payments?.listPaymentStatesForVenue('demo-halle')).rejects.toThrow('Nur der Betreiber dieser Halle sieht den Zahlungsstand.');
  });

  it('F-70 AK9: ein Gast bekommt PaymentError „Bitte zuerst anmelden.“', async () => {
    const services = await setupViewer(null);
    await expect(services.payments?.listPaymentStatesForVenue('demo-halle')).rejects.toThrow(PaymentError);
    await expect(services.payments?.listPaymentStatesForVenue('demo-halle')).rejects.toThrow('Bitte zuerst anmelden.');
  });

  it('F-70 AK9: Nora sieht Leas bestätigte Buchung mit Endpreis 5000 und der Summe der Zahlungen', async () => {
    const services = await setupViewer(null);
    const { booking } = await createConfirmedBooking(accessFromServices(services));
    await services.payments?.recordPayment({ ...payment, bookingId: booking.id, checkoutSessionId: 'cs_test_t1', payerId: 'tom', amountCents: 2500 });
    await services.auth.signInAsDemo('nora');
    const states = await services.payments?.listPaymentStatesForVenue('demo-halle');
    expect(states).toContainEqual(
      expect.objectContaining({ bookingId: booking.id, targetCents: 5000, paidCents: 2500 }),
    );
  });

  it('F-70 AK5: Zahlungen zu einer anderen Buchung zählen nicht zur Summe', async () => {
    const services = await setupViewer(null);
    const { booking } = await createConfirmedBooking(accessFromServices(services));
    await services.payments?.recordPayment({ ...payment, checkoutSessionId: 'cs_test_x1', bookingId: 'andere-buchung', amountCents: 999 });
    await services.auth.signInAsDemo('nora');
    const states = await services.payments?.listPaymentStatesForVenue('demo-halle');
    expect(states?.find((entry) => entry.bookingId === booking.id)?.paidCents).toBe(0);
  });
});
