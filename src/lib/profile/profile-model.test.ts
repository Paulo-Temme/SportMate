// Unit-Tests des Profilmodells: Prüfung, Bereinigung und Anzeigehilfen (F-03).
import { describe, expect, it } from 'vitest';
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

  it('F-03 AK6: unbekannte Sportart, unbekanntes Niveau und doppelte Sportart werden abgelehnt', () => {
    expect(validateProfileInput({ ...lea, sports: [{ sport: 'Curling' as never, level: 'Profi' }] }).sports).toBe(profileMessages.sports);
    expect(validateProfileInput({ ...lea, sports: [{ sport: 'Laufen', level: 'Weltmeister' as never }] }).sports).toBe(profileMessages.sports);
    expect(
      validateProfileInput({ ...lea, sports: [{ sport: 'Laufen', level: 'Profi' }, { sport: 'Laufen', level: 'Anfänger' }] }).sports,
    ).toBe(profileMessages.sports);
  });

  it('F-03 AK4: ein Profil ohne Sportarten, Ort und Text ist gültig', () => {
    expect(validateProfileInput({ displayName: 'Neues Mitglied', bio: '', homeArea: '', ageGroup: null, sports: [] })).toEqual({});
  });
});

describe('normalizeProfileInput', () => {
  it('F-03 AK6: entfernt Rand-Leerzeichen aus allen Texten', () => {
    expect(normalizeProfileInput({ ...lea, displayName: '  Lea ', bio: ' Hallo ', homeArea: ' Mürwik ' })).toMatchObject({ displayName: 'Lea', bio: 'Hallo', homeArea: 'Mürwik' });
  });
});

describe('readSportSkills', () => {
  it('F-03: liest gültige Einträge aus gespeicherten Daten und verwirft alles andere', () => {
    expect(
      readSportSkills([{ sport: 'Laufen', level: 'Profi' }, { sport: 'Curling', level: 'Profi' }, 'kaputt', null, { sport: 'Laufen', level: 'Anfänger' }]),
    ).toEqual([{ sport: 'Laufen', level: 'Profi' }]);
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
