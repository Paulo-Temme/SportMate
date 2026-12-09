// Speichert verbuchte Zahlungen im dauerhaften Browser-Speicher des Demo-Modus (F-64, Ausnahme von ADR-0010 laut ADR-0015).
import { PaymentError } from '../payments/payment-error';
import { paymentMessages } from '../payments/payment-messages';
import { findPaymentPlanError, type PaymentPlan } from '../payments/payment-plan';
import type { PaymentRecord, PaymentShare } from '../payments/payment-model';
import { readJson, type KeyValueStorage } from './key-value-storage';
import type { PaymentRepository } from './payment-repository';

const paymentsKey = 'sportmate.payments';
const plansKey = 'sportmate.payment-plans';

function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPaymentPlan(value: unknown): value is PaymentPlan {
  if (!isRecord(value)) return false;
  return value.mode === 'full' || (value.mode === 'deposit' && typeof value.depositPercent === 'number');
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

  /** Gespeicherte Zahlungsart der Buchung; ohne gültigen Eintrag `{ mode: 'full' }`. */
  async getPaymentPlan(bookingId: string): Promise<PaymentPlan> {
    const stored = this.readPlans()[bookingId];
    return isPaymentPlan(stored) && findPaymentPlanError(stored, []) === null ? stored : { mode: 'full' };
  }

  /**
   * Speichert die Zahlungsart. Fehlerfälle: `PaymentError` bei ungültigem Prozentwert (AK3) oder wenn schon gezahlt wurde (AK5).
   * Ob die Anzahlung für den Anteil groß genug ist (AK4), prüft die Oberfläche, die den Anteil kennt.
   */
  async savePaymentPlan(bookingId: string, plan: PaymentPlan): Promise<PaymentPlan> {
    if ((await this.listPayments(bookingId)).length > 0) throw new PaymentError(paymentMessages.planLocked);
    const message = findPaymentPlanError(plan, []);
    if (message !== null) throw new PaymentError(message);
    this.storage.setItem(plansKey, JSON.stringify({ ...this.readPlans(), [bookingId]: plan }));
    return plan;
  }

  /** Stub, F-66. */
  async listShares(bookingId: string): Promise<PaymentShare[]> {
    void bookingId;
    return [];
  }

  /** Stub, F-66. */
  async saveShares(bookingId: string, shares: PaymentShare[]): Promise<PaymentShare[]> {
    void bookingId;
    return shares;
  }

  private readPlans(): Record<string, unknown> {
    return readJson(this.storage, plansKey, isRecord) ?? {};
  }

  private readAll(): PaymentRecord[] {
    return (readJson(this.storage, paymentsKey, isList) ?? []).filter(isPaymentRecord);
  }
}
