import { describe, expect, it } from 'vitest';
import type { PaymentRecord } from '../payments/payment-model';
import { createMemoryStorage } from './key-value-storage';
import { LocalPaymentRepository } from './local-payment-repository';

const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a', bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 };

describe('F-78 AK1: Verbuchen setzt Zeitpunkt und Name', () => {
  it('F-78 AK1: Tom zahlt um 17:32 UTC, der Datensatz hat paidAt und payerName „Tom“', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage(), now: () => new Date('2026-12-12T17:32:00Z') });
    await repository.recordPayment(payment);
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([{ ...payment, paidAt: '2026-12-12T17:32:00.000Z', payerName: 'Tom' }]);
  });

  it('F-78 AK1: erneutes Verbuchen derselben Session behält den ersten Zeitpunkt', async () => {
    let current = new Date('2026-12-12T17:32:00Z');
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage(), now: () => current });
    await repository.recordPayment(payment);
    current = new Date('2026-12-13T09:00:00Z');
    const again = await repository.recordPayment(payment);
    expect(again.paidAt).toBe('2026-12-12T17:32:00.000Z');
    expect(await repository.listPayments('demo-anfrage-lea')).toHaveLength(1);
  });
});
