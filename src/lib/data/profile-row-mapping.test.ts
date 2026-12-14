// Unit-Tests der Übersetzung zwischen `profiles`-Zeilen und Profilen (F-03).
import { describe, expect, it } from 'vitest';
import { mapProfileRow, profileColumns, toProfileUpdate } from './profile-row-mapping';

describe('mapProfileRow', () => {
  it('F-03 AK1: übernimmt alle Felder', () => {
    expect(
      mapProfileRow({ id: 'u1', display_name: 'Lea', bio: 'Hallo', home_area: 'Mürwik', age_group: '20–25', sports: [{ sport: 'Volleyball', level: 'Anfänger' }], created_at: '2026-10-01T08:00:00Z' }),
    ).toEqual({ id: 'u1', displayName: 'Lea', bio: 'Hallo', homeArea: 'Mürwik', ageGroup: '20–25', sports: [{ sport: 'Volleyball', level: 'Anfänger' }], memberSince: '2026-10-01T08:00:00Z' });
  });

  it('F-03 AK10: leere Spalten werden zu leeren Werten, Unbekanntes entfällt', () => {
    expect(mapProfileRow({ id: 'u1', display_name: 'Lea', bio: null, home_area: null, age_group: 'x', sports: null, created_at: '2026-10-01' })).toMatchObject({ bio: '', homeArea: '', ageGroup: null, sports: [] });
  });

  it('F-03 AK3: die gelesenen Spalten enthalten keine E-Mail', () => {
    expect(profileColumns).not.toContain('email');
  });
});

describe('toProfileUpdate', () => {
  it('F-03: leere Texte werden null', () => {
    expect(toProfileUpdate({ displayName: 'Lea', bio: '', homeArea: '', ageGroup: null, sports: [] })).toEqual({ display_name: 'Lea', bio: null, home_area: null, age_group: null, sports: [] });
  });
});
