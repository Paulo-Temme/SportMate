// Anzeigetexte einer Treffen-Karte: Termin, Niveau und Dauer, Plätze als Kreise, Preisfeld (F-54).
import type { SportEvent } from './event-model';

/** Plätze als Kreise: gefüllte, freie mit „+“, Rest als „+n“ und Text wie „3/8“. */
export type PlaceDots = { filled: number; open: number; more: number; label: string };

/** Stub (F-54). */
export function formatCardSchedule(iso: string): string {
  throw new Error(`noch nicht umgesetzt: ${iso}`);
}

/** Stub (F-54). */
export function describeLevelAndDuration(event: Pick<SportEvent, 'level' | 'startsAt' | 'endsAt'>): string {
  throw new Error(`noch nicht umgesetzt: ${event.level}`);
}

/** Stub (F-54). */
export function buildPlaceDots(event: Pick<SportEvent, 'participantCount' | 'capacity'>): PlaceDots | null {
  throw new Error(`noch nicht umgesetzt: ${event.capacity}`);
}

/** Stub (F-54). */
export function describeCardPrice(costCents: unknown): string {
  throw new Error(`noch nicht umgesetzt: ${String(costCents)}`);
}
