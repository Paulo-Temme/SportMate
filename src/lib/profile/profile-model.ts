// Profil einer Person: Typen, feste Auswahllisten, Prüfung und Anzeigehilfen. Kennt weder Oberfläche noch Datenbank (F-03).
import { sports, type Sport } from '../events/event-model';

/** Niveaus einer Sportart im Profil. Feature: F-03 */
export const skillLevels = ['Anfänger', 'Fortgeschritten', 'Profi'] as const;
/** Ein Niveau aus `skillLevels`. Feature: F-03 */
export type SkillLevel = (typeof skillLevels)[number];

/** Altersgruppen zur Auswahl; das Geburtsdatum wird nie gespeichert. Feature: F-03 */
export const ageGroups = ['unter 20', '20–25', '26–35', '36–50', 'über 50'] as const;
/** Eine Altersgruppe aus `ageGroups`. Feature: F-03 */
export type AgeGroup = (typeof ageGroups)[number];

/** Sportart mit Niveau. Feature: F-03 */
export type SportSkill = { sport: Sport; level: SkillLevel };

/** Öffentliches Profil. Enthält bewusst keine E-Mail. `memberSince` ist ein ISO-Zeitpunkt. Feature: F-03 */
export type UserProfile = {
  id: string;
  displayName: string;
  bio: string;
  homeArea: string;
  ageGroup: AgeGroup | null;
  sports: SportSkill[];
  memberSince: string;
};

/** Änderbare Felder des eigenen Profils. Feature: F-03 */
export type ProfileInput = Pick<UserProfile, 'displayName' | 'bio' | 'homeArea' | 'ageGroup' | 'sports'>;

/** Grenzen der Felder (Zeichen nach Entfernen der Rand-Leerzeichen). Feature: F-03 */
export const profileLimits = { displayNameMin: 2, displayNameMax: 40, bio: 200, homeArea: 40, sports: sports.length } as const;

/** Meldungen der Prüfung je Feld. Feature: F-03 AK2, AK6 */
export const profileMessages = {
  displayName: 'Der Anzeigename muss 2–40 Zeichen haben.',
  bio: 'Höchstens 200 Zeichen',
  homeArea: 'Höchstens 40 Zeichen',
  ageGroup: 'Bitte eine Altersgruppe aus der Liste wählen.',
  sports: 'Bitte jede Sportart nur einmal und mit Niveau wählen.',
} as const;

/** Fehler der Prüfung je Feld; leeres Objekt heißt gültig. Feature: F-03 */
export type ProfileInputErrors = Partial<Record<keyof ProfileInput, string>>;

function isSport(value: unknown): value is Sport {
  return typeof value === 'string' && (sports as readonly string[]).includes(value);
}

function isSkillLevel(value: unknown): value is SkillLevel {
  return typeof value === 'string' && (skillLevels as readonly string[]).includes(value);
}

/**
 * Prüft, ob ein Wert eine Altersgruppe aus `ageGroups` ist.
 * Eingaben: beliebiger Wert. Rückgabe: `true` bei gültiger Altersgruppe. Fehler: keine.
 * Feature: F-03
 */
export function isAgeGroup(value: unknown): value is AgeGroup {
  return typeof value === 'string' && (ageGroups as readonly string[]).includes(value);
}

function isValidSkillList(list: readonly SportSkill[]): boolean {
  if (list.length > profileLimits.sports) return false;
  const seen = new Set<string>();
  return list.every((entry) => {
    if (!isSport(entry.sport) || !isSkillLevel(entry.level) || seen.has(entry.sport)) return false;
    seen.add(entry.sport);
    return true;
  });
}

/**
 * Prüft die Eingaben des Profilformulars.
 * Eingaben: Profilangaben. Rückgabe: Meldung je fehlerhaftem Feld, `{}` wenn alles gültig ist.
 * Fehler: keine.
 * Feature: F-03 AK2, AK4, AK6
 */
export function validateProfileInput(input: ProfileInput): ProfileInputErrors {
  const errors: ProfileInputErrors = {};
  const nameLength = input.displayName.trim().length;
  if (nameLength < profileLimits.displayNameMin || nameLength > profileLimits.displayNameMax) errors.displayName = profileMessages.displayName;
  if (input.bio.trim().length > profileLimits.bio) errors.bio = profileMessages.bio;
  if (input.homeArea.trim().length > profileLimits.homeArea) errors.homeArea = profileMessages.homeArea;
  if (input.ageGroup !== null && !isAgeGroup(input.ageGroup)) errors.ageGroup = profileMessages.ageGroup;
  if (!isValidSkillList(input.sports)) errors.sports = profileMessages.sports;
  return errors;
}

/**
 * Entfernt Rand-Leerzeichen aus allen Textfeldern.
 * Eingaben: Profilangaben. Rückgabe: bereinigte Kopie. Fehler: keine.
 * Feature: F-03 AK6
 */
export function normalizeProfileInput(input: ProfileInput): ProfileInput {
  return {
    displayName: input.displayName.trim(),
    bio: input.bio.trim(),
    homeArea: input.homeArea.trim(),
    ageGroup: input.ageGroup,
    sports: input.sports.map((entry) => ({ sport: entry.sport, level: entry.level })),
  };
}

/**
 * Liest Sportarten aus gespeicherten Daten (z. B. jsonb). Ungültige und doppelte Einträge entfallen.
 * Eingaben: beliebiger Wert. Rückgabe: Liste gültiger Einträge. Fehler: keine.
 * Feature: F-03
 */
export function readSportSkills(value: unknown): SportSkill[] {
  if (!Array.isArray(value)) return [];
  const result: SportSkill[] = [];
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { sport, level } = entry as Record<string, unknown>;
    if (isSport(sport) && isSkillLevel(level) && !result.some((known) => known.sport === sport)) result.push({ sport, level });
  }
  return result.slice(0, profileLimits.sports);
}

/**
 * Formatiert das Beitrittsdatum als „Monat Jahr“ (Europe/Berlin).
 * Eingaben: ISO-Zeitpunkt. Rückgabe: z. B. „Oktober 2026“, leer bei ungültigem Datum. Fehler: keine.
 * Feature: F-03 AK5
 */
export function formatMemberSince(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(date);
}

/**
 * Erzeugt ein Profil ohne Angaben außer Name und Beitrittsdatum.
 * Eingaben: Kennung, Anzeigename, ISO-Zeitpunkt. Rückgabe: Profil. Fehler: keine.
 * Feature: F-03 AK4, AK10
 */
export function createEmptyProfile(id: string, displayName: string, memberSince: string): UserProfile {
  return { id, displayName, bio: '', homeArea: '', ageGroup: null, sports: [], memberSince };
}
