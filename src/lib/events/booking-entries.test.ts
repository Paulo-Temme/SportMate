// Tests für die Buchungskarten unter „Meine Treffen“ (F-83).
import { describe, expect, it } from 'vitest';
import { buildViewerEvent } from '@/components/test-support/sample-viewer-event';
import type { ShareInvitation } from '../payments/payment-model';
import type { BookingRequest } from '../venues/venue-model';
import { type BookingDetails, selectBookingEntries } from './booking-entries';

const now = new Date('2026-12-08T10:00:00.000Z');
const viewerId = 'u1';

function request(overrides: Partial<BookingRequest> = {}): BookingRequest {
  return {
    id: 'b1', venueId: 'v1', venueName: 'Sporthalle Nord', sport: null, startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T19:00:00.000Z',
    groupSize: 6, responsibleName: 'Ich', contact: 'x', guidePriceCents: 6000, status: 'confirmed', requesterId: viewerId, decidedAt: null, finalPriceCents: 12000,
    ...overrides,
  };
}

function invitation(bookingId = 'b2', overrides: Partial<ShareInvitation> = {}): ShareInvitation {
  return {
    bookingId, share: { userId: viewerId, displayName: 'Ich', amountCents: 3000 },
    booking: { venueName: 'Halle Süd', startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z', organizerName: 'Max' },
    ...overrides,
  };
}

const full = { mode: 'full' } as const;
const payment = (payerId: string, amountCents: number) => ({ checkoutSessionId: `s-${payerId}`, bookingId: 'x', payerId, amountCents });
const twoShares = [
  { userId: viewerId, displayName: 'Ich', amountCents: 6000 },
  { userId: 'u2', displayName: 'Anna', amountCents: 6000 },
];
const run = (extra: Partial<Parameters<typeof selectBookingEntries>[0]>) =>
  selectBookingEntries({ requests: [], invitations: [], events: [], details: {}, viewerId, now, ...extra });
const labels = (entries: ReturnType<typeof run>) => entries.map((entry) => entry.badges.map((badge) => badge.label));

describe('selectBookingEntries', () => {
  it('F-83 AK1: bestätigte kommende Buchung ergibt Eintrag mit "Bestätigt"', () => {
    const entries = run({ requests: [request()] });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ bookingId: 'b1', venueName: 'Sporthalle Nord' });
    expect(labels(entries)).toEqual([['Bestätigt']]);
  });

  it('F-83 AK1: angefragt, abgelehnt, storniert und vergangen erscheinen nicht', () => {
    const past = request({ id: 'b5', startsAt: '2026-12-01T17:00:00.000Z', endsAt: '2026-12-01T19:00:00.000Z' });
    const others = (['requested', 'declined', 'cancelled'] as const).map((status, index) => request({ id: `s${index}`, status }));
    expect(run({ requests: [...others, past] })).toEqual([]);
  });

  it('F-83 AK2: voll bezahlte Buchung trägt "Bezahlt"', () => {
    const details = { b1: { shares: [], records: [payment(viewerId, 7000), payment('u2', 5000)], plan: full } };
    expect(labels(run({ requests: [request()], details }))).toEqual([['Bestätigt', 'Bezahlt']]);
  });

  it('F-83 AK2: Teilzahlung ohne Aufteilung trägt "Teilweise bezahlt", ohne Zahlung kein Zahlungsschild', () => {
    const partial: Record<string, BookingDetails> = { b1: { shares: [], records: [payment(viewerId, 5000)], plan: full } };
    expect(labels(run({ requests: [request()], details: partial }))).toEqual([['Bestätigt', 'Teilweise bezahlt']]);
    const none: Record<string, BookingDetails> = { b1: { shares: [], records: [], plan: full } };
    expect(labels(run({ requests: [request()], details: none }))).toEqual([['Bestätigt']]);
  });

  it('F-83 AK2: aufgeteilte Buchung zeigt "1 von 2 bezahlt"', () => {
    const details = { b1: { shares: twoShares, records: [payment(viewerId, 6000)], plan: full } };
    expect(labels(run({ requests: [request()], details }))).toEqual([['Bestätigt', '1 von 2 bezahlt']]);
  });

  it('F-83 AK3: Einladung erscheint erst nach bezahltem Anteil', () => {
    const shares = [{ userId: viewerId, displayName: 'Ich', amountCents: 3000 }, { userId: 'u2', displayName: 'Anna', amountCents: 3000 }];
    expect(run({ invitations: [invitation()], details: { b2: { shares, records: [], plan: full } } })).toEqual([]);
    expect(run({ invitations: [invitation()] })).toEqual([]);
    const paid = { b2: { shares, records: [payment(viewerId, 3000)], plan: full } };
    const entries = run({ invitations: [invitation()], details: paid });
    expect(entries[0]).toMatchObject({ bookingId: 'b2', venueName: 'Halle Süd' });
    expect(labels(entries)).toEqual([['Bestätigt', '1 von 2 bezahlt']]);
  });

  it('F-83 AK3: bei Anzahlung genügt die Anzahlung, stornierte Buchung erscheint nicht', () => {
    const plan = { mode: 'deposit', depositPercent: 50 } as const;
    const shares = [{ userId: viewerId, displayName: 'Ich', amountCents: 3000 }];
    const details = { b2: { shares, records: [payment(viewerId, 1500)], plan } };
    expect(run({ invitations: [invitation()], details })).toHaveLength(1);
    expect(run({ invitations: [invitation('b2', { cancelReason: 'venue_deleted' })], details })).toEqual([]);
  });

  it('F-83 AK3: alle bezahlt ergibt "Bezahlt"', () => {
    const shares = [{ userId: viewerId, displayName: 'Ich', amountCents: 3000 }];
    const details = { b2: { shares, records: [payment(viewerId, 3000)], plan: full } };
    expect(labels(run({ invitations: [invitation()], details }))).toEqual([['Bestätigt', 'Bezahlt']]);
  });

  it('F-83 AK4: gekoppeltes Treffen in der Liste ergibt keinen Eintrag', () => {
    const coupled = buildViewerEvent({ bookingId: 'b1', isViewerParticipant: true });
    expect(run({ requests: [request()], events: [coupled] })).toEqual([]);
  });

  it('F-83 AK4: dieselbe Buchung als Anfrage und Einladung ergibt einen Eintrag, sortiert nach Beginn', () => {
    const details = { b2: { shares: [{ userId: viewerId, displayName: 'Ich', amountCents: 3000 }], records: [payment(viewerId, 3000)], plan: full } };
    const entries = run({ requests: [request(), request({ id: 'b2', startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z' })], invitations: [invitation()], details });
    expect(entries.map((entry) => entry.bookingId)).toEqual(['b2', 'b1']);
  });
});
