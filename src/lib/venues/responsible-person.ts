// Bestimmt die verantwortliche Person einer Hallenanfrage aus dem angemeldeten Konto (F-33 Fassung 2).
import type { AuthUser } from '../auth/auth-user';

/** Kontakttext für Demo-Konten ohne E-Mail-Adresse (F-33 AK8). */
export const demoContactText = 'Demo-Konto ohne E-Mail';

/**
 * Liefert Name und Kontakt der verantwortlichen Person aus dem Konto, statt sie im Formular einzugeben.
 * Eingaben: angemeldete Person. Rückgabe: `responsibleName` = Anzeigename, `contact` = E-Mail-Adresse,
 * bei Demo-Konten ohne E-Mail `demoContactText`. Fehler: keine.
 * Feature: F-33 (AK8)
 */
export function resolveResponsiblePerson(user: AuthUser): { responsibleName: string; contact: string } {
  return { responsibleName: user.displayName, contact: user.email ?? demoContactText };
}
