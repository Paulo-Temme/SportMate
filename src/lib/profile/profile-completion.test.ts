// Unit-Tests der Vollständigkeit eines Profils (F-03 AK11).
import { describe, expect, it } from 'vitest';
import { describeProfileCompletion } from './profile-completion';
import { createEmptyProfile } from './profile-model';

const empty = createEmptyProfile('lea', 'Lea', '2026-10-01T08:00:00Z');

describe('describeProfileCompletion', () => {
  it('F-03 AK11: leeres Profil ist zu 0 % ausgefüllt, alle vier Angaben fehlen in fester Reihenfolge', () => {
    expect(describeProfileCompletion(empty)).toEqual({ percent: 0, missing: ['Sportart', 'Über mich', 'Ort', 'Altersgruppe'] });
  });

  it('F-03 AK11: Sportart und Ort gesetzt ergibt 50 %', () => {
    expect(describeProfileCompletion({ ...empty, sports: [{ sport: 'Laufen', level: 'Profi' }], homeArea: 'Mürwik' })).toEqual({ percent: 50, missing: ['Über mich', 'Altersgruppe'] });
  });

  it('F-03 AK11: Über mich aus Leerzeichen zählt als leer', () => {
    expect(describeProfileCompletion({ ...empty, bio: '   ' }).missing).toContain('Über mich');
  });

  it('F-03 AK11: vollständiges Profil ergibt 100 % ohne fehlende Angaben', () => {
    expect(describeProfileCompletion({ ...empty, sports: [{ sport: 'Laufen', level: 'Profi' }], bio: 'Hallo', homeArea: 'Mürwik', ageGroup: '20–25' })).toEqual({ percent: 100, missing: [] });
  });

  it('F-03 AK11: drei von vier ergibt 75 %', () => {
    expect(describeProfileCompletion({ ...empty, bio: 'Hallo', homeArea: 'Mürwik', ageGroup: '20–25' }).percent).toBe(75);
  });
});
