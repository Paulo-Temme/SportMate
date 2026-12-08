// Auswahl und Zählung kommender Treffen für Laufband und Kacheln der Startseite (F-31).
import type { Sport, SportEvent } from './event-model';

/** Stub: Umsetzung folgt. Feature: F-31 */
export function selectNextEvents(_events: readonly SportEvent[], _now: Date, _limit: number): SportEvent[] {
  return [];
}

/** Stub: Umsetzung folgt. Feature: F-31 */
export function countUpcomingBySport(_events: readonly SportEvent[], _now: Date): Record<Sport, number> {
  return { Fußball: 0, Volleyball: 0, Badminton: 0, Basketball: 0, Laufen: 0, Tischtennis: 0 };
}

/** Stub: Umsetzung folgt. Feature: F-31 */
export function describeMeetupCount(_count: number): string {
  return '';
}

/** Stub: Umsetzung folgt. Feature: F-31 */
export function describeFreeSpots(_event: SportEvent): string {
  return '';
}
