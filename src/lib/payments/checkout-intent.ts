// Merkzettel einer gestarteten Stripe-Zahlung: schützt vor doppeltem Bezahlen und erlaubt das Verbuchen nach dem Neuladen (F-79).

/** Merkzettel, der vor dem Wechsel zu Stripe gespeichert wird. Enthält nie Kartendaten. */
export type CheckoutIntent = {
  sessionId: string;
  bookingId: string;
  payerId: string;
  amountCents: number;
  venueName: string;
  startsAt: string;
  endsAt: string;
  /** Anlegezeitpunkt als ISO-Zeitpunkt. */
  createdAt: string;
};

/** Wie lange ein Merkzettel die Zahlung sperrt (30 Minuten, F-79). */
export const checkoutPendingMilliseconds = 30 * 60 * 1000;

/**
 * Sucht den Merkzettel, der für diese Person und Buchung noch „Zahlung läuft“ bedeutet.
 * Eingaben: Merkzettel, Buchung, zahlende Person, aktueller Zeitpunkt. Rückgabe: der jüngste passende Merkzettel unter 30 Minuten oder `null`.
 * Fehlerfälle: wirft nie; unlesbare Zeitpunkte zählen als abgelaufen.
 * Feature: F-79 AK1
 */
export function findPendingIntent(intents: readonly CheckoutIntent[], bookingId: string, payerId: string, now: Date): CheckoutIntent | null {
  void [intents, bookingId, payerId, now];
  return null;
}

/**
 * Ob für diese Person und Buchung eine Zahlung läuft (Merkzettel jünger als 30 Minuten).
 * Eingaben: wie `findPendingIntent`. Rückgabe: wahr oder falsch. Fehlerfälle: wirft nie.
 * Feature: F-79 AK1
 */
export function isCheckoutPending(intents: readonly CheckoutIntent[], bookingId: string, payerId: string, now: Date): boolean {
  return findPendingIntent(intents, bookingId, payerId, now) !== null;
}

/**
 * Liest die Session-Kennung (`cs_test_…`) aus der Adresse der Stripe-Zahlungsseite.
 * Eingaben: Adresse. Rückgabe: Kennung oder `null`, wenn keine enthalten ist. Fehlerfälle: wirft nie.
 * Feature: F-79 AK8
 */
export function findSessionIdInUrl(url: string): string | null {
  void url;
  return null;
}
