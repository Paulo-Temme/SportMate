// Erkennt, ob ein Zeitraum ein eigenes, nicht abgesagtes Treffen überschneidet, und formuliert die Meldung dazu (F-53).
import type { EventStatus } from './event-model';

/** Zeitraum eines Treffens als ISO-Zeitstempel; `id` fehlt beim Anlegen eines neuen Treffens. */
export type OverlapTarget = { id?: string; startsAt: string; endsAt: string };

/** Mindestangaben eines eigenen Treffens für die Überschneidungsprüfung. */
export type OverlapCandidate = { id: string; status: EventStatus; startsAt: string; endsAt: string };

/**
 * Sucht unter den eigenen Treffen das erste, dessen Zeitraum den Zielzeitraum überschneidet.
 * Eingaben: Zielzeitraum (mit `id`, falls das Treffen schon existiert; dieses Treffen zählt nicht als Überschneidung),
 * eigene Treffen (organisiert oder teilgenommen); abgesagte Treffen zählen nicht.
 * Rückgabe: das überschneidende Treffen oder `null`, wenn keines überschneidet.
 * Fehlerfälle: keine.
 * Feature: F-53
 */
export function findOverlappingEvent<T extends OverlapCandidate>(target: OverlapTarget, ownEvents: readonly T[]): T | null {
  throw new Error(`noch nicht umgesetzt: findOverlappingEvent(${target.startsAt}, ${ownEvents.length})`);
}

/**
 * Formuliert die deutsche Meldung für eine Überschneidung.
 * Eingaben: das überschneidende Treffen.
 * Rückgabe: Meldungstext für Detailansicht, Liste und Erstell-Assistent.
 * Fehlerfälle: keine.
 * Feature: F-53
 */
export function describeOverlap(event: Pick<OverlapCandidate, 'startsAt' | 'endsAt'> & { title?: string }): string {
  throw new Error(`noch nicht umgesetzt: describeOverlap(${event.startsAt})`);
}
