// Vertrag für verbuchte Zahlungen (F-64).
import type { CheckoutIntent } from '../payments/checkout-intent';
import type { PaymentPlan } from '../payments/payment-plan';
import type { BookingInfo, PaymentRecord, PaymentShare, ShareInvitation, VenuePayment } from '../payments/payment-model';

/** Zielbetrag und gezahlte Summe einer bestätigten Buchung (F-70). */
export type BookingPaymentSummary = { bookingId: string; targetCents: number | null; paidCents: number; payments?: VenuePayment[] };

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
  /**
   * Speichert die Aufteilung. Fehler: `PaymentError` mit der Meldung der Prüfung (F-66).
   * Mit Buchungs-Kurzinfo (F-73) gelten die gewählten Personen als eingeladen: kein gekoppeltes Treffen nötig, die Kurzinfo wird für sie gespeichert.
   */
  saveShares(bookingId: string, shares: PaymentShare[], invitation?: BookingInfo): Promise<PaymentShare[]>;
  /** Einladungen der angemeldeten Person: eigener Anteil und Buchungs-Kurzinfo, ohne die Einladungen der organisierenden Person selbst; leer für Gäste (F-73). */
  listSharesForViewer(): Promise<ShareInvitation[]>;
  /**
   * Zahlungsstand der bestätigten Buchungen einer Halle für die Betreiberin (F-70): Endpreis und gezahlte Summe je Buchung, keine Konten.
   * Fehler: `PaymentError`, wenn niemand angemeldet ist oder die angemeldete Person die Halle nicht betreibt.
   */
  listPaymentStatesForVenue(venueId: string): Promise<BookingPaymentSummary[]>;
  /** Speichert den Merkzettel einer gestarteten Zahlung; dieselbe `sessionId` ersetzt den alten Eintrag (F-79). */
  saveIntent?(intent: CheckoutIntent): Promise<CheckoutIntent>;
  /** Alle Merkzettel; beschädigter Speicher ergibt eine leere Liste (F-79). */
  listIntents?(): Promise<CheckoutIntent[]>;
  /** Löscht den Merkzettel der Session; unbekannte Session ändert nichts (F-79). */
  removeIntent?(sessionId: string): Promise<void>;
}
