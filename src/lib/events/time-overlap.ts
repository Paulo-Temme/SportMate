// Erkennt, ob ein Zeitraum ein eigenes, nicht abgesagtes Treffen überschneidet, und formuliert die Meldung dazu (F-53).
import type { EventStatus } from './event-model';

/** Zeitraum eines Treffens als ISO-Zeitstempel; `id` fehlt beim Anlegen eines neuen Treffens. */
export type OverlapTarget = { id?: string; startsAt: string; endsAt: string };

/** Mindestangaben eines eigenen Treffens für die Überschneidungsprüfung. */
export type OverlapCandidate = { id: string; status: EventStatus; startsAt: string; endsAt: string };

/** Meldung ohne Titel, wenn nur bekannt ist, dass es eine Überschneidung gibt (Datenbank, `EVENT_OVERLAP`; F-53). */
export const overlapWithoutTitleMessage = 'Zur selben Zeit bist du schon bei einem anderen Treffen dabei.';

function isOtherActiveEvent(event: OverlapCandidate, target: OverlapTarget): boolean {
  return event.status !== 'cancelled' && event.id !== target.id;
}

/** Halb offene Zeiträume [Beginn, Ende): Treffen ohne gültigen Beginn oder Ende überschneiden nichts. */
function overlaps(event: Pick<OverlapCandidate, 'startsAt' | 'endsAt'>, start: number, end: number): boolean {
  const eventStart = Date.parse(event.startsAt);
  const eventEnd = Date.parse(event.endsAt);
  return Number.isFinite(eventStart) && Number.isFinite(eventEnd) && eventStart < end && start < eventEnd;
}

/**
 * Sucht unter den eigenen Treffen das erste, dessen Zeitraum den Zielzeitraum überschneidet.
 * Eingaben: Zielzeitraum (mit `id`, falls das Treffen schon existiert; dieses Treffen zählt nicht als Überschneidung),
 * eigene Treffen (organisiert oder teilgenommen); abgesagte Treffen zählen nicht.
 * Rückgabe: das überschneidende Treffen oder `null`, wenn keines überschneidet.
 * Fehlerfälle: keine.
 * Feature: F-53
 */
export function findOverlappingEvent<T extends OverlapCandidate>(target: OverlapTarget, ownEvents: readonly T[]): T | null {
  const start = Date.parse(target.startsAt);
  const end = Date.parse(target.endsAt);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return ownEvents.find((event) => isOtherActiveEvent(event, target) && overlaps(event, start, end)) ?? null;
}

/**
 * Formuliert die deutsche Meldung für eine Überschneidung.
 * Eingaben: das überschneidende Treffen.
 * Rückgabe: Meldungstext für Detailansicht, Liste und Erstell-Assistent.
 * Fehlerfälle: keine.
 * Feature: F-53
 */
export function describeOverlap(event: Pick<OverlapCandidate, 'startsAt' | 'endsAt'> & { title: string }): string {
  return `Zur selben Zeit bist du schon bei „${event.title}“ dabei.`;
}
