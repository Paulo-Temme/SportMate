// Speichert verbuchte Zahlungen im dauerhaften Browser-Speicher des Demo-Modus (F-64, Ausnahme von ADR-0010 laut ADR-0015).
import type { PaymentPlan } from '../payments/payment-plan';
import type { PaymentRecord } from '../payments/payment-model';
import { readJson, type KeyValueStorage } from './key-value-storage';
import type { PaymentRepository } from './payment-repository';

const paymentsKey = 'sportmate.payments';

function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isPaymentRecord(value: unknown): value is PaymentRecord {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<PaymentRecord>;
  return (
    typeof candidate.checkoutSessionId === 'string' &&
    typeof candidate.bookingId === 'string' &&
    typeof candidate.payerId === 'string' &&
    typeof candidate.amountCents === 'number'
  );
}

/**
 * Zahlungen im `localStorage` (Schlüssel `sportmate.payments`). Verbuchen ist je `checkoutSessionId` idempotent.
 * Eingaben: dauerhafter Speicher. Beschädigte Daten oder Einträge werden übersprungen.
 * Feature: F-64
 */
export class LocalPaymentRepository implements PaymentRepository {
  private readonly storage: KeyValueStorage;

  constructor(options: { storage: KeyValueStorage }) {
    this.storage = options.storage;
  }

  /** Zahlungen der Buchung in Verbuchungsreihenfolge. Fehlerfälle: keine, beschädigter Speicher ergibt eine leere Liste. */
  async listPayments(bookingId: string): Promise<PaymentRecord[]> {
    return this.readAll().filter((payment) => payment.bookingId === bookingId);
  }

  /** Verbucht die Zahlung; eine bekannte `checkoutSessionId` ändert nichts. Rückgabe: die gespeicherte Zahlung. */
  async recordPayment(payment: PaymentRecord): Promise<PaymentRecord> {
    const all = this.readAll();
    const existing = all.find((entry) => entry.checkoutSessionId === payment.checkoutSessionId);
    if (existing) return existing;
    this.storage.setItem(paymentsKey, JSON.stringify([...all, payment]));
    return payment;
  }

  /** Stub, F-65. */
  async getPaymentPlan(bookingId: string): Promise<PaymentPlan> {
    void bookingId;
    return { mode: 'full' };
  }

  /** Stub, F-65. */
  async savePaymentPlan(bookingId: string, plan: PaymentPlan): Promise<PaymentPlan> {
    void bookingId;
    return plan;
  }

  private readAll(): PaymentRecord[] {
    return (readJson(this.storage, paymentsKey, isList) ?? []).filter(isPaymentRecord);
  }
}
