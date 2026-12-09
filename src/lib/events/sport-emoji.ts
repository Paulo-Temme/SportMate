// Emoji je Sportart für Laufband und Kacheln der Startseite (F-31).
import type { EventSport, Sport } from './event-model';
import { isFixedSport } from './sport-name';

const emojiBySport: Record<Sport, string> = {
  Fußball: '⚽',
  Volleyball: '🏐',
  Badminton: '🏸',
  Basketball: '🏀',
  Laufen: '🏃',
  Tischtennis: '🏓',
};

/** Emoji für eigene Sportarten ohne festes Symbol. */
const otherSportEmoji = '🏅';

/**
 * Liefert das Emoji einer Sportart.
 * Eingaben: feste oder eigene Sportart. Rückgabe: Emoji der festen Sportart, sonst eine Medaille.
 * Feature: F-31 (AK1, AK2)
 */
export function sportEmoji(sport: EventSport): string {
  return isFixedSport(sport) ? emojiBySport[sport] : otherSportEmoji;
}
