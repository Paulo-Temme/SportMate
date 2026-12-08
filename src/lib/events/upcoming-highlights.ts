// Auswahl und Zählung kommender Treffen für Laufband und Kacheln der Startseite (F-31).
import { sports, type Sport, type SportEvent } from './event-model';
import { summarizePlaces } from './event-presentation';

function isUpcoming(event: SportEvent, now: Date): boolean {
  return event.status === 'published' && Date.parse(event.startsAt) > now.getTime();
}

/**
 * Wählt die nächsten kommenden Treffen für das Laufband.
 * Eingaben: Treffen in beliebiger Reihenfolge, Bezugszeitpunkt, Höchstzahl.
 * Rückgabe: neue Liste veröffentlichter Treffen, die nach `now` beginnen, nach Beginn sortiert, höchstens `limit` lang.
 * Fehlerfälle: keine; die Eingabe bleibt unverändert.
 * Feature: F-31 (AK1)
 */
export function selectNextEvents(events: readonly SportEvent[], now: Date, limit: number): SportEvent[] {
  return events
    .filter((event) => isUpcoming(event, now))
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))
    .slice(0, Math.max(0, limit));
}

/**
 * Zählt kommende, veröffentlichte Treffen je fester Sportart; eigene Sportarten zählen nicht mit.
 * Eingaben: Treffen, Bezugszeitpunkt. Rückgabe: Anzahl je Sportart, 0 für Sportarten ohne Treffen.
 * Feature: F-31 (AK2)
 */
export function countUpcomingBySport(events: readonly SportEvent[], now: Date): Record<Sport, number> {
  const counts = Object.fromEntries(sports.map((sport) => [sport, 0])) as Record<Sport, number>;
  for (const event of events) {
    if (isUpcoming(event, now) && event.sport in counts) counts[event.sport as Sport] += 1;
  }
  return counts;
}

/**
 * Beschreibt die Zahl kommender Treffen einer Sportart.
 * Eingaben: Anzahl ab 0. Rückgabe: "Noch keine Treffen" bei 0, sonst "<n> Treffen".
 * Feature: F-31 (AK2)
 */
export function describeMeetupCount(count: number): string {
  return count === 0 ? 'Noch keine Treffen' : `${count} Treffen`;
}

/**
 * Kurzer Text zu den freien Plätzen für das Laufband.
 * Eingaben: Treffen. Rückgabe: "<n> Plätze frei", "1 Platz frei", "Ausgebucht" oder leer, wenn die Angabe fehlt.
 * Feature: F-31 (AK1)
 */
export function describeFreeSpots(event: SportEvent): string {
  const { free } = summarizePlaces(event);
  if (free === null) return '';
  if (free === 0) return 'Ausgebucht';
  return free === 1 ? '1 Platz frei' : `${free} Plätze frei`;
}
