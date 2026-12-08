'use client';
// Karte unter "Meine Treffen" (F-54). Stub für die Tests.
import type { SportEvent } from '@/lib/events/event-model';

type MyEventCardProps = { event: SportEvent; now: Date; busy: boolean; onLeave: (event: SportEvent) => void; onCancel: (event: SportEvent) => void };

/** Stub (F-54). */
export function MyEventCard(props: MyEventCardProps) {
  return props.busy ? null : null;
}
