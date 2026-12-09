// Übersetzt Zeilen der Tabelle `profiles` in `UserProfile` und Eingaben in Spalten (F-03, Migration 0009).
import { isAgeGroup, readSportSkills, type ProfileInput, type UserProfile } from '../profile/profile-model';

/** Spalten, die das öffentliche Profil liest (nie E-Mail, nie Sperrdaten). Feature: F-03 */
export const profileColumns = 'id, display_name, bio, home_area, age_group, sports, created_at';

/** Zeile aus `profiles`, wie Supabase sie liefert. Feature: F-03 */
export type ProfileRow = {
  id: string;
  display_name: string;
  bio: string | null;
  home_area: string | null;
  age_group: string | null;
  sports: unknown;
  created_at: string;
};

/**
 * Wandelt eine Zeile in ein Profil; unbekannte Altersgruppen und ungültige Sportarten entfallen.
 * Eingaben: Zeile. Rückgabe: Profil. Fehler: keine.
 * Feature: F-03
 */
export function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    bio: row.bio ?? '',
    homeArea: row.home_area ?? '',
    ageGroup: isAgeGroup(row.age_group) ? row.age_group : null,
    sports: readSportSkills(row.sports),
    memberSince: row.created_at,
  };
}

/**
 * Wandelt bereinigte Eingaben in die änderbaren Spalten; leere Texte werden `null`.
 * Eingaben: Profilangaben. Rückgabe: Spaltenwerte. Fehler: keine.
 * Feature: F-03
 */
export function toProfileUpdate(input: ProfileInput): Record<string, unknown> {
  return {
    display_name: input.displayName,
    bio: input.bio === '' ? null : input.bio,
    home_area: input.homeArea === '' ? null : input.homeArea,
    age_group: input.ageGroup,
    sports: input.sports,
  };
}
