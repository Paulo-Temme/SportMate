import { describe, expect, it } from 'vitest';
import { buildBooking, testVenue } from '../../../tests/fixtures/sample-venues';
import { buildEventLocationFromBooking, describeBookingOption, findBookingLinkError, isBookingLinkActive, selectLinkableBookings } from './booking-link';

// Jetzt = 07.12.2026, 10:00 Uhr Berliner Zeit.
const now = new Date('2026-12-07T09:00:00Z');
const confirmed = buildBooking({ id: 'bestaetigt', status: 'confirmed', startsAt: '2026-12-08T17:00:00.000Z', endsAt: '2026-12-08T19:00:00.000Z' });

describe('F-50: Treffen an eine bestätigte Hallenbuchung koppeln', () => {
  it('F-50 AK1: zur Auswahl stehen nur bestätigte, noch nicht begonnene Buchungen, nach Beginn sortiert', () => {
    const later = { ...confirmed, id: 'spaeter', startsAt: '2026-12-11T17:00:00.000Z', endsAt: '2026-12-11T19:00:00.000Z' };
    const bookings = [
      later,
      { ...confirmed, id: 'angefragt', status: 'requested' as const, startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z' },
      { ...confirmed, id: 'abgelehnt', status: 'declined' as const },
      { ...confirmed, id: 'storniert', status: 'cancelled' as const },
      { ...confirmed, id: 'vergangen', startsAt: '2026-12-06T17:00:00.000Z', endsAt: '2026-12-06T19:00:00.000Z' },
      confirmed,
    ];
    expect(selectLinkableBookings(bookings, now).map((booking) => booking.id)).toEqual(['bestaetigt', 'spaeter']);
  });

  it('F-50 AK2: die Wahl übernimmt Hallenname, Adresse, Kartenpunkt, Beginn und Ende samt Buchung', () => {
    expect(buildEventLocationFromBooking(confirmed, testVenue)).toEqual({
      bookingId: 'bestaetigt',
      locationName: 'Halle Demo (Testdaten)',
      meetingPoint: 'Teststraße 1, 24937 Flensburg (Testdaten)',
      latitude: 54.788,
      longitude: 9.428,
      startsAt: '2026-12-08T17:00:00.000Z',
      endsAt: '2026-12-08T19:00:00.000Z',
    });
  });

  it.each([
    ['unbekannte Buchung', undefined, 'lea', '2026-12-08T17:00:00.000Z', '2026-12-08T19:00:00.000Z', 'Diese Hallenbuchung gibt es nicht.'],
    ['Buchung einer anderen Person', confirmed, 'tom', '2026-12-08T17:00:00.000Z', '2026-12-08T19:00:00.000Z', 'Nur eigene Hallenbuchungen können verknüpft werden.'],
    [
      'angefragte Buchung',
      { ...confirmed, status: 'requested' as const },
      'lea',
      '2026-12-08T17:00:00.000Z',
      '2026-12-08T19:00:00.000Z',
      'Nur bestätigte Hallenbuchungen können verknüpft werden.',
    ],
    ['Treffen beginnt 17:30', confirmed, 'lea', '2026-12-08T16:30:00.000Z', '2026-12-08T19:00:00.000Z', 'Das Treffen muss im Zeitraum der Hallenbuchung liegen.'],
    ['Treffen endet 20:30', confirmed, 'lea', '2026-12-08T17:00:00.000Z', '2026-12-08T19:30:00.000Z', 'Das Treffen muss im Zeitraum der Hallenbuchung liegen.'],
  ])('F-50 AK3: lehnt %s ab', (_label, booking, userId, startsAt, endsAt, message) => {
    expect(findBookingLinkError({ startsAt, endsAt }, booking, userId)).toBe(message);
  });

  it('F-50 AK3: 18:00–20:00 und 18:30–19:30 liegen in der Buchung', () => {
    expect(findBookingLinkError({ startsAt: '2026-12-08T17:00:00.000Z', endsAt: '2026-12-08T19:00:00.000Z' }, confirmed, 'lea')).toBeNull();
    expect(findBookingLinkError({ startsAt: '2026-12-08T17:30:00.000Z', endsAt: '2026-12-08T18:30:00.000Z' }, confirmed, 'lea')).toBeNull();
  });

  it('F-50 AK5: nur eine bestätigte Buchung gilt als gekoppelt', () => {
    expect(isBookingLinkActive(confirmed)).toBe(true);
    expect(isBookingLinkActive({ ...confirmed, status: 'cancelled' })).toBe(false);
    expect(isBookingLinkActive(undefined)).toBe(false);
  });

  it('F-50 AK2: beschreibt eine Buchung für die Auswahl', () => {
    expect(describeBookingOption(confirmed)).toBe('Halle Demo (Testdaten) · Di, 08.12., 18:00–20:00 Uhr · 2 Std.');
  });
});
