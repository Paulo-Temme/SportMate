// Prüft und beschreibt den Endpreis, den die Betreiberin beim Bestätigen festlegt (F-71).
import { formatEuro } from '../venues/venue-presentation';
import { paymentLimits } from './payment-model';

/** Meldungen zum Endpreis. Einzige Stelle für diese Texte. */
export const finalPriceMessages = {
  invalid: 'Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.',
  tooLarge: 'Dieser Betrag ist zu groß.',
  missing: 'Der Betreiber hat noch keinen Endpreis festgelegt.',
} as const;

/**
 * Prüft einen Endpreis. Erlaubt ist jede ganze Cent-Zahl von 0 bis `Number.MAX_SAFE_INTEGER`; ob der Betrag online
 * zahlbar ist, prüft erst das Bezahlen (F-64).
 * Eingaben: Endpreis in Cent oder `null` (Eingabe nicht lesbar). Rückgabe: Meldung oder `null`, wenn gültig.
 * Fehlerfälle: wirft nie.
 * Feature: F-71
 */
export function findFinalPriceError(cents: number | null): string | null {
  if (cents === null || Number.isNaN(cents)) return finalPriceMessages.invalid;
  if (cents > paymentLimits.maxSafeCents) return finalPriceMessages.tooLarge;
  return cents < 0 || !Number.isInteger(cents) ? finalPriceMessages.invalid : null;
}

/**
 * Beschreibt den Endpreis einer Anfrage für die Anzeige.
 * Eingaben: Endpreis in Cent (≥ 0) oder `null`. Rückgabe: "Endpreis 45 €" bzw. der Hinweis, dass noch keiner festgelegt ist.
 * Fehlerfälle: keine.
 * Feature: F-71
 */
export function describeFinalPrice(cents: number | null): string {
  return cents === null ? finalPriceMessages.missing : `Endpreis ${formatEuro(cents)}`;
}
