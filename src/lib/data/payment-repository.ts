// Vertrag für verbuchte Zahlungen (F-64).
import type { PaymentPlan } from '../payments/payment-plan';
import type { PaymentRecord } from '../payments/payment-model';

/** Zugriff auf verbuchte Zahlungen. Alle Methoden asynchron. */
export interface PaymentRepository {
  /** Zahlungen einer Buchung; leer, wenn keine. Beschädigter Speicher ergibt eine leere Liste. */
  listPayments(bookingId: string): Promise<PaymentRecord[]>;
  /** Verbucht eine Zahlung; dieselbe `checkoutSessionId` lässt den Bestand unverändert (idempotent). */
  recordPayment(payment: PaymentRecord): Promise<PaymentRecord>;
  /** Gespeicherte Zahlungsart der Buchung, ohne Eintrag `{ mode: 'full' }` (F-65). */
  getPaymentPlan(bookingId: string): Promise<PaymentPlan>;
  /** Speichert die Zahlungsart. Fehler: `PaymentError` bei ungültigem Prozentwert oder nach der ersten Zahlung (F-65). */
  savePaymentPlan(bookingId: string, plan: PaymentPlan): Promise<PaymentPlan>;
}
