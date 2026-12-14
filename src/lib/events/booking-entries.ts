// Wählt die Hallenbuchungen, die unter „Meine Treffen“ im Reiter „Ich nehme teil“ erscheinen (F-83).
import { describeBookingPaymentState } from '../payments/booking-payment-state';
import type { PaymentRecord, PaymentShare, ShareInvitation } from '../payments/payment-model';
import { calculateAppAmount, type PaymentPlan } from '../payments/payment-plan';
import { describeShareProgress, summarizeShareProgress } from '../payments/share-progress';
import type { BookingRequest } from '../venues/venue-model';
import type { SportEvent } from './event-model';
import type { CardBadge } from './my-events-overview';

/** Anteile, Zahlungen und Zahlungsart einer Buchung. */
export type BookingDetails = { shares: PaymentShare[]; records: PaymentRecord[]; plan: PaymentPlan };

/** Eine Buchungskarte unter „Meine Treffen“. */
export type BookingEntry = { bookingId: string; venueName: string; startsAt: string; endsAt: string; badges: CardBadge[] };

/** Eingaben von `selectBookingEntries`. */
export type BookingEntryInput = {
  requests: readonly BookingRequest[];
  invitations: readonly ShareInvitation[];
  events: readonly SportEvent[];
  details: Readonly<Record<string, BookingDetails>>;
  viewerId: string;
  now: Date;
};

const confirmed: CardBadge = { label: 'Bestätigt', tone: 'ok' };

function sumPaid(records: readonly PaymentRecord[], payerId?: string): number {
  return records.filter((record) => payerId === undefined || record.payerId === payerId).reduce((sum, record) => sum + record.amountCents, 0);
}

function describePaymentBadge(details: BookingDetails | undefined, finalPriceCents: number | null): CardBadge | null {
  if (!details) return null;
  const progress = summarizeShareProgress(details.shares, details.records, details.plan);
  if (progress.totalCount > 0) {
    if (progress.paidCount === progress.totalCount) return { label: 'Bezahlt', tone: 'ok' };
    return progress.paidCount > 0 ? { label: describeShareProgress(progress), tone: 'info' } : null;
  }
  const state = describeBookingPaymentState(finalPriceCents, sumPaid(details.records));
  if (state?.state === 'paid') return { label: 'Bezahlt', tone: 'ok' };
  return state?.state === 'partial' ? { label: 'Teilweise bezahlt', tone: 'info' } : null;
}

function buildEntry(bookingId: string, venueName: string, startsAt: string, endsAt: string, payment: CardBadge | null): BookingEntry {
  return { bookingId, venueName, startsAt, endsAt, badges: payment ? [confirmed, payment] : [confirmed] };
}

function hasPaidOwnShare(invitation: ShareInvitation, details: BookingDetails | undefined, viewerId: string): boolean {
  if (!details || invitation.cancelReason) return false;
  const appCents = calculateAppAmount(invitation.share.amountCents, details.plan).appCents;
  return invitation.share.amountCents > 0 && sumPaid(details.records, viewerId) >= appCents;
}

/**
 * Wählt die Buchungskarten für „Ich nehme teil“: eigene bestätigte, kommende Buchungen und Einladungen mit bezahltem eigenen Anteil.
 * Buchungen, die an ein Treffen der Liste gekoppelt sind, und doppelte Buchungen entfallen.
 * Eingaben: eigene Anfragen, Einladungen, Treffen der Liste, Zahlungsdaten je Buchung, Konto, Zeitpunkt.
 * Rückgabe: Einträge nach Beginn sortiert. Fehlerfälle: wirft nie.
 * Feature: F-83 AK1 bis AK4
 */
export function selectBookingEntries(input: BookingEntryInput): BookingEntry[] {
  const { details, now, viewerId } = input;
  const taken = new Set(input.events.map((event) => event.bookingId).filter((id): id is string => Boolean(id)));
  const upcoming = (endsAt: string) => Date.parse(endsAt) > now.getTime();
  const own = input.requests
    .filter((request) => request.status === 'confirmed' && upcoming(request.endsAt))
    .map((request) => buildEntry(request.id, request.venueName, request.startsAt, request.endsAt, describePaymentBadge(details[request.id], request.finalPriceCents)));
  const invited = input.invitations
    .filter((invitation) => upcoming(invitation.booking.endsAt) && hasPaidOwnShare(invitation, details[invitation.bookingId], viewerId))
    .map(({ bookingId, booking }) => buildEntry(bookingId, booking.venueName, booking.startsAt, booking.endsAt, describePaymentBadge(details[bookingId], null)));
  const unique = new Map<string, BookingEntry>();
  for (const entry of [...own, ...invited]) if (!taken.has(entry.bookingId) && !unique.has(entry.bookingId)) unique.set(entry.bookingId, entry);
  return [...unique.values()].sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt));
}
