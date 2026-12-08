// Normalisiert den Namen einer Sportart und erkennt die festen Sportarten (F-51).

import { sports, type Sport } from './event-model';

/**
 * Bereinigt den Namen einer Sportart eines Treffens.
 * Zweck: Leerzeichen am Rand entfernen und Schreibweisen der festen Sportarten (ohne Beachtung der Groß- und
 * Kleinschreibung) auf die feste Schreibweise abbilden, damit Filter und Symbol stimmen.
 * Eingabe: `value`, die Eingabe aus dem Formular. Rückgabe: bereinigter Name, z. B. "Volleyball" für " volleyball ".
 * Fehlerfälle: keine, auch ein leerer Text wird zurückgegeben (die Längenprüfung gehört zur Validierung).
 * Feature: F-51 (AK2, AK4).
 */
export function normalizeSport(value: string): string {
  const trimmed = value.trim();
  const lowered = trimmed.toLocaleLowerCase('de');
  return sports.find((sport) => sport.toLocaleLowerCase('de') === lowered) ?? trimmed;
}

/**
 * Prüft, ob ein Name genau eine der festen Sportarten ist (exakte Schreibweise).
 * Eingabe: `value`, ein Sportname. Rückgabe: `true`, wenn er in `sports` steht. Fehlerfälle: keine.
 * Feature: F-51 (AK4, AK6).
 */
export function isFixedSport(value: string): value is Sport {
  return (sports as readonly string[]).includes(value);
}
