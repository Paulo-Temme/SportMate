import { describe, expect, it } from 'vitest';
import type { PaymentRecord } from '../payments/payment-model';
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
