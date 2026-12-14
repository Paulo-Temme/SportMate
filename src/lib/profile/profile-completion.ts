// Wie vollständig ein Profil ausgefüllt ist, für die Fortschrittsanzeige im eigenen Profil (F-03 AK11).
import type { UserProfile } from './profile-model';

/** Optionale Profilangaben, die zur Vollständigkeit zählen, in Anzeigereihenfolge. Feature: F-03 AK11 */
export type ProfileCompletionItem = 'Sportart' | 'Über mich' | 'Ort' | 'Altersgruppe';

/** Ergebnis: Anteil in Prozent (0–100, ganzzahlig) und fehlende Angaben. Feature: F-03 AK11 */
export type ProfileCompletion = { percent: number; missing: ProfileCompletionItem[] };

/**
 * Berechnet, wie viele der vier optionalen Angaben (Sportart, Über mich, Ort, Altersgruppe) gesetzt sind.
 * Eingaben: Profil. Rückgabe: Prozent und fehlende Angaben in fester Reihenfolge. Fehler: keine.
 * Feature: F-03 AK11
 */
export function describeProfileCompletion(profile: UserProfile): ProfileCompletion {
  const checks: Array<[ProfileCompletionItem, boolean]> = [
    ['Sportart', profile.sports.length > 0],
    ['Über mich', profile.bio.trim() !== ''],
    ['Ort', profile.homeArea.trim() !== ''],
    ['Altersgruppe', profile.ageGroup !== null],
  ];
  const missing = checks.filter(([, done]) => !done).map(([item]) => item);
  return { percent: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}
