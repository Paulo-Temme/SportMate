// "Meine Treffen": Schilder der Karte, nächstes Treffen, Countdown und Vorschläge im Leerzustand (F-54).
import type { SportEvent } from './event-model';

/** Schild oben auf einer Karte. */
export type CardBadge = { label: string; tone: 'ok' | 'neutral' | 'danger' | 'info' };

/** Stub (F-54). */
export function describeMyEventBadges(event: SportEvent): CardBadge[] {
  throw new Error(`noch nicht umgesetzt: ${event.id}`);
}

/** Stub (F-54). */
export function findNextEvent(events: readonly SportEvent[], now: Date): SportEvent | null {
  throw new Error(`noch nicht umgesetzt: ${events.length} ${now.toISOString()}`);
}

/** Stub (F-54). */
export function describeCountdown(startsAt: string, now: Date): string {
  throw new Error(`noch nicht umgesetzt: ${startsAt} ${now.toISOString()}`);
}

/** Stub (F-54). */
export function pickSuggestedEvents(events: readonly SportEvent[], now: Date, limit = 3): SportEvent[] {
  throw new Error(`noch nicht umgesetzt: ${events.length} ${now.toISOString()} ${limit}`);
}
