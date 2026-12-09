// Vertrag für verbuchte Zahlungen (F-64).
import type { PaymentRecord } from '../payments/payment-model';

/** Zugriff auf verbuchte Zahlungen. Alle Methoden asynchron. */
export interface PaymentRepository {
  /** Zahlungen einer Buchung; leer, wenn keine. Beschädigter Speicher ergibt eine leere Liste. */
  listPayments(bookingId: string): Promise<PaymentRecord[]>;
  /** Verbucht eine Zahlung; dieselbe `checkoutSessionId` lässt den Bestand unverändert (idempotent). */
  recordPayment(payment: PaymentRecord): Promise<PaymentRecord>;
}
