import { describe, expect, it } from 'vitest';
import { buildBooking } from '../../../tests/fixtures/sample-venues';
import { buildOccupancyDays, describeDayRange, describeSegmentState } from './occupancy-calendar';
import { describeBlockDetail } from './operator-view';
import type { OccupancyBlock, OpeningSlot } from './venue-model';

// Halle: Montag–Freitag 16:00–22:00, Samstag 10:00–14:00, Sonntag geschlossen. Start Montag, 07.12.2026.
const venue = {
  openingHours: [
    ...([1, 2, 3, 4, 5] as const).map((weekday): OpeningSlot => ({ weekday, opensAt: '16:00', closesAt: '22:00' })),
    { weekday: 6, opensAt: '10:00', closesAt: '14:00' } satisfies OpeningSlot,
  ],
};

// Montag 07.12.2026: Bestätigt 18:00–20:00 (Lea), angefragt 20:00–21:00 (Tom). Berliner Zeit = UTC + 1 Stunde.
const confirmed: OccupancyBlock = { startsAt: '2026-12-07T17:00:00.000Z', endsAt: '2026-12-07T19:00:00.000Z', status: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' };
const requested: OccupancyBlock = { startsAt: '2026-12-07T19:00:00.000Z', endsAt: '2026-12-07T20:00:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Badminton' };

describe('F-49: Belegung der nächsten 7 Tage', () => {
  it('F-49 AK1: Gruppen sehen nur Frei und Belegt, ohne Namen', () => {
    const [monday] = buildOccupancyDays(venue, [{ ...confirmed, detail: undefined }, { ...requested, detail: undefined }], '2026-12-07', 'public');
    expect(monday.segments).toEqual([
      { start: '16:00', end: '18:00', state: 'free' },
      { start: '18:00', end: '20:00', state: 'occupied' },
      { start: '20:00', end: '22:00', state: 'free' },
    ]);
  });

  it('F-49 AK1: auch wenn Details mitgeliefert würden, zeigt die öffentliche Sicht keine', () => {
    const [monday] = buildOccupancyDays(venue, [confirmed, requested], '2026-12-07', 'public');
    expect(JSON.stringify(monday)).not.toContain('Lea');
    expect(JSON.stringify(monday)).not.toContain('Tom');
  });

  it('F-49 AK2: Betreiberin sieht Frei, Bestätigt und Angefragt mit Details', () => {
    const [monday] = buildOccupancyDays(venue, [confirmed, requested], '2026-12-07', 'operator');
    expect(monday.segments).toEqual([
      { start: '16:00', end: '18:00', state: 'free' },
      { start: '18:00', end: '20:00', state: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' },
      { start: '20:00', end: '21:00', state: 'requested', detail: 'Tom · 6 Personen · Badminton' },
      { start: '21:00', end: '22:00', state: 'free' },
    ]);
  });

  it('F-49 AK2: überlappen sich Anfrage und Bestätigung, gewinnt Bestätigt', () => {
    const overlapping: OccupancyBlock = { ...requested, startsAt: '2026-12-07T18:00:00.000Z', endsAt: '2026-12-07T20:00:00.000Z' };
    const [monday] = buildOccupancyDays(venue, [confirmed, overlapping], '2026-12-07', 'operator');
    expect(monday.segments.map((segment) => [segment.start, segment.end, segment.state])).toEqual([
      ['16:00', '18:00', 'free'],
      ['18:00', '20:00', 'confirmed'],
      ['20:00', '21:00', 'requested'],
      ['21:00', '22:00', 'free'],
    ]);
  });

  it('F-49 AK2: Kurzangabe einer Anfrage für die Betreibersicht', () => {
    expect(describeBlockDetail(buildBooking({ responsibleName: 'Lea', groupSize: 10, sport: 'Volleyball' }))).toBe('Lea · 10 Personen · Volleyball');
  });

  it('F-33 AK7: Kurzangabe einer Anfrage ohne Sportart (sport: null) ohne Trennzeichen am Ende und ohne "null"', () => {
    const detail = describeBlockDetail(buildBooking({ responsibleName: 'Lea', groupSize: 10, sport: null }));
    expect(detail).toBe('Lea · 10 Personen');
    expect(detail).not.toContain('null');
  });

  it('F-49 AK3: genau 7 Tage mit Beschriftung, Sonntag geschlossen, Samstag mit eigenem Zeitfenster', () => {
    const days = buildOccupancyDays(venue, [], '2026-12-07', 'public');
    expect(days.map((day) => [day.day, day.label, day.closed])).toEqual([
      ['2026-12-07', 'Mo, 07.12.', false],
      ['2026-12-08', 'Di, 08.12.', false],
      ['2026-12-09', 'Mi, 09.12.', false],
      ['2026-12-10', 'Do, 10.12.', false],
      ['2026-12-11', 'Fr, 11.12.', false],
      ['2026-12-12', 'Sa, 12.12.', false],
      ['2026-12-13', 'So, 13.12.', true],
    ]);
    expect(days[5].segments).toEqual([{ start: '10:00', end: '14:00', state: 'free' }]);
    expect(days[6].segments).toEqual([]);
  });

  it('F-49 AK3: Buchungen außerhalb der Zeitfenster oder außerhalb der 7 Tage erscheinen nicht', () => {
    const outsideHours: OccupancyBlock = { startsAt: '2026-12-08T08:00:00.000Z', endsAt: '2026-12-08T09:00:00.000Z', status: 'confirmed' };
    const nextWeek: OccupancyBlock = { startsAt: '2026-12-14T17:00:00.000Z', endsAt: '2026-12-14T19:00:00.000Z', status: 'confirmed' };
    const days = buildOccupancyDays(venue, [outsideHours, nextWeek], '2026-12-07', 'public');
    expect(days.flatMap((day) => day.segments).every((segment) => segment.state === 'free')).toBe(true);
  });

  it('F-49 AK3: über die Zeitumstellung (28.03.2027) bleibt jede Zeile ein Kalendertag', () => {
    expect(buildOccupancyDays(venue, [], '2027-03-25', 'public').map((day) => day.day)).toEqual([
      '2027-03-25',
      '2027-03-26',
      '2027-03-27',
      '2027-03-28',
      '2027-03-29',
      '2027-03-30',
      '2027-03-31',
    ]);
  });

  it('F-49 AK3: Zeitraum und Zustände als Text', () => {
    expect(describeDayRange('2026-12-07', 7)).toBe('07.12. – 13.12.');
    expect(describeSegmentState('free')).toBe('Frei');
    expect(describeSegmentState('occupied')).toBe('Belegt');
    expect(describeSegmentState('requested')).toBe('Angefragt');
    expect(describeSegmentState('confirmed')).toBe('Bestätigt');
  });
});
