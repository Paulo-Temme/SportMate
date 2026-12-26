// Namen von Sportarten: bereinigen, vergleichen, Länge prüfen und die festen Sportarten erkennen (F-51, F-03).

import { customSportLimits, sports, type Sport } from './event-model';

// Nur für den Abgleich mit den festen Sportarten: Kleinschreibung, „ß“ gleich „ss“ (F-51, REV-02). Der Name selbst bleibt unverändert.
function foldForMatching(name: string): string {
  return name.toLocaleLowerCase('de').replaceAll('ß', 'ss');
}

/**
 * Bereinigt den Namen einer Sportart eines Treffens.
 * Zweck: Leerzeichen am Rand entfernen und Schreibweisen der festen Sportarten (ohne Beachtung der Groß- und
 * Kleinschreibung, „ss“ gilt wie „ß“) auf die feste Schreibweise abbilden, damit Filter und Symbol stimmen.
 * Eingabe: `value`, die Eingabe aus dem Formular. Rückgabe: bereinigter Name, z. B. "Volleyball" für " volleyball ".
 * Fehlerfälle: keine, auch ein leerer Text wird zurückgegeben (die Längenprüfung gehört zur Validierung).
 * Feature: F-51 (AK2, AK4).
 */
export function normalizeSport(value: string): string {
  const trimmed = value.trim();
  const folded = foldForMatching(trimmed);
  return sports.find((sport) => foldForMatching(sport) === folded) ?? trimmed;
}

/** Meldung, wenn der Name einer Sportart zu kurz oder zu lang ist. Einzige Stelle für diesen Text (F-51, F-03). */
export const sportLengthMessage = `Bitte eine Sportart mit ${customSportLimits.min}–${customSportLimits.max} Zeichen angeben.`;

/**
 * Prüft die Länge eines Sportnamens ohne Randleerzeichen in Zeichen (Codepoints), wie char_length in der Datenbank.
 * Eingabe: `value`, ein Sportname. Rückgabe: `true` bei 2–30 Zeichen. Fehlerfälle: keine.
 * Feature: F-51 (AK3), F-03 (AK13).
 */
export function hasValidSportLength(value: string): boolean {
  const length = [...value.trim()].length;
  return length >= customSportLimits.min && length <= customSportLimits.max;
}

/**
 * Vergleicht zwei Sportnamen ohne Beachtung von Randleerzeichen, Groß- und Kleinschreibung und „ss“/„ß“.
 * Eingaben: zwei Sportnamen. Rückgabe: `true`, wenn sie dieselbe Sportart meinen. Fehlerfälle: keine.
 * Feature: F-03 (AK13).
 */
export function isSameSport(first: string, second: string): boolean {
  return foldForMatching(first.trim()) === foldForMatching(second.trim());
}

/**
 * Prüft, ob ein Name genau eine der festen Sportarten ist (exakte Schreibweise).
 * Eingabe: `value`, ein Sportname. Rückgabe: `true`, wenn er in `sports` steht. Fehlerfälle: keine.
 * Feature: F-51 (AK4, AK6).
 */
export function isFixedSport(value: string): value is Sport {
  return (sports as readonly string[]).includes(value);
}
