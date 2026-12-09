import { describe, expect, it } from 'vitest';
import { buildBooking, testVenue, validBookingInput } from '../../../tests/fixtures/sample-venues';
import { createBookingRequest } from './booking-creation';
import { describeBookingStatus } from './booking-status';
import { toOperatorRequestView } from './operator-view';

const now = new Date('2026-12-07T09:00:00Z');

describe('F-33: neue Anfrage, Status und Sicht der Betreiberin', () => {
  it('F-33 AK1: eine neue Anfrage ist "requested" mit Halle, Zeiten und Personendaten der verantwortlichen Person', () => {
    const created = createBookingRequest({ ...validBookingInput, responsibleName: '  Lea  ', contact: ' lea@example.org ' }, testVenue, 'lea', 'anfrage-neu', now);
    expect(created).toEqual({
      id: 'anfrage-neu',
      venueId: 'halle-test',
      venueName: 'Halle Demo (Testdaten)',
      sport: 'Volleyball',
      startsAt: '2026-12-10T17:00:00.000Z',
      endsAt: '2026-12-10T19:00:00.000Z',
      groupSize: 10,
      responsibleName: 'Lea',
      contact: 'lea@example.org',
      guidePriceCents: 5000,
      status: 'requested',
      requesterId: 'lea',
      decidedAt: null,
      finalPriceCents: null,
    });
  });

  it('F-33 AK2: ungültige Anfrage wird nicht erzeugt', () => {
    expect(() => createBookingRequest({ ...validBookingInput, endsAt: '2026-12-10T16:00:00.000Z' }, testVenue, 'lea', 'x', now)).toThrow(
      'Das Ende muss nach dem Beginn liegen.',
    );
  });

  it('F-33 AK6: ohne angemeldete Person wird nichts erzeugt', () => {
    expect(() => createBookingRequest(validBookingInput, testVenue, '', 'x', now)).toThrow('Bitte zuerst anmelden.');
  });

  it('F-34 AK4: der beim Absenden gezeigte Richtpreis wird gespeichert', () => {
    expect(createBookingRequest(validBookingInput, testVenue, 'lea', 'x', now).guidePriceCents).toBe(5000);
  });

  it.each([
    ['requested', 'Angefragt – noch keine verbindliche Buchung'],
    ['confirmed', 'Bestätigt – verbindlich gebucht'],
    ['declined', 'Abgelehnt'],
    ['cancelled', 'Storniert'],
  ] as const)('F-33 AK1: Status %s heißt „%s“', (status, text) => {
    expect(describeBookingStatus(status)).toBe(text);
  });

  it('F-33 AK3: die Sicht der Betreiberin enthält nur Name und Kontakt der verantwortlichen Person, keine Konto-Kennung (NFR-7)', () => {
    const view = toOperatorRequestView(buildBooking({ requesterId: 'konto-lea-123' }));
    expect(Object.keys(view).sort()).toEqual(
      ['contact', 'decidedAt', 'endsAt', 'finalPriceCents', 'groupSize', 'guidePriceCents', 'id', 'responsibleName', 'sport', 'startsAt', 'status', 'venueId', 'venueName'].sort(),
    );
    expect(view).toMatchObject({ responsibleName: 'Lea', contact: 'lea@example.org', groupSize: 10 });
    expect(JSON.stringify(view)).not.toContain('konto-lea-123');
  });
});

describe('F-33 Fassung 2: Betreibersicht ohne Sportart', () => {
  // Hinweis: nach dem Rumpf bereits grün (`toOperatorRequestView` reicht `sport` unverändert durch); sichert AK9 ab.
  it('F-33 AK9: die Sicht der Betreiberin hat dieselben Schlüssel, sport darf null sein', () => {
    const view = toOperatorRequestView(buildBooking({ requesterId: 'konto-lea-123', sport: null }));
    expect(Object.keys(view).sort()).toEqual(
      ['contact', 'decidedAt', 'endsAt', 'finalPriceCents', 'groupSize', 'guidePriceCents', 'id', 'responsibleName', 'sport', 'startsAt', 'status', 'venueId', 'venueName'].sort(),
    );
    expect(view.sport).toBeNull();
    expect(JSON.stringify(view)).not.toContain('konto-lea-123');
  });
});
