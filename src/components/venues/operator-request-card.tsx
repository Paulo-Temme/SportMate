'use client';
// Anfragekarte im Betreiberbereich (F-55). Stub für die Tests.
import type { BookingDecision, OperatorRequestView } from '@/lib/venues/venue-model';

/** Stub (F-55). */
export function OperatorRequestCard(props: { request: OperatorRequestView; busy: boolean; onDecide: (decision: BookingDecision) => void }) {
  return props.request ? null : null;
}
