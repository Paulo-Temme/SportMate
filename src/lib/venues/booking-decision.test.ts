import { describe, expect, it } from 'vitest';
import { buildBooking, testVenue } from '../../../tests/fixtures/sample-venues';
import { cancelBooking, confirmBooking, declineBooking } from './booking-status';
import { VenueError } from './venue-error';

// Jetzt = 07.12.2026, 10:00 Uhr Berliner Zeit. Halle von Nora (testVenue.operatorId = "nora").
const now = new Date('2026-12-07T09:00:00Z');
const leaConfirmed = buildBooking({ id: 'lea', status: 'confirmed', startsAt: '2026-12-08T17:00:00.000Z', endsAt: '2026-12-08T19:00:00.000Z' });
const tomRequest = buildBooking({ id: 'tom', requesterId: 'tom', responsibleName: 'Tom', startsAt: '2026-12-08T19:00:00.000Z', endsAt: '2026-12-08T21:00:00.000Z' });
const kimRequest = buildBooking({ id: 'kim', requesterId: 'kim', responsibleName: 'Kim', startsAt: '2026-12-08T18:00:00.000Z', endsAt: '2026-12-08T20:00:00.000Z' });
const bookings = [leaConfirmed, tomRequest, kimRequest];

describe('F-35: Betreiberin entscheidet über Anfragen', () => {
  it('F-35 AK1: Nora bestätigt Toms Anfrage 20:00–22:00, sie ist danach bestätigt mit Entscheidungszeit', () => {
    const confirmed = confirmBooking(tomRequest, testVenue, bookings, 'nora', now);
    expect(confirmed).toEqual({ ...tomRequest, status: 'confirmed', decidedAt: '2026-12-07T09:00:00.000Z' });
    expect(tomRequest.status).toBe('requested');
  });

  it('F-35 AK2: Nora lehnt eine Anfrage ab', () => {
    expect(declineBooking(kimRequest, testVenue, 'nora', now)).toMatchObject({ status: 'declined', decidedAt: '2026-12-07T09:00:00.000Z' });
  });

  it('F-35 AK3: überlappende Anfrage 19:00–21:00 lässt sich neben der bestätigten 18:00–20:00 nicht bestätigen', () => {
    expect(() => confirmBooking(kimRequest, testVenue, bookings, 'nora', now)).toThrow('In dieser Zeit ist die Halle bereits bestätigt vergeben.');
  });

  it('F-35 AK4: nur die Betreiberin der Halle entscheidet', () => {
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'sam', now)).toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    expect(() => declineBooking(tomRequest, testVenue, 'sam', now)).toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    expect(() => confirmBooking(tomRequest, testVenue, bookings, '', now)).toThrow(VenueError);
  });

  it.each(['confirmed', 'declined', 'cancelled'] as const)('F-35 AK4: eine Anfrage im Zustand %s wird nicht erneut entschieden', (status) => {
    const decided = { ...tomRequest, status };
    expect(() => confirmBooking(decided, testVenue, bookings, 'nora', now)).toThrow('Diese Anfrage wurde bereits entschieden.');
    expect(() => declineBooking(decided, testVenue, 'nora', now)).toThrow('Diese Anfrage wurde bereits entschieden.');
  });

  it('F-35 AK4: Bestätigen nach Beginn ergibt „Der Termin hat bereits begonnen.“', () => {
    const later = new Date('2026-12-08T19:30:00Z');
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', later)).toThrow('Der Termin hat bereits begonnen.');
  });
});

describe('F-35 AK5: Stornieren durch die anfragende Person', () => {
  it('F-35 AK5: Lea storniert ihre bestätigte und eine angefragte Buchung vor Beginn', () => {
    expect(cancelBooking(leaConfirmed, 'lea', now)).toMatchObject({ status: 'cancelled' });
    expect(cancelBooking({ ...leaConfirmed, status: 'requested' }, 'lea', now)).toMatchObject({ status: 'cancelled' });
  });

  it('F-35 AK5: nach der Stornierung lässt sich die überlappende Anfrage bestätigen', () => {
    const cancelled = cancelBooking(leaConfirmed, 'lea', now);
    expect(confirmBooking(kimRequest, testVenue, [cancelled, tomRequest, kimRequest], 'nora', now).status).toBe('confirmed');
  });

  it('F-35 AK5: Fehlerfälle beim Stornieren', () => {
    expect(() => cancelBooking(leaConfirmed, 'tom', now)).toThrow('Nur die anfragende Person darf die Anfrage stornieren.');
    expect(() => cancelBooking({ ...leaConfirmed, status: 'declined' }, 'lea', now)).toThrow('Diese Anfrage ist bereits abgeschlossen.');
    expect(() => cancelBooking({ ...leaConfirmed, status: 'cancelled' }, 'lea', now)).toThrow('Diese Anfrage ist bereits abgeschlossen.');
    expect(() => cancelBooking(leaConfirmed, 'lea', new Date('2026-12-08T17:00:00Z'))).toThrow('Der Termin hat bereits begonnen.');
  });
});
