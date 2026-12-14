// Fachlicher Fehler rund um Profile mit deutscher Meldung, optional mit Meldungen je Feld (F-03).
import type { ProfileInputErrors } from './profile-model';

/** Meldungen zu Anmeldung und Speichern des Profils. Einzige Stelle für diese Texte. Feature: F-03 */
export const profileAccessMessages = {
  authRequired: 'Bitte zuerst anmelden.',
  invalidInput: 'Bitte prüfe die markierten Angaben.',
  notFound: 'Profil nicht gefunden',
} as const;

/**
 * Wird geworfen, wenn eine Profilregel verletzt ist.
 * Eingaben: deutsche Meldung, optional Meldungen je Feld. Feature: F-03
 */
export class ProfileError extends Error {
  readonly fieldErrors: ProfileInputErrors;

  constructor(message: string, fieldErrors: ProfileInputErrors = {}) {
    super(message);
    this.name = 'ProfileError';
    this.fieldErrors = fieldErrors;
  }
}
