import { describe, expect, it } from 'vitest';
import { isFixedSport, normalizeSport } from './sport-name';

describe('F-51 AK2/AK4: Name einer Sportart bereinigen', () => {
  it('F-51 AK2: entfernt Leerzeichen am Rand einer eigenen Sportart', () => {
    expect(normalizeSport(' Padel ')).toBe('Padel');
    expect(normalizeSport('\tPadel\n')).toBe('Padel');
  });

  it('F-51 AK2: lässt eine eigene Sportart sonst unverändert (innen, Schreibweise)', () => {
    expect(normalizeSport('Beach Tennis')).toBe('Beach Tennis');
    expect(normalizeSport('Padel')).toBe('Padel');
  });

  it.each([
    ['volleyball', 'Volleyball'],
    ['VOLLEYBALL', 'Volleyball'],
    ['  volleyball  ', 'Volleyball'],
    ['fußball', 'Fußball'],
    ['Fußball', 'Fußball'],
    ['badminton', 'Badminton'],
    ['BASKETBALL', 'Basketball'],
    ['laufen', 'Laufen'],
    ['tischtennis', 'Tischtennis'],
  ])('F-51 AK4: ordnet %j der festen Sportart %j zu', (input, expected) => {
    expect(normalizeSport(input)).toBe(expected);
    expect(isFixedSport(normalizeSport(input))).toBe(true);
  });

  it.each(['Fussball', 'FUSSBALL', 'fussball', ' fussball ', 'FUßBALL'])('F-51 AK4 (REV-02): ordnet %j wegen ss = ß „Fußball“ zu', (input) => {
    expect(normalizeSport(input)).toBe('Fußball');
    expect(isFixedSport(normalizeSport(input))).toBe(true);
  });

  it('F-51 AK4: eine eigene Sportart gilt danach nicht als feste Sportart', () => {
    expect(isFixedSport(normalizeSport(' Padel '))).toBe(false);
  });

  it('F-51 AK3: gibt leeren Text und Leerzeichen als leeren Text zurück (Längenprüfung macht die Validierung)', () => {
    expect(normalizeSport('')).toBe('');
    expect(normalizeSport('   ')).toBe('');
  });
});
