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
