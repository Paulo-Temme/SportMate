import { describe, expect, it } from 'vitest';
import { addDays, formatClock, parseClock, readBerlinClock, toBerlinIso } from './berlin-clock';

describe('F-43 AK4 / F-49 AK3: Uhrzeiten und Kalendertage in Berliner Zeit', () => {
  it.each([
    ['00:00', 0],
    ['08:30', 510],
    ['23:59', 1439],
  ])('F-43 AK4: liest %s als %i Minuten', (text, minutes) => {
    expect(parseClock(text)).toBe(minutes);
  });

  it.each(['24:00', '7:00', '12:60', '', 'abc', '12:5'])('F-43 AK4: lehnt "%s" ab', (text) => {
    expect(parseClock(text)).toBeNull();
  });

  it('F-43 AK4: formatiert Minuten als HH:MM', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(1080)).toBe('18:00');
    expect(formatClock(1439)).toBe('23:59');
  });

  it('F-49 AK3: rechnet Berliner Wanduhrzeit in UTC um, im Winter und im Sommer', () => {
    expect(toBerlinIso('2026-12-10', '18:00')).toBe('2026-12-10T17:00:00.000Z');
    expect(toBerlinIso('2027-07-01', '18:00')).toBe('2027-07-01T16:00:00.000Z');
    expect(toBerlinIso('2027-03-28', '12:00')).toBe('2027-03-28T10:00:00.000Z');
  });

  it('F-49 AK3: liest Tag, ISO-Wochentag und Minuten in Berliner Zeit', () => {
    expect(readBerlinClock('2026-12-10T17:00:00.000Z')).toEqual({ day: '2026-12-10', weekday: 4, minutes: 1080 });
    expect(readBerlinClock('2026-12-13T22:59:00.000Z')).toEqual({ day: '2026-12-13', weekday: 7, minutes: 1439 });
    expect(readBerlinClock('2026-12-13T23:00:00.000Z')).toEqual({ day: '2026-12-14', weekday: 1, minutes: 0 });
  });

  it('F-49 AK3: blättert um ganze Kalendertage, auch über die Zeitumstellung', () => {
    expect(addDays('2026-12-07', 7)).toBe('2026-12-14');
    expect(addDays('2026-12-07', -7)).toBe('2026-11-30');
    expect(addDays('2027-03-27', 1)).toBe('2027-03-28');
    expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});
