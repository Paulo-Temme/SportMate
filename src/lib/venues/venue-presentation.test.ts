import { describe, expect, it } from 'vitest';
import { describeHourlyPrice, describeHourlyPriceShort, describeOpeningHours, formatEuro, listHouseRules } from './venue-presentation';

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

describe('F-37 AK2a: Kurzpreis in der geschlossenen Hallenzeile', () => {
  it('F-37 AK2a: zeigt den Richtpreis kurz als „25 € / Std.“', () => {
    expect(describeHourlyPriceShort(2500)).toBe('25 € / Std.');
  });

  it('F-37 AK2a: zeigt 0 Cent als „Kostenlos“', () => {
    expect(describeHourlyPriceShort(0)).toBe('Kostenlos');
  });

  it('F-37 AK2a: zeigt krumme Eurobeträge mit zwei Nachkommastellen als „37,50 € / Std.“', () => {
    expect(describeHourlyPriceShort(3750)).toBe('37,50 € / Std.');
  });
});

describe('F-39 AK6: Hallenregeln als Listenpunkte', () => {
  it('F-39 AK6: trennt zwei Sätze der Demohalle und behält den Zusatz „(Testdaten)“ am zweiten Punkt', () => {
    expect(listHouseRules('Nur Hallenschuhe mit heller Sohle. Halle nach der Nutzung besenrein verlassen. (Testdaten)')).toEqual([
      'Nur Hallenschuhe mit heller Sohle.',
      'Halle nach der Nutzung besenrein verlassen. (Testdaten)',
    ]);
  });

  it('F-39 AK6: trennt an Zeilenumbrüchen', () => {
    expect(listHouseRules('Keine Straßenschuhe\nGetränke nur in Flaschen')).toEqual(['Keine Straßenschuhe', 'Getränke nur in Flaschen']);
  });

  it('F-39 AK6: trennt nicht nach der Abkürzung „ca.“ („Bitte ca. 10 min vorher da sein.“)', () => {
    expect(listHouseRules('Bitte ca. 10 min vorher da sein.')).toEqual(['Bitte ca. 10 min vorher da sein.']);
  });

  it.each([
    ['Ca. 10 min vorher da sein.'],
    ['Max. 20 Personen.'],
    ['Schlüssel bei Nr. 5 abholen.'],
    ['Bitte z. B. Hallenschuhe tragen.'],
    ['Umkleiden im 1. Obergeschoss.'],
    ['Bälle inkl. Pumpe mitbringen.'],
  ])('F-39 AK6 (REV-01): „%s“ bleibt ein einziger Punkt', (text) => {
    expect(listHouseRules(text)).toEqual([text]);
  });

  it.each([[''], ['   ']])('F-39 AK6: liefert für %j eine leere Liste', (text) => {
    expect(listHouseRules(text)).toEqual([]);
  });

  it('F-39 AK6: trennt nach „!“ und „?“, auch bei doppeltem Leerraum, und trimmt die Punkte', () => {
    expect(listHouseRules('Erst umziehen!  Dann rein?')).toEqual(['Erst umziehen!', 'Dann rein?']);
  });
});
