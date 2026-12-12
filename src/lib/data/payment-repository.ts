// Vertrag für verbuchte Zahlungen (F-64).
import type { PaymentPlan } from '../payments/payment-plan';
import type { PaymentRecord, PaymentShare } from '../payments/payment-model';

/** Zielbetrag und gezahlte Summe einer bestätigten Buchung (F-70). */
export type BookingPaymentSummary = { bookingId: string; targetCents: number | null; paidCents: number };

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
  /** Gespeicherte Anteile der Buchung in Beitrittsreihenfolge; leer, wenn nicht aufgeteilt (F-66). */
  listShares(bookingId: string): Promise<PaymentShare[]>;
  /** Speichert die Aufteilung. Fehler: `PaymentError` mit der Meldung der Prüfung (F-66). */
  saveShares(bookingId: string, shares: PaymentShare[]): Promise<PaymentShare[]>;
  /**
   * Zahlungsstand der bestätigten Buchungen einer Halle für die Betreiberin (F-70): Endpreis und gezahlte Summe je Buchung, keine Konten.
   * Fehler: `PaymentError`, wenn niemand angemeldet ist oder die angemeldete Person die Halle nicht betreibt.
   */
  listPaymentStatesForVenue(venueId: string): Promise<BookingPaymentSummary[]>;
}
