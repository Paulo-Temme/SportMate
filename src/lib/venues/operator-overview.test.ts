// Tests der Übersicht im Betreiberbereich: Zahlen der Kacheln, offene Anfragen je Halle, Schild je Status (F-55).
import { describe, expect, it } from 'vitest';
import { countOpenRequestsByVenue, describeRequestBadge, summarizeOperatorOverview } from './operator-overview';
import type { BookingStatus, OperatorRequestView } from './venue-model';

// Mittwoch, 09.12.2026, 12:00 Uhr Berliner Zeit; Woche Mo 07.12. bis So 13.12.
const now = new Date('2026-12-09T11:00:00.000Z');

function request(id: string, status: BookingStatus, startsAt: string, venueId = 'halle-a'): OperatorRequestView {
  return {
    id,
    venueId,
    venueName: venueId,
    sport: null,
    startsAt,
    endsAt: new Date(Date.parse(startsAt) + 2 * 3_600_000).toISOString(),
    groupSize: 8,
    responsibleName: 'Lea',
    contact: 'lea@example.org',
    guidePriceCents: 2400,
    status,
    decidedAt: null,
    finalPriceCents: null,
  };
}

describe('summarizeOperatorOverview', () => {
  it('F-55 AK1: zählt offene Anfragen, bestätigte Buchungen dieser Woche und Hallen', () => {
    const requests = [
      request('a', 'requested', '2026-12-10T17:00:00.000Z'),
      request('b', 'requested', '2026-12-20T17:00:00.000Z'),
      request('c', 'confirmed', '2026-12-11T17:00:00.000Z'),
      request('d', 'declined', '2026-12-11T17:00:00.000Z'),
      request('e', 'cancelled', '2026-12-11T17:00:00.000Z'),
    ];
    expect(summarizeOperatorOverview(2, requests, now)).toEqual({ openRequests: 2, bookingsThisWeek: 1, venues: 2 });
  });

  it('F-55 AK1: die Woche reicht von Montag 00:00 bis Sonntag 23:59 Berliner Zeit', () => {
    const requests = [
      request('montag-frueh', 'confirmed', '2026-12-06T23:30:00.000Z'), // Mo 07.12., 00:30 Uhr
      request('sonntag-spaet', 'confirmed', '2026-12-13T22:30:00.000Z'), // So 13.12., 23:30 Uhr
      request('sonntag-davor', 'confirmed', '2026-12-06T22:30:00.000Z'), // So 06.12., 23:30 Uhr
      request('montag-danach', 'confirmed', '2026-12-13T23:30:00.000Z'), // Mo 14.12., 00:30 Uhr
    ];
    expect(summarizeOperatorOverview(1, requests, now).bookingsThisWeek).toBe(2);
  });

  it('F-55 AK1: am Sonntag zählt noch die laufende Woche', () => {
    const sunday = new Date('2026-12-13T20:00:00.000Z');
    expect(summarizeOperatorOverview(1, [request('x', 'confirmed', '2026-12-07T10:00:00.000Z')], sunday).bookingsThisWeek).toBe(1);
  });

  it('F-55 AK1: ohne Anfragen und Hallen sind alle Zahlen 0', () => {
    expect(summarizeOperatorOverview(0, [], now)).toEqual({ openRequests: 0, bookingsThisWeek: 0, venues: 0 });
  });
});

describe('countOpenRequestsByVenue', () => {
  it('F-55 AK3: zählt nur offene Anfragen je Halle', () => {
    const requests = [
      request('a', 'requested', '2026-12-10T17:00:00.000Z', 'halle-a'),
      request('b', 'requested', '2026-12-11T17:00:00.000Z', 'halle-a'),
      request('c', 'confirmed', '2026-12-11T17:00:00.000Z', 'halle-a'),
      request('d', 'requested', '2026-12-11T17:00:00.000Z', 'halle-b'),
    ];
    const counts = countOpenRequestsByVenue(requests);
    expect(counts.get('halle-a')).toBe(2);
    expect(counts.get('halle-b')).toBe(1);
    expect(counts.get('halle-c') ?? 0).toBe(0);
  });
});

describe('describeRequestBadge', () => {
  it('F-55 AK4: kurzes Schild je Status, ausführlicher Text bleibt für Screenreader', () => {
    expect(describeRequestBadge('requested')).toEqual({ label: 'Offen', tone: 'warn', description: 'Angefragt – noch keine verbindliche Buchung' });
    expect(describeRequestBadge('confirmed')).toEqual({ label: 'Bestätigt', tone: 'ok', description: 'Bestätigt – verbindlich gebucht' });
    expect(describeRequestBadge('declined')).toEqual({ label: 'Abgelehnt', tone: 'danger', description: 'Abgelehnt' });
    expect(describeRequestBadge('cancelled')).toEqual({ label: 'Storniert', tone: 'neutral', description: 'Storniert' });
  });
});
