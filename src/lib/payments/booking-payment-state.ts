// Leitet den Zahlungsstand einer Buchung aus Zielbetrag und gezahlter Summe ab (F-70, F-74).
import { formatEuro } from '../venues/venue-presentation';

/** Zahlungsstand einer Buchung mit Anzeigetext. */
export type BookingPaymentState = { state: 'open' | 'partial' | 'paid'; text: string; amountText?: string };

/** Anzeige, wenn der Zahlungsstand nicht geladen werden konnte (F-70, Oberfläche „Fehler“). */
export type UnknownPaymentState = { state: 'unknown'; text: string };

/** Der Zahlungsstand „unbekannt“ nach einem Ladefehler. */
export const unknownPaymentState: UnknownPaymentState = { state: 'unknown', text: 'Zahlung: unbekannt' };

/**
 * Beschreibt den Zahlungsstand einer Buchung.
 * Eingaben: Zielbetrag (Endpreis) in Cent oder `null`, gezahlte Summe in Cent. Rückgabe: Zustand mit Text oder `null`
 * ohne Zielbetrag oder bei Zielbetrag 0. Fehlerfälle: wirft nie.
 * Feature: F-70 AK1 bis AK4
 */
export function describeBookingPaymentState(targetCents: number | null, paidCents: number): BookingPaymentState | null {
  if (targetCents === null || targetCents <= 0) return null;
  if (paidCents >= targetCents) return { state: 'paid', text: 'Zahlung: bezahlt' };
  if (paidCents > 0) return { state: 'partial', text: 'Zahlung: teilweise' };
  return { state: 'open', text: 'Zahlung: offen' };
}

/**
 * Beschreibt den Zahlungsstand mit Beträgen für die Betreiberkarte, z. B. „Teilweise bezahlt: 25 € von 50 €“.
 * Eingaben: Zielbetrag und gezahlte Summe in Cent. Rückgabe: Text oder `null` ohne Zielbetrag. Fehlerfälle: wirft nie.
 * Feature: F-74 AK5
 */
export function describeBookingPaymentAmount(targetCents: number | null, paidCents: number): string | null {
  if (targetCents === null || targetCents <= 0) return null;
  if (paidCents >= targetCents) return `Bezahlt: ${formatEuro(targetCents)}`;
  if (paidCents > 0) return `Teilweise bezahlt: ${formatEuro(paidCents)} von ${formatEuro(targetCents)}`;
  return `Offen: ${formatEuro(0)} von ${formatEuro(targetCents)}`;
}

/**
 * Wählt den Farbton eines Zahlungs-Schilds: bezahlt grün, teilweise gelb, sonst neutral.
 * Eingaben: Zustand der Zahlung. Rückgabe: Ton `ok`, `warn` oder `info`. Fehlerfälle: wirft nie.
 * Feature: F-82 AK1
 */
export function describePaymentTone(state: BookingPaymentState['state'] | UnknownPaymentState['state']): 'ok' | 'warn' | 'info' {
  if (state === 'paid') return 'ok';
  return state === 'partial' ? 'warn' : 'info';
}
