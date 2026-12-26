// Typen und Grenzwerte der Zahlungen (Stripe-Demo, F-64, F-71).
import type { BookingCancelReason } from '../venues/venue-model';

/** Grenzen für Beträge in Cent. Eine fachliche Obergrenze für den Endpreis gibt es nicht (F-71); es gelten nur die Grenzen von Stripe. */
export const paymentLimits = {
  /** Technische Grenze gegen Überlauf. */
  maxSafeCents: Number.MAX_SAFE_INTEGER,
  /** Kleinster Betrag, den Stripe je Zahlung annimmt (F-64, Stripe-Dokumentation „Supported currencies“). */
  minPayableCents: 50,
  /** Größter Betrag, den Stripe je Zahlung annimmt (F-64). */
  maxPayableCents: 99_999_999,
} as const;

/** Eine verbuchte Zahlung zu einer Buchung (F-64). */
export type PaymentRecord = {
  checkoutSessionId: string;
  bookingId: string;
  payerId: string;
  amountCents: number;
  /** Zeitpunkt des Verbuchens als ISO-Zeitpunkt; fehlt bei Altdaten (F-78). */
  paidAt?: string;
  /** Anzeigename der zahlenden Person als Momentaufnahme beim Verbuchen; fehlt bei Altdaten (F-78). */
  payerName?: string;
};

/** Eine Zahlung für die Betreiberansicht: nur Anzeigename, Betrag und Zeitpunkt, nie Kennung oder E-Mail (F-78, NFR-7). */
export type VenuePayment = { payerName?: string; amountCents: number; paidAt?: string };

/** Gültiger Body von `POST /api/stripe/checkout` (F-64). */
export type CheckoutRequest = {
  bookingId: string;
  payerId: string;
  amountCents: number;
  description: string;
};

/** Eingabe des Gateways zum Anlegen einer Checkout-Session (F-64). */
export type CheckoutSessionInput = {
  currency: 'eur';
  amountCents: number;
  quantity: 1;
  paymentMethod: 'card';
  description: string;
  metadata: { bookingId: string; payerId: string };
  successUrl: string;
  cancelUrl: string;
};

/** Ergebnis der Prüfung einer Checkout-Session bei Stripe (F-64). */
export type CheckoutSessionResult = {
  sessionId: string;
  paid: boolean;
  amountCents: number;
  bookingId: string;
  payerId: string;
};

/** Anteil einer Person an einer Buchung in Cent (F-66). */
export type PaymentShare = {
  userId: string;
  displayName: string;
  amountCents: number;
};

/** Kurzinfo zur Buchung, die eine eingeladene Person sieht, ohne die Buchung selbst zu lesen (F-73, NFR-7). */
export type BookingInfo = {
  venueName: string;
  startsAt: string;
  endsAt: string;
  organizerName: string;
};

/** Eine Einladung: der eigene Anteil der betrachtenden Person mit der Kurzinfo der Buchung (F-73). */
export type ShareInvitation = {
  bookingId: string;
  share: PaymentShare;
  booking: BookingInfo;
  /** Gesetzt, wenn die Buchung wegen einer gelöschten Halle storniert wurde (F-77). */
  cancelReason?: BookingCancelReason;
};
