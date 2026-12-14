// Schnittstelle für Profile: öffentliches Profil lesen, eigenes Profil ändern. Oberfläche kennt nur diese Schnittstelle (F-03).
import type { ProfileInput, UserProfile } from '../profile/profile-model';

export type { ProfileInput, UserProfile } from '../profile/profile-model';

/**
 * Profile. Umsetzungen: lokal im Browser (`LocalProfileRepository`) und Supabase (`SupabaseProfileRepository`).
 * Fehler: Fachfehler als `ProfileError`, technische Fehler als `Error`.
 * Feature: F-03
 */
export interface ProfileRepository {
  /** Öffentliches Profil einer Person (ohne E-Mail) oder `null`, wenn es die Person nicht gibt. */
  getProfile(userId: string): Promise<UserProfile | null>;

  /** Speichert das eigene Profil. Fehler: `ProfileError` ohne Anmeldung oder bei ungültigen Angaben (mit Meldungen je Feld). */
  updateOwnProfile(input: ProfileInput): Promise<UserProfile>;
}
