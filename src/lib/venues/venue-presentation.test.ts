import { describe, expect, it } from 'vitest';
import { describeHourlyPrice, describeOpeningHours, formatEuro } from './venue-presentation';

describe('F-37 AK1: Anzeigetexte einer Halle in der Hallen-Liste', () => {
  it.each([
    [2500, '25 €'],
    [3750, '37,50 €'],
    [5, '0,05 €'],
    [0, '0 €'],
  ])('F-37 AK1: formatiert %i Cent als "%s"', (cents, text) => {
    expect(formatEuro(cents)).toBe(text);
  });

  it('F-37 AK1: beschreibt den Richtpreis je Stunde', () => {
    expect(describeHourlyPrice(2500)).toBe('Richtpreis 25 € pro Stunde');
    expect(describeHourlyPrice(0)).toBe('Kostenlos');
  });

  it('F-37 AK1: fasst Zeitfenster je Wochentag zusammen, sortiert', () => {
    expect(
      describeOpeningHours([
        { weekday: 3, opensAt: '17:00', closesAt: '22:00' },
        { weekday: 1, opensAt: '19:00', closesAt: '22:00' },
        { weekday: 1, opensAt: '08:00', closesAt: '12:00' },
      ]),
    ).toEqual(['Mo 08:00–12:00, 19:00–22:00', 'Mi 17:00–22:00']);
  });
});
