// Stub, F-64: speichert später Zahlungen im dauerhaften Browser-Speicher.
import type { PaymentRecord } from '../payments/payment-model';
import type { KeyValueStorage } from './key-value-storage';
import type { PaymentRepository } from './payment-repository';

/** Stub, F-64. */
export class LocalPaymentRepository implements PaymentRepository {
  constructor(options: { storage: KeyValueStorage }) {
    void options;
  }

  async listPayments(bookingId: string): Promise<PaymentRecord[]> {
    void bookingId;
    return [];
  }

  async recordPayment(payment: PaymentRecord): Promise<PaymentRecord> {
    return payment;
  }
}
