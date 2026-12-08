import { describe, expect, it } from 'vitest';
import { validVenueInput } from '../../../tests/fixtures/sample-venues';
import { describeVenueFieldRule, findVenueInputError, validateVenueInput } from './venue-validation';
import { VenueError } from './venue-error';
import { venueEquipmentOptions, type VenueInput } from './venue-model';

describe('F-43 AK2, F-43 AK3, F-43 AK4, F-43 AK8: Prüfung der Hallenangaben', () => {
  it('F-43 AK7: nimmt eine vollständige Halle an', () => {
    expect(findVenueInputError(validVenueInput)).toBeNull();
    expect(() => validateVenueInput(validVenueInput)).not.toThrow();
  });

  it.each([
    ['Name mit 2 Zeichen', { name: 'Ha' }, 'name', 'Bitte einen Namen mit 3–80 Zeichen angeben.'],
    ['Name mit 81 Zeichen', { name: 'H'.repeat(81) }, 'name', 'Bitte einen Namen mit 3–80 Zeichen angeben.'],
    ['Name nur aus Leerzeichen', { name: '     ' }, 'name', 'Bitte einen Namen mit 3–80 Zeichen angeben.'],
    ['Adresse mit 4 Zeichen', { address: 'Weg1' }, 'address', 'Bitte eine Adresse mit 5–200 Zeichen angeben.'],
    ['Breite außerhalb', { latitude: 91 }, 'latitude', 'Bitte den Ort auf der Karte wählen.'],
    ['Länge außerhalb', { longitude: -181 }, 'latitude', 'Bitte den Ort auf der Karte wählen.'],
    ['keine Sportart', { sports: [] }, 'sports', 'Bitte mindestens eine Sportart wählen.'],
    ['Kapazität 1', { capacity: 1 }, 'capacity', 'Bitte 2 bis 200 Personen angeben.'],
    ['Kapazität 201', { capacity: 201 }, 'capacity', 'Bitte 2 bis 200 Personen angeben.'],
    ['Kapazität 2,5', { capacity: 2.5 }, 'capacity', 'Bitte 2 bis 200 Personen angeben.'],
    ['Richtpreis −1 Cent', { pricePerHourCents: -1 }, 'pricePerHourCents', 'Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.'],
    ['Richtpreis 50001 Cent', { pricePerHourCents: 50001 }, 'pricePerHourCents', 'Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.'],
    ['Richtpreis unlesbar', { pricePerHourCents: Number.NaN }, 'pricePerHourCents', 'Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.'],
    ['Stornobedingungen mit 9 Zeichen', { cancellationTerms: 'Storno 48' }, 'cancellationTerms', 'Bitte Stornobedingungen mit 10–500 Zeichen angeben.'],
    ['Stornobedingungen mit 501 Zeichen', { cancellationTerms: 'S'.repeat(501) }, 'cancellationTerms', 'Bitte Stornobedingungen mit 10–500 Zeichen angeben.'],
    ['Hallenregeln mit 501 Zeichen', { houseRules: 'R'.repeat(501) }, 'houseRules', 'Hallenregeln dürfen höchstens 500 Zeichen haben.'],
    ['kein Zeitfenster', { openingHours: [] }, 'openingHours', 'Bitte mindestens ein buchbares Zeitfenster angeben.'],
    [
      'Zeitfenster endet vor Beginn',
      { openingHours: [{ weekday: 1, opensAt: '18:00', closesAt: '17:00' }] },
      'openingHours',
      'Ein Zeitfenster muss nach seinem Beginn enden.',
    ],
    [
      'Zeitfenster mit unlesbarer Uhrzeit',
      { openingHours: [{ weekday: 1, opensAt: '25:00', closesAt: '26:00' }] },
      'openingHours',
      'Bitte Uhrzeiten im Format HH:MM angeben.',
    ],
    [
      'überschneidende Zeitfenster am selben Tag',
      {
        openingHours: [
          { weekday: 2, opensAt: '17:00', closesAt: '20:00' },
          { weekday: 2, opensAt: '19:00', closesAt: '22:00' },
        ],
      },
      'openingHours',
      'Zeitfenster am selben Tag dürfen sich nicht überschneiden.',
    ],
  ] satisfies Array<[string, Partial<VenueInput>, string, string]>)('F-43 AK2–AK4/AK8: lehnt %s ab', (_label, patch, field, message) => {
    const error = findVenueInputError({ ...validVenueInput, ...patch });
    expect(error?.message).toBe(message);
    expect(error?.field).toBe(field);
    expect(() => validateVenueInput({ ...validVenueInput, ...patch })).toThrow(VenueError);
  });

  it('F-43 AK3/AK8: Randwerte 2 und 200 Personen, Preis 0 und 500 €, Name 80 Zeichen werden angenommen', () => {
    expect(findVenueInputError({ ...validVenueInput, capacity: 2, pricePerHourCents: 0 })).toBeNull();
    expect(findVenueInputError({ ...validVenueInput, capacity: 200, pricePerHourCents: 50000, name: 'H'.repeat(80) })).toBeNull();
    expect(findVenueInputError({ ...validVenueInput, houseRules: '' })).toBeNull();
  });

  it('F-43 AK8: angrenzende Zeitfenster 17:00–19:00 und 19:00–22:00 sowie gleiche Zeiten an verschiedenen Tagen sind erlaubt', () => {
    expect(
      findVenueInputError({
        ...validVenueInput,
        openingHours: [
          { weekday: 1, opensAt: '17:00', closesAt: '19:00' },
          { weekday: 1, opensAt: '19:00', closesAt: '22:00' },
          { weekday: 2, opensAt: '17:00', closesAt: '22:00' },
        ],
      }),
    ).toBeNull();
  });

  it('F-43 AK8: lehnt eine unbekannte Sportart und einen ungültigen Wochentag ab', () => {
    expect(findVenueInputError({ ...validVenueInput, sports: ['Schach' as never] })?.message).toBe('Bitte mindestens eine Sportart wählen.');
    expect(findVenueInputError({ ...validVenueInput, openingHours: [{ weekday: 8 as never, opensAt: '17:00', closesAt: '22:00' }] })?.message).toBe(
      'Bitte Uhrzeiten im Format HH:MM angeben.',
    );
  });

  it('F-43 AK8: liefert die Feldregel für die Übersetzung von Datenbankfehlern', () => {
    expect(describeVenueFieldRule('capacity')).toBe('Bitte 2 bis 200 Personen angeben.');
    expect(describeVenueFieldRule('openingHours')).toBe('Bitte mindestens ein buchbares Zeitfenster angeben.');
  });
});

describe('F-43 AK9: Prüfung der Ausstattung', () => {
  const itemMessage = 'Bitte jeden Ausstattungspunkt mit 2–40 Zeichen angeben.';
  const countMessage = 'Bitte höchstens 20 Ausstattungspunkte angeben.';
  const duplicateMessage = 'Jeden Ausstattungspunkt nur einmal angeben.';
  const twentyItems = Array.from({ length: 20 }, (_, index) => `Punkt ${String(index + 1).padStart(2, '0')}`);

  it('F-43 AK9: die feste Auswahl hat sieben Punkte in dieser Reihenfolge', () => {
    expect(venueEquipmentOptions).toEqual(['Fußballtore', 'Basketballkörbe', 'Volleyballnetz', 'Badmintonfelder', 'Tischtennisplatten', 'Umkleiden', 'Duschen']);
  });

  it.each([
    ['Punkt mit 1 Zeichen', ['A'], itemMessage],
    ['Punkt mit 41 Zeichen', ['A'.repeat(41)], itemMessage],
    ['21 Punkte', [...twentyItems, 'Punkt 21'], countMessage],
    ['doppelte Punkte ohne Rücksicht auf Groß- und Kleinschreibung', ['Umkleiden', 'umkleiden'], duplicateMessage],
  ])('F-43 AK9: lehnt %s mit Meldung am Feld "equipment" ab', (_name, equipment, message) => {
    const error = findVenueInputError({ ...validVenueInput, equipment });
    expect(error).toBeInstanceOf(VenueError);
    expect(error).toMatchObject({ message, field: 'equipment' });
    expect(() => validateVenueInput({ ...validVenueInput, equipment })).toThrow(message);
  });

  it.each([
    ['keine Ausstattung', []],
    ['Punkt mit 2 Zeichen', ['AB']],
    ['Punkt mit 40 Zeichen', ['A'.repeat(40)]],
    ['20 Punkte', twentyItems],
    ['die feste Auswahl und ein eigener Punkt', [...venueEquipmentOptions, 'Kletterwand']],
  ])('F-43 AK9: nimmt %s an', (_name, equipment) => {
    expect(findVenueInputError({ ...validVenueInput, equipment })).toBeNull();
  });

  it('F-43 AK9: die Feldregel für equipment nennt die Grenzen (für Datenbankfehler)', () => {
    expect(describeVenueFieldRule('equipment')).toBe(itemMessage);
  });
});
