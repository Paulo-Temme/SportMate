// Auswahl kommender Treffen für Laufband und Scroll-Story der Startseite (F-31).
import type { SportEvent } from './event-model';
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
 * Kurzer Text zu den freien Plätzen für Laufband und Scroll-Story.
 * Eingaben: Treffen. Rückgabe: "<n> Plätze frei", "1 Platz frei", "Ausgebucht" oder leer, wenn die Angabe fehlt.
 * Feature: F-31 (AK1)
 */
export function describeFreeSpots(event: SportEvent): string {
  const { free } = summarizePlaces(event);
  if (free === null) return '';
  if (free === 0) return 'Ausgebucht';
  return free === 1 ? '1 Platz frei' : `${free} Plätze frei`;
}
