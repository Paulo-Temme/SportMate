'use client';
// Hallenkarte im Betreiberbereich (F-55). Stub für die Tests.
import type { Venue } from '@/lib/venues/venue-model';

/** Stub (F-55). */
export function OperatorVenueCard(props: { venue: Venue; openRequests: number }) {
  return props.venue ? null : null;
}
