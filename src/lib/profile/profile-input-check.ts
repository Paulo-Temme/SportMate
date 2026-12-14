// Gemeinsame Prüfung vor dem Speichern eines Profils für beide Repositories (F-03).
import { ProfileError, profileAccessMessages } from './profile-error';
import { normalizeProfileInput, validateProfileInput, type ProfileInput } from './profile-model';

/**
 * Bereinigt und prüft Profilangaben vor dem Speichern.
 * Eingaben: Profilangaben. Rückgabe: bereinigte Angaben.
 * Fehler: `ProfileError` mit Meldungen je Feld, wenn etwas ungültig ist.
 * Feature: F-03 AK2, AK6
 */
export function requireValidProfileInput(input: ProfileInput): ProfileInput {
  const normalized = normalizeProfileInput(input);
  const errors = validateProfileInput(normalized);
  if (Object.keys(errors).length > 0) throw new ProfileError(profileAccessMessages.invalidInput, errors);
  return normalized;
}
