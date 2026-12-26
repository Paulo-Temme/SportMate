// Unit-Tests des Profilmodells: Prüfung, Bereinigung und Anzeigehilfen (F-03).
import { describe, expect, it } from 'vitest';
import type { Sport } from '../events/event-model';
import {
  ageGroups,
  createEmptyProfile,
  formatMemberSince,
  normalizeProfileInput,
  profileMessages,
  readSportSkills,
  skillLevels,
  validateProfileInput,
  type ProfileInput,
  type SportSkill,
} from './profile-model';

const lea: ProfileInput = { displayName: 'Lea', bio: '', homeArea: '', ageGroup: '20–25', sports: [{ sport: 'Volleyball', level: 'Anfänger' }] };

describe('validateProfileInput', () => {
  it('F-03 AK1: Lea mit Volleyball (Anfänger) und 20–25 ist gültig', () => {
    expect(validateProfileInput(lea)).toEqual({});
  });

  it.each(['L', ' L ', 'x'.repeat(41), '   '])('F-03 AK2: Anzeigename %j ergibt „2–40 Zeichen“', (displayName) => {
    expect(validateProfileInput({ ...lea, displayName }).displayName).toBe(profileMessages.displayName);
    expect(profileMessages.displayName).toContain('2–40 Zeichen');
  });

  it('F-03 AK6: Über mich mit 201 Zeichen ergibt „Höchstens 200 Zeichen“, 200 sind erlaubt', () => {
    expect(validateProfileInput({ ...lea, bio: 'a'.repeat(201) }).bio).toBe('Höchstens 200 Zeichen');
    expect(validateProfileInput({ ...lea, bio: 'a'.repeat(200) }).bio).toBeUndefined();
  });

  it('F-03 AK6: Ort mit 41 Zeichen ergibt „Höchstens 40 Zeichen“', () => {
    expect(validateProfileInput({ ...lea, homeArea: 'b'.repeat(41) }).homeArea).toBe('Höchstens 40 Zeichen');
    expect(validateProfileInput({ ...lea, homeArea: 'b'.repeat(40) }).homeArea).toBeUndefined();
  });

  it('F-03 AK6: unbekannte Altersgruppe wird abgelehnt, keine Angabe ist erlaubt', () => {
    expect(validateProfileInput({ ...lea, ageGroup: '99' as never }).ageGroup).toBe(profileMessages.ageGroup);
    expect(validateProfileInput({ ...lea, ageGroup: null }).ageGroup).toBeUndefined();
  });

  it('F-03 AK6 (geändert 26.12.2026, AK13): zu kurzer Name, unbekanntes Niveau und doppelte Sportart werden abgelehnt', () => {
    expect(validateProfileInput({ ...lea, sports: [{ sport: 'C' as Sport, level: 'Profi' }] }).sports).toBe(profileMessages.sports);
    expect(validateProfileInput({ ...lea, sports: [{ sport: 'Laufen', level: 'Weltmeister' as never }] }).sports).toBe(profileMessages.sports);
    expect(
      validateProfileInput({ ...lea, sports: [{ sport: 'Laufen', level: 'Profi' }, { sport: 'Laufen', level: 'Anfänger' }] }).sports,
    ).toBe(profileMessages.sports);
  });

  it('F-03 AK4: ein Profil ohne Sportarten, Ort und Text ist gültig', () => {
    expect(validateProfileInput({ displayName: 'Neues Mitglied', bio: '', homeArea: '', ageGroup: null, sports: [] })).toEqual({});
  });
});

/** Eigene Sportart mit Niveau „Anfänger“. */
function custom(sport: string): SportSkill {
  return { sport: sport as Sport, level: 'Anfänger' };
}

describe('F-03 AK13: eigene Sportarten', () => {
  it.each(['Padel', 'Go', 'x'.repeat(30)])('F-03 AK13: „%s“ ist gültig', (name) => {
    expect(validateProfileInput({ ...lea, sports: [custom(name)] })).toEqual({});
  });

  it.each(['', 'P', ' P ', 'x'.repeat(31)])('F-03 AK13: %j wird abgelehnt (2–30 Zeichen)', (name) => {
    expect(validateProfileInput({ ...lea, sports: [custom(name)] }).sports).toBe(profileMessages.sports);
  });

  it.each([
    ['Padel', 'PADEL'],
    ['Volleyball', 'volleyball'],
    ['Fußball', 'FUSSBALL'],
  ])('F-03 AK13: „%s“ und „%s“ gelten als doppelt', (first, second) => {
    expect(validateProfileInput({ ...lea, sports: [custom(first), custom(second)] }).sports).toBe(profileMessages.sports);
  });

  it('F-03 AK13: 6 Sportarten sind erlaubt, 7 nicht', () => {
    const seven = ['Padel', 'Schach', 'Yoga', 'Judo', 'Rudern', 'Segeln', 'Klettern'].map(custom);
    expect(validateProfileInput({ ...lea, sports: seven.slice(0, 6) })).toEqual({});
    expect(validateProfileInput({ ...lea, sports: seven }).sports).toBe('Höchstens 6 Sportarten. Entferne zuerst eine andere.');
  });

  it('F-03 AK13: beim Speichern entfallen Rand-Leerzeichen, „volleyball“ wird zur festen Sportart', () => {
    expect(normalizeProfileInput({ ...lea, sports: [custom(' Padel '), custom('volleyball')] }).sports).toEqual([
      { sport: 'Padel', level: 'Anfänger' },
      { sport: 'Volleyball', level: 'Anfänger' },
    ]);
  });
});

describe('normalizeProfileInput', () => {
  it('F-03 AK6: entfernt Rand-Leerzeichen aus allen Texten', () => {
    expect(normalizeProfileInput({ ...lea, displayName: '  Lea ', bio: ' Hallo ', homeArea: ' Mürwik ' })).toMatchObject({ displayName: 'Lea', bio: 'Hallo', homeArea: 'Mürwik' });
  });
});

describe('readSportSkills', () => {
  it('F-03 (geändert 26.12.2026, AK13): liest feste und eigene Sportarten und verwirft Ungültiges und Doppeltes', () => {
    expect(
      readSportSkills([
        { sport: 'Laufen', level: 'Profi' },
        { sport: ' Curling ', level: 'Profi' },
        'kaputt',
        null,
        { sport: 'laufen', level: 'Anfänger' },
        { sport: 'CURLING', level: 'Anfänger' },
        { sport: 'X', level: 'Profi' },
        { sport: 7, level: 'Profi' },
        { sport: 'Padel', level: 'Weltmeister' },
      ]),
    ).toEqual([
      { sport: 'Laufen', level: 'Profi' },
      { sport: 'Curling', level: 'Profi' },
    ]);
    expect(readSportSkills('kein Array')).toEqual([]);
  });
});

describe('formatMemberSince', () => {
  it('F-03 AK5: „2026-10-03T08:00:00Z“ ergibt „Oktober 2026“', () => {
    expect(formatMemberSince('2026-10-03T08:00:00Z')).toBe('Oktober 2026');
  });

  it('F-03 AK5: ungültiges Datum ergibt einen leeren Text', () => {
    expect(formatMemberSince('kein Datum')).toBe('');
  });
});

describe('createEmptyProfile', () => {
  it('F-03 AK10: ein neues Profil hat nur Name und Beitrittsdatum', () => {
    expect(createEmptyProfile('u1', 'Tom', '2026-12-09T10:00:00Z')).toEqual({
      id: 'u1',
      displayName: 'Tom',
      bio: '',
      homeArea: '',
      ageGroup: null,
      sports: [],
      memberSince: '2026-12-09T10:00:00Z',
    });
  });

  it('F-03: Listen für Formular und Anzeige', () => {
    expect(skillLevels).toEqual(['Anfänger', 'Fortgeschritten', 'Profi']);
    expect(ageGroups).toEqual(['unter 20', '20–25', '26–35', '36–50', 'über 50']);
  });
});
