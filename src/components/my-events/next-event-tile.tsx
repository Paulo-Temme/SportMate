'use client';
// Kachel "Nächstes Treffen" (F-54). Stub für die Tests.
import type { SportEvent } from '@/lib/events/event-model';

/** Stub (F-54). */
export function NextEventTile(props: { event: SportEvent; now: Date }) {
  return props.event ? null : null;
}
