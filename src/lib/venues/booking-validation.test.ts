import { describe, expect, it } from 'vitest';
import { testVenue, validBookingInput } from '../../../tests/fixtures/sample-venues';
import { findBookingInputError, validateBookingInput } from './booking-validation';
import type { BookingRequestInput } from './venue-model';
import { VenueError } from './venue-error';

// Jetzt = Montag, 07.12.2026, 10:00 Uhr Berliner Zeit.
const now = new Date('2026-12-07T09:00:00Z');

describe('F-33: Prüfung einer Hallenanfrage', () => {
  it('F-33 AK1: nimmt Donnerstag 10.12.2026 18:00–20:00, Volleyball, 10 Personen, Lea, lea@example.org an', () => {
    expect(findBookingInputError(validBookingInput, testVenue, now)).toBeNull();
    expect(() => validateBookingInput(validBookingInput, testVenue, now)).not.toThrow();
  });

  // Hinweis: nach dem Rumpf (f04b6ea) bereits grün, weil `findDetailError` `null` schon annimmt; sichert AK8 gegen Rückfall ab.
  it('F-33 AK8: nimmt eine Anfrage ohne Sportart (sport: null) an', () => {
    const input = { ...validBookingInput, sport: null };
    expect(findBookingInputError(input, testVenue, now)).toBeNull();
    expect(() => validateBookingInput(input, testVenue, now)).not.toThrow();
  });

  it('F-33 AK8: eine angegebene Sportart, die die Halle nicht anbietet (Tischtennis), wird weiter mit der bisherigen Meldung abgelehnt', () => {
    const error = findBookingInputError({ ...validBookingInput, sport: 'Tischtennis' }, testVenue, now);
    expect(error?.message).toBe('Diese Sportart bietet die Halle nicht an.');
    expect(error?.field).toBe('sport');
  });

  it('F-33 AK2: Ende 17:00 vor Beginn 18:00 ergibt die Meldung am Feld Ende', () => {
    const input = { ...validBookingInput, startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T16:00:00.000Z' };
    const error = findBookingInputError(input, testVenue, now);
    expect(error?.message).toBe('Das Ende muss nach dem Beginn liegen.');
    expect(error?.field).toBe('endsAt');
    expect(() => validateBookingInput(input, testVenue, now)).toThrow(VenueError);
  });

  it('F-33 AK2: gleicher Beginn und gleiches Ende werden ebenfalls abgelehnt', () => {
    const input = { ...validBookingInput, endsAt: validBookingInput.startsAt };
    expect(findBookingInputError(input, testVenue, now)?.message).toBe('Das Ende muss nach dem Beginn liegen.');
  });

  it.each([
    ['Beginn vor jetzt (07.12. 09:00)', { startsAt: '2026-12-07T08:00:00.000Z', endsAt: '2026-12-07T10:00:00.000Z' }, 'startsAt', 'Der Termin muss in der Zukunft liegen.'],
    ['unlesbarer Beginn', { startsAt: '' }, 'startsAt', 'Bitte Datum, Beginn und Ende angeben.'],
    [
      'nach Schluss (21:00–23:00)',
      { startsAt: '2026-12-10T20:00:00.000Z', endsAt: '2026-12-10T22:00:00.000Z' },
      'startsAt',
      'Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.',
    ],
    [
      'vor Öffnung (07:00–09:00)',
      { startsAt: '2026-12-10T06:00:00.000Z', endsAt: '2026-12-10T08:00:00.000Z' },
      'startsAt',
      'Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.',
    ],
    [
      'über Mitternacht',
      { startsAt: '2026-12-10T20:30:00.000Z', endsAt: '2026-12-11T07:30:00.000Z' },
      'startsAt',
      'Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.',
    ],
    ['Sportart Tischtennis', { sport: 'Tischtennis' }, 'sport', 'Diese Sportart bietet die Halle nicht an.'],
    ['31 Personen', { groupSize: 31 }, 'groupSize', 'Bitte 1 bis 30 Personen angeben.'],
    ['0 Personen', { groupSize: 0 }, 'groupSize', 'Bitte 1 bis 30 Personen angeben.'],
    ['2,5 Personen', { groupSize: 2.5 }, 'groupSize', 'Bitte 1 bis 30 Personen angeben.'],
    ['Name "L"', { responsibleName: 'L' }, 'responsibleName', 'Bitte den Namen der verantwortlichen Person angeben (2–60 Zeichen).'],
    ['Name mit 61 Zeichen', { responsibleName: 'L'.repeat(61) }, 'responsibleName', 'Bitte den Namen der verantwortlichen Person angeben (2–60 Zeichen).'],
    ['Kontakt "lea"', { contact: 'lea' }, 'contact', 'Bitte eine E-Mail-Adresse oder Telefonnummer angeben.'],
    ['Kontakt "lea@example"', { contact: 'lea@example' }, 'contact', 'Bitte eine E-Mail-Adresse oder Telefonnummer angeben.'],
    ['Kontakt "12 34"', { contact: '12 34' }, 'contact', 'Bitte eine E-Mail-Adresse oder Telefonnummer angeben.'],
  ] satisfies Array<[string, Partial<BookingRequestInput>, string, string]>)('F-33 AK5: lehnt %s ab', (_label, patch, field, message) => {
    const error = findBookingInputError({ ...validBookingInput, ...patch }, testVenue, now);
    expect(error?.message).toBe(message);
    expect(error?.field).toBe(field);
  });

  it.each([
    ['ganzes Zeitfenster 08:00–22:00', { startsAt: '2026-12-10T07:00:00.000Z', endsAt: '2026-12-10T21:00:00.000Z' }],
    ['30 Personen', { groupSize: 30 }],
    ['1 Person', { groupSize: 1 }],
    ['Telefonnummer 0461 123456', { contact: '0461 123456' }],
    ['Telefonnummer +49 461 123456', { contact: '+49 461 123456' }],
    ['Name mit 2 Zeichen', { responsibleName: 'Li' }],
  ] satisfies Array<[string, Partial<BookingRequestInput>]>)('F-33 AK5: nimmt %s an', (_label, patch) => {
    expect(findBookingInputError({ ...validBookingInput, ...patch }, testVenue, now)).toBeNull();
  });

  it('F-33 AK5: Zeitfenster gelten je Wochentag (Halle nur montags 17–22, Anfrage am Donnerstag)', () => {
    const mondayOnly = { ...testVenue, openingHours: [{ weekday: 1 as const, opensAt: '17:00', closesAt: '22:00' }] };
    expect(findBookingInputError(validBookingInput, mondayOnly, now)?.field).toBe('startsAt');
    const monday = { ...validBookingInput, startsAt: '2026-12-14T17:00:00.000Z', endsAt: '2026-12-14T19:00:00.000Z' };
    expect(findBookingInputError(monday, mondayOnly, now)).toBeNull();
  });
});

describe('F-34 AK2: Häkchen „Hallenregeln und Stornobedingungen gelesen“', () => {
  it('F-34 AK2: ohne Häkchen wird nicht gesendet', () => {
    const error = findBookingInputError({ ...validBookingInput, rulesAccepted: false }, testVenue, now);
    expect(error?.message).toBe('Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.');
    expect(error?.field).toBe('rulesAccepted');
  });
});
