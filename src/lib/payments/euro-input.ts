// Liest eine Euro-Eingabe der Betreiberin als ganze Cent, ohne Gleitkomma-Rechnung (F-71).
import { paymentLimits } from './payment-model';

const euroPattern = /^(\d+)(?:[.,](\d{1,2}))?$/;

/** Mehr Ziffern vor dem Komma passen nie in `Number.MAX_SAFE_INTEGER` Cent. */
const maxEuroDigits = String(Math.floor(paymentLimits.maxSafeCents / 100)).length;

/**
 * Wandelt eine Euro-Eingabe wie "45", "45,50" oder "45.5" in Cent um. Euro- und Centteil werden als ganze Zahlen gelesen.
 * Eingaben: Text des Eingabefelds (ohne Leerzeichen, kein Vorzeichen, kein Exponent).
 * Rückgabe: Cent, oder `null` bei nicht lesbarer Eingabe, mehr als zwei Nachkommastellen oder Überlauf über
 * `Number.MAX_SAFE_INTEGER`. Fehlerfälle: wirft nie.
 * Feature: F-71
 */
export function parseEuroInput(text: string): number | null {
  const match = euroPattern.exec(text);
  if (!match) return null;
  const euroDigits = match[1].replace(/^0+(?=\d)/, '');
  if (euroDigits.length > maxEuroDigits) return null;
  const cents = Number(euroDigits) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents > paymentLimits.maxSafeCents ? null : cents;
}
