import { describe, expect, it } from 'vitest';
import { buildOccupancyDays } from './occupancy-calendar';
import { buildOccupancyGrid, describeGridCell, emptyGridText, listOperatorEntries, noOperatorEntriesText, type GridHalf } from './occupancy-grid';
import type { OccupancyBlock, OpeningSlot } from './venue-model';

// Halle: Montag–Freitag 16:00–22:00, Samstag 10:00–14:00, Sonntag geschlossen. Start Montag, 07.12.2026 (Berliner Zeit = UTC + 1).
const venue = {
  openingHours: [
    ...([1, 2, 3, 4, 5] as const).map((weekday): OpeningSlot => ({ weekday, opensAt: '16:00', closesAt: '22:00' })),
    { weekday: 6, opensAt: '10:00', closesAt: '14:00' } satisfies OpeningSlot,
  ],
};

const confirmed: OccupancyBlock = { startsAt: '2026-12-07T17:00:00.000Z', endsAt: '2026-12-07T19:00:00.000Z', status: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' };
const requested: OccupancyBlock = { startsAt: '2026-12-07T19:00:00.000Z', endsAt: '2026-12-07T20:00:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Badminton' };

const states = (cells: { halves: [GridHalf, GridHalf] }[]) => cells.map((cell) => cell.halves.map((half) => half.state));
const same = (state: GridHalf['state']) => [state, state];

describe('F-49 Raster: Tage × Stunden', () => {
  it('F-49 AK6: 7 Zeilen und Stundenspalten 10 bis 21 (früheste Öffnung bis späteste Schließung)', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed], '2026-12-07', 'public'));
    expect(grid.hours).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
    expect(grid.empty).toBe(false);
    expect(grid.rows.map((row) => row.label)).toEqual(['Mo, 07.12.', 'Di, 08.12.', 'Mi, 09.12.', 'Do, 10.12.', 'Fr, 11.12.', 'Sa, 12.12.', 'So, 13.12.']);
    expect(grid.rows.map((row) => row.day)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(grid.rows.map((row) => row.shortWeekday)).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']);
    for (const row of grid.rows) expect(row.cells.map((cell) => cell.hour)).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
  });

  it('F-49 AK6: Montag zeigt geschlossen, frei, belegt, frei', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed], '2026-12-07', 'public'));
    const monday = grid.rows[0];
    expect(states(monday.cells)).toEqual([
      same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), // 10–15
      same('free'), same('free'), // 16–17
      same('occupied'), same('occupied'), // 18–19
      same('free'), same('free'), // 20–21
    ]);
  });

  it('F-49 AK6: Samstag 10–13 frei, 14–21 geschlossen; Sonntag nur geschlossen', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed], '2026-12-07', 'public'));
    expect(states(grid.rows[5].cells)).toEqual([
      same('free'), same('free'), same('free'), same('free'), // 10–13
      same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), same('closed'), // 14–21
    ]);
    expect(states(grid.rows[6].cells)).toEqual(Array.from({ length: 12 }, () => same('closed')));
  });

  it('F-49 AK6: ein Dienstag ohne Buchung ist von 16 bis 21 frei und davor geschlossen', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed], '2026-12-07', 'public'));
    expect(states(grid.rows[1].cells)).toEqual([...Array.from({ length: 6 }, () => same('closed')), ...Array.from({ length: 6 }, () => same('free'))]);
  });

  it('F-49 AK6: Spalten ohne Samstag sind nur 16 bis 21', () => {
    const weekdaysOnly = buildOccupancyGrid(buildOccupancyDays(venue, [], '2026-12-07', 'public', 5));
    expect(weekdaysOnly.hours).toEqual([16, 17, 18, 19, 20, 21]);
    expect(weekdaysOnly.rows).toHaveLength(5);
  });

  it('F-49 AK6: halbe Öffnungszeiten werden zu ganzen Stunden aufgerundet (09:30–17:15 ergibt 9 bis 17)', () => {
    const odd = { openingHours: [{ weekday: 1, opensAt: '09:30', closesAt: '17:15' } satisfies OpeningSlot] };
    const grid = buildOccupancyGrid(buildOccupancyDays(odd, [], '2026-12-07', 'public', 1));
    expect(grid.hours).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(states(grid.rows[0].cells)).toEqual([['closed', 'free'], ...Array.from({ length: 7 }, () => same('free')), ['free', 'closed']]);
  });

  it('F-49 AK7: Buchung 18:30–19:00 macht Zelle 18 halb frei, halb belegt', () => {
    const halfHour: OccupancyBlock = { startsAt: '2026-12-07T17:30:00.000Z', endsAt: '2026-12-07T18:00:00.000Z', status: 'confirmed' };
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [halfHour], '2026-12-07', 'public'));
    const cell18 = grid.rows[0].cells.find((cell) => cell.hour === 18);
    expect(cell18?.halves).toEqual([
      { start: '18:00', end: '18:30', state: 'free' },
      { start: '18:30', end: '19:00', state: 'occupied' },
    ]);
    expect(cell18?.label).toBe('Mo 18:00–18:30 frei, 18:30–19:00 belegt');
    expect(grid.rows[0].cells.find((cell) => cell.hour === 19)?.label).toBe('Mo 19:00–20:00 frei');
  });

  it('F-49 AK7 (REV-05): bestätigte Buchung 18:15–18:30 macht die erste Hälfte von Zelle 18 belegt', () => {
    const quarter: OccupancyBlock = { startsAt: '2026-12-07T17:15:00.000Z', endsAt: '2026-12-07T17:30:00.000Z', status: 'confirmed' };
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [quarter], '2026-12-07', 'public'));
    const cell18 = grid.rows[0].cells.find((cell) => cell.hour === 18);
    expect(cell18?.label).toBe('Mo 18:00–18:30 belegt, 18:30–19:00 frei');
    expect(cell18?.halves.map((half) => half.state)).toEqual(['occupied', 'free']);
  });

  it('F-49 AK7 (REV-05): bestätigte Buchung 18:40–19:00 macht die zweite Hälfte von Zelle 18 belegt', () => {
    const tail: OccupancyBlock = { startsAt: '2026-12-07T17:40:00.000Z', endsAt: '2026-12-07T18:00:00.000Z', status: 'confirmed' };
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [tail], '2026-12-07', 'public'));
    const cell18 = grid.rows[0].cells.find((cell) => cell.hour === 18);
    expect(cell18?.label).toBe('Mo 18:00–18:30 frei, 18:30–19:00 belegt');
    expect(cell18?.halves.map((half) => half.state)).toEqual(['free', 'occupied']);
  });

  it('F-49 AK7 (REV-05): in der Betreibersicht gewinnt "angefragt" vor "frei", wenn die Anfrage nur einen Teil der Hälfte deckt', () => {
    const request: OccupancyBlock = { startsAt: '2026-12-07T17:15:00.000Z', endsAt: '2026-12-07T17:30:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Badminton' };
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [request], '2026-12-07', 'operator'));
    const cell18 = grid.rows[0].cells.find((cell) => cell.hour === 18);
    expect(cell18?.halves.map((half) => half.state)).toEqual(['requested', 'free']);
    expect(cell18?.label).toBe('Mo 18:00–18:30 angefragt · Tom · 6 Personen · Badminton, 18:30–19:00 frei');
  });

  it('F-49 AK7 (REV-05): in der Betreibersicht gewinnt "bestätigt" vor "angefragt" innerhalb derselben Hälfte', () => {
    const lea: OccupancyBlock = { startsAt: '2026-12-07T17:20:00.000Z', endsAt: '2026-12-07T17:30:00.000Z', status: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' };
    const tom: OccupancyBlock = { startsAt: '2026-12-07T17:00:00.000Z', endsAt: '2026-12-07T17:20:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Badminton' };
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [lea, tom], '2026-12-07', 'operator'));
    const cell18 = grid.rows[0].cells.find((cell) => cell.hour === 18);
    expect(cell18?.halves.map((half) => half.state)).toEqual(['confirmed', 'free']);
    expect(cell18?.label).toMatch(/^Mo 18:00–18:30 bestätigt · .*, 18:30–19:00 frei$/);
  });

  it('F-49 AK7: gleiche Hälften heißen "Mo 18:00–19:00 belegt", geschlossen "Mo 10:00–11:00 geschlossen"', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed], '2026-12-07', 'public'));
    const monday = grid.rows[0];
    expect(monday.cells.find((cell) => cell.hour === 18)?.label).toBe('Mo 18:00–19:00 belegt');
    expect(monday.cells.find((cell) => cell.hour === 10)?.label).toBe('Mo 10:00–11:00 geschlossen');
    expect(monday.cells.find((cell) => cell.hour === 16)?.label).toBe('Mo 16:00–17:00 frei');
    expect(grid.rows[6].cells[0].label).toBe('So 10:00–11:00 geschlossen');
  });

  it('F-49 AK7: describeGridCell nennt Wochentag, Stunde und Zustand; einstellige Stunde mit führender Null', () => {
    const closedHalves: [GridHalf, GridHalf] = [
      { start: '09:00', end: '09:30', state: 'closed' },
      { start: '09:30', end: '10:00', state: 'closed' },
    ];
    expect(describeGridCell('Sa', 9, closedHalves)).toBe('Sa 09:00–10:00 geschlossen');
    const mixed: [GridHalf, GridHalf] = [
      { start: '21:00', end: '21:30', state: 'free' },
      { start: '21:30', end: '22:00', state: 'closed' },
    ];
    expect(describeGridCell('Fr', 21, mixed)).toBe('Fr 21:00–21:30 frei, 21:30–22:00 geschlossen');
  });

  it('F-49 AK8: Betreibersicht nennt Zelle 20 angefragt mit Tom und Zelle 18 bestätigt mit Lea', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed, requested], '2026-12-07', 'operator'));
    const monday = grid.rows[0];
    const byHour = (hour: number) => monday.cells.find((cell) => cell.hour === hour);
    expect(byHour(20)?.label).toBe('Mo 20:00–21:00 angefragt · Tom · 6 Personen · Badminton');
    expect(byHour(18)?.label).toBe('Mo 18:00–19:00 bestätigt · Lea · 10 Personen · Volleyball');
    expect(byHour(19)?.label).toBe('Mo 19:00–20:00 bestätigt · Lea · 10 Personen · Volleyball');
    expect(byHour(21)?.label).toBe('Mo 21:00–22:00 frei');
    expect(byHour(16)?.label).toBe('Mo 16:00–17:00 frei');
    expect(byHour(20)?.halves).toEqual([
      { start: '20:00', end: '20:30', state: 'requested', detail: 'Tom · 6 Personen · Badminton' },
      { start: '20:30', end: '21:00', state: 'requested', detail: 'Tom · 6 Personen · Badminton' },
    ]);
    expect(byHour(18)?.halves[0].state).toBe('confirmed');
  });

  it('F-49 AK8: die öffentliche Sicht enthält in Zellen und Beschriftungen keine Namen', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays(venue, [confirmed, requested], '2026-12-07', 'public'));
    expect(JSON.stringify(grid)).not.toContain('Lea');
    expect(JSON.stringify(grid)).not.toContain('Tom');
    expect(JSON.stringify(grid)).not.toContain('angefragt');
  });

  it('F-49 AK8: describeGridCell hängt das Detail hinter den Zustand seiner Hälfte', () => {
    const halves: [GridHalf, GridHalf] = [
      { start: '18:00', end: '18:30', state: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' },
      { start: '18:30', end: '19:00', state: 'free' },
    ];
    expect(describeGridCell('Mo', 18, halves)).toBe('Mo 18:00–18:30 bestätigt · Lea · 10 Personen · Volleyball, 18:30–19:00 frei');
  });

  it('F-49 AK8: ohne Zeitfenster in den 7 Tagen hat das Raster keine Spalten und ist leer', () => {
    const grid = buildOccupancyGrid(buildOccupancyDays({ openingHours: [] }, [confirmed], '2026-12-07', 'public'));
    expect(grid.empty).toBe(true);
    expect(grid.hours).toEqual([]);
    expect(grid.rows).toHaveLength(7);
    for (const row of grid.rows) expect(row.cells).toEqual([]);
  });

  it('F-49 AK8: eine Halle nur mit Sonntag-Fenster ist über 5 Werktage leer, über 7 Tage nicht', () => {
    const sundayOnly = { openingHours: [{ weekday: 7, opensAt: '10:00', closesAt: '12:00' } satisfies OpeningSlot] };
    expect(buildOccupancyGrid(buildOccupancyDays(sundayOnly, [], '2026-12-07', 'public', 5)).empty).toBe(true);
    const week = buildOccupancyGrid(buildOccupancyDays(sundayOnly, [], '2026-12-07', 'public'));
    expect(week.empty).toBe(false);
    expect(week.hours).toEqual([10, 11]);
  });

  it('F-49 AK8: keine Tage ergeben ein leeres Raster ohne Zeilen', () => {
    expect(buildOccupancyGrid([])).toEqual({ hours: [], rows: [], empty: true });
  });
});

describe('F-49 AK11: Liste der Anfragen und Buchungen (listOperatorEntries)', () => {
  // Beispiel der Spec: Lea bestätigt 18:00–20:00, Tom angefragt 20:00–21:00 (Berliner Zeit = UTC + 1), Montag, 07.12.2026.
  const lea: OccupancyBlock = { startsAt: '2026-12-07T17:00:00.000Z', endsAt: '2026-12-07T19:00:00.000Z', status: 'confirmed', detail: 'Lea · 10 Personen · Volleyball' };
  const tom: OccupancyBlock = { startsAt: '2026-12-07T19:00:00.000Z', endsAt: '2026-12-07T20:00:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Badminton' };

  it('F-49 AK11: nennt Leas Buchung und Toms Anfrage in dieser Reihenfolge mit dem Text der Spec', () => {
    expect(listOperatorEntries([lea, tom], '2026-12-07', 7)).toEqual([
      'Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball',
      'Mo, 07.12. 20:00–21:00 angefragt · Tom · 6 Personen · Badminton',
    ]);
  });

  it('F-49 AK11: eine Anfrage, die eine Buchung überlappt, steht trotzdem in der Liste', () => {
    const kim: OccupancyBlock = { startsAt: '2026-12-07T18:00:00.000Z', endsAt: '2026-12-07T20:00:00.000Z', status: 'requested', detail: 'Kim · 10 Personen · Basketball' };
    expect(listOperatorEntries([lea, kim], '2026-12-07', 7)).toEqual([
      'Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball',
      'Mo, 07.12. 19:00–21:00 angefragt · Kim · 10 Personen · Basketball',
    ]);
  });

  it('F-49 AK11: Blöcke ohne Detail (öffentliche Sicht) werden übersprungen', () => {
    const withoutDetail: OccupancyBlock = { startsAt: '2026-12-07T15:00:00.000Z', endsAt: '2026-12-07T16:00:00.000Z', status: 'confirmed' };
    expect(listOperatorEntries([withoutDetail, lea], '2026-12-07', 7)).toEqual(['Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball']);
  });

  it('F-49 AK11: Blöcke außerhalb der 7 Tage fehlen, der letzte Tag zählt noch, der Beginn in Berliner Zeit entscheidet', () => {
    const before: OccupancyBlock = { ...tom, startsAt: '2026-12-06T22:30:00.000Z', endsAt: '2026-12-06T23:00:00.000Z' }; // So 06.12. 23:30 Berlin
    const firstMinute: OccupancyBlock = { ...tom, startsAt: '2026-12-06T23:30:00.000Z', endsAt: '2026-12-07T00:00:00.000Z' }; // Mo 07.12. 00:30 Berlin
    const lastDay: OccupancyBlock = { ...tom, startsAt: '2026-12-13T10:00:00.000Z', endsAt: '2026-12-13T11:00:00.000Z' }; // So 13.12. 11:00 Berlin
    const after: OccupancyBlock = { ...tom, startsAt: '2026-12-14T10:00:00.000Z', endsAt: '2026-12-14T11:00:00.000Z' }; // Mo 14.12.
    expect(listOperatorEntries([before, firstMinute, lastDay, after], '2026-12-07', 7)).toEqual([
      'Mo, 07.12. 00:30–01:00 angefragt · Tom · 6 Personen · Badminton',
      'So, 13.12. 11:00–12:00 angefragt · Tom · 6 Personen · Badminton',
    ]);
  });

  it('F-49 AK11: dayCount begrenzt den Zeitraum (1 Tag ohne den Dienstag)', () => {
    const tuesday: OccupancyBlock = { ...tom, startsAt: '2026-12-08T19:00:00.000Z', endsAt: '2026-12-08T20:00:00.000Z' };
    expect(listOperatorEntries([lea, tuesday], '2026-12-07', 1)).toEqual(['Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball']);
  });

  it('F-49 AK11: sortiert nach Beginn, auch wenn die Eingabe anders geordnet ist', () => {
    const tuesday: OccupancyBlock = { ...tom, startsAt: '2026-12-08T19:00:00.000Z', endsAt: '2026-12-08T20:00:00.000Z' };
    expect(listOperatorEntries([tuesday, tom, lea], '2026-12-07', 7)).toEqual([
      'Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball',
      'Mo, 07.12. 20:00–21:00 angefragt · Tom · 6 Personen · Badminton',
      'Di, 08.12. 20:00–21:00 angefragt · Tom · 6 Personen · Badminton',
    ]);
  });

  it('F-49 AK11: ohne Blöcke ist die Liste leer', () => {
    expect(listOperatorEntries([], '2026-12-07', 7)).toEqual([]);
  });

  it('F-49 AK11: die Texte für "keine Anfragen" und "keine Öffnungszeiten" stehen wörtlich fest', () => {
    expect(noOperatorEntriesText).toBe('Keine Anfragen in diesen 7 Tagen');
    expect(emptyGridText).toBe('Keine Öffnungszeiten in diesen 7 Tagen');
  });
});
