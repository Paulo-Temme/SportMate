// Unit-Tests: das Ende wandert mit dem Beginn, die bisherige Dauer bleibt erhalten, höchstens 23:59 (F-57).
import { describe, expect, it } from 'vitest';
import { shiftEndTime } from './end-time';

describe('shiftEndTime', () => {
  it.each([
    ['18:00', '20:00', '19:30', '21:30'],
    ['19:30', '21:00', '18:30', '20:00'],
  ])('F-57 AK1: Beginn %s, Ende %s, neuer Beginn %s ergibt Ende %s', (previousStart, previousEnd, nextStart, expected) => {
    expect(shiftEndTime(previousStart, previousEnd, nextStart)).toBe(expected);
  });

  it('F-57 AK3: Beginn 18:00 → 22:30 bei Ende 20:00 ergibt höchstens 23:59', () => {
    expect(shiftEndTime('18:00', '20:00', '22:30')).toBe('23:59');
  });

  it('F-57 AK3: danach Beginn 20:00 behält die gültige Dauer 1 Std. 29 Min.: Ende 21:29', () => {
    expect(shiftEndTime('22:30', '23:59', '20:00')).toBe('21:29');
  });

  it('F-57 AK3: Randwert genau bis 23:59 bleibt unverändert, eine Minute weiter wird begrenzt', () => {
    expect(shiftEndTime('18:00', '20:00', '21:59')).toBe('23:59');
    expect(shiftEndTime('18:00', '20:00', '22:00')).toBe('23:59');
  });

  it.each([
    ['Ende vor Beginn', '18:00', '17:00', '19:00', '17:00'],
    ['Ende gleich Beginn', '18:00', '18:00', '19:00', '18:00'],
    ['Dauer über 12 Std.', '08:00', '20:01', '09:00', '20:01'],
    ['Ende leer', '18:00', '', '19:00', ''],
    ['Ende unlesbar', '18:00', '2x:00', '19:00', '2x:00'],
    ['neuer Beginn leer', '18:00', '20:00', '', '20:00'],
    ['neuer Beginn unlesbar', '18:00', '20:00', '25:00', '20:00'],
  ])('F-57 AK4: %s – Beginn %s, Ende %s, neuer Beginn %s lässt Ende %s unverändert', (_case, previousStart, previousEnd, nextStart, expected) => {
    expect(shiftEndTime(previousStart, previousEnd, nextStart)).toBe(expected);
  });

  it('F-57 AK4: genau 12 Std. ist noch gültig und wird verschoben', () => {
    expect(shiftEndTime('08:00', '20:00', '09:00')).toBe('21:00');
  });
});
