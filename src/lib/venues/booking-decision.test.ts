import { describe, expect, it } from 'vitest';
import { buildBooking, testVenue } from '../../../tests/fixtures/sample-venues';
import { cancelBooking, confirmBooking, declineBooking } from './booking-status';
import { createDemoBookings } from './demo-bookings';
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

  it('F-35 AK4: überlappende Anfrage 19:00–21:00 lässt sich neben der bestätigten 18:00–20:00 nicht bestätigen', () => {
    expect(() => confirmBooking(kimRequest, testVenue, bookings, 'nora', now)).toThrow('In dieser Zeit ist die Halle bereits bestätigt vergeben.');
  });

  it('F-35 AK7: nur die Betreiberin der Halle entscheidet', () => {
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'sam', now)).toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    expect(() => declineBooking(tomRequest, testVenue, 'sam', now)).toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    expect(() => confirmBooking(tomRequest, testVenue, bookings, '', now)).toThrow(VenueError);
  });

  it.each(['confirmed', 'declined', 'cancelled'] as const)('F-35 AK7: eine Anfrage im Zustand %s wird nicht erneut entschieden', (status) => {
    const decided = { ...tomRequest, status };
    expect(() => confirmBooking(decided, testVenue, bookings, 'nora', now)).toThrow('Diese Anfrage wurde bereits entschieden.');
    expect(() => declineBooking(decided, testVenue, 'nora', now)).toThrow('Diese Anfrage wurde bereits entschieden.');
  });

  it('F-35 AK7: Bestätigen nach Beginn ergibt „Der Termin hat bereits begonnen.“', () => {
    const later = new Date('2026-12-08T19:30:00Z');
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', later)).toThrow('Der Termin hat bereits begonnen.');
  });
});

describe('F-40 AK2: Stornieren durch die anfragende Person', () => {
  it('F-40 AK2: Lea storniert ihre bestätigte und eine angefragte Buchung vor Beginn', () => {
    expect(cancelBooking(leaConfirmed, 'lea', now)).toMatchObject({ status: 'cancelled' });
    expect(cancelBooking({ ...leaConfirmed, status: 'requested' }, 'lea', now)).toMatchObject({ status: 'cancelled' });
  });

  it('F-40 AK2: nach der Stornierung lässt sich die überlappende Anfrage bestätigen', () => {
    const cancelled = cancelBooking(leaConfirmed, 'lea', now);
    expect(confirmBooking(kimRequest, testVenue, [cancelled, tomRequest, kimRequest], 'nora', now).status).toBe('confirmed');
  });

  it('F-40 AK2: Fehlerfälle beim Stornieren', () => {
    expect(() => cancelBooking(leaConfirmed, 'tom', now)).toThrow('Nur die anfragende Person darf die Anfrage stornieren.');
    expect(() => cancelBooking({ ...leaConfirmed, status: 'declined' }, 'lea', now)).toThrow('Diese Anfrage ist bereits abgeschlossen.');
    expect(() => cancelBooking({ ...leaConfirmed, status: 'cancelled' }, 'lea', now)).toThrow('Diese Anfrage ist bereits abgeschlossen.');
    expect(() => cancelBooking(leaConfirmed, 'lea', new Date('2026-12-08T17:00:00Z'))).toThrow('Der Termin hat bereits begonnen.');
  });
});

describe('F-71: Endpreis beim Bestätigen', () => {
  const invalidMessage = 'Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.';

  it('F-71 AK3: Nora bestätigt Toms Anfrage mit Endpreis 4500, der Richtpreis 5000 bleibt', () => {
    const confirmed = confirmBooking(tomRequest, testVenue, bookings, 'nora', now, 4500);
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.finalPriceCents).toBe(4500);
    expect(confirmed.guidePriceCents).toBe(5000);
  });

  it('F-71 AK3: Endpreis 0 und 1 Cent werden angenommen', () => {
    expect(confirmBooking(tomRequest, testVenue, bookings, 'nora', now, 0).finalPriceCents).toBe(0);
    expect(confirmBooking(tomRequest, testVenue, bookings, 'nora', now, 1).finalPriceCents).toBe(1);
  });

  it('F-71 AK4: ohne Endpreis ist finalPriceCents null, alles andere wie bisher', () => {
    const confirmed = confirmBooking(tomRequest, testVenue, bookings, 'nora', now);
    expect(confirmed).toEqual({ ...tomRequest, status: 'confirmed', decidedAt: '2026-12-07T09:00:00.000Z', finalPriceCents: null });
  });

  it('F-71 AK5: Endpreis -1 wirft die Meldung aus AK2, die Anfrage bleibt angefragt', () => {
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', now, -1)).toThrow(VenueError);
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', now, -1)).toThrow(invalidMessage);
    expect(tomRequest.status).toBe('requested');
  });

  it('F-71 AK5: Endpreis Number.MAX_SAFE_INTEGER + 1 wirft „Dieser Betrag ist zu groß.“', () => {
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', now, 9_007_199_254_740_992)).toThrow('Dieser Betrag ist zu groß.');
    expect(tomRequest.status).toBe('requested');
  });

  it('F-71 AK5: Endpreis mit Nachkommastellen in Cent (4500.5) wird abgelehnt', () => {
    expect(() => confirmBooking(tomRequest, testVenue, bookings, 'nora', now, 4500.5)).toThrow(invalidMessage);
  });

  it('F-71 AK6: eine abgelehnte Anfrage hat finalPriceCents null', () => {
    expect(declineBooking(kimRequest, testVenue, 'nora', now).finalPriceCents).toBeNull();
  });

  it('F-71 AK6: eine neue Testanfrage (Fixture) hat finalPriceCents null', () => {
    expect(tomRequest.finalPriceCents).toBeNull();
    expect(createDemoBookings(new Date('2026-12-10T11:00:00Z')).find((request) => request.id === 'demo-anfrage-tom')?.finalPriceCents).toBeNull();
  });

  it('F-71 AK10: die bestätigte Demo-Buchung demo-anfrage-lea hat finalPriceCents 5000', () => {
    const lea = createDemoBookings(new Date('2026-12-10T11:00:00Z')).find((request) => request.id === 'demo-anfrage-lea');
    expect(lea?.status).toBe('confirmed');
    expect(lea?.finalPriceCents).toBe(5000);
  });
});
