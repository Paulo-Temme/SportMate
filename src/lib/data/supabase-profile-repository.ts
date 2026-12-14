// Profile über Supabase: lesen aus `profiles` (öffentlich), ändern nur die eigene Zeile (RLS, Spaltenrechte; F-03, Migration 0009).
import type { SupabaseClient } from '@supabase/supabase-js';
import { ProfileError, profileAccessMessages } from '../profile/profile-error';
import { requireValidProfileInput } from '../profile/profile-input-check';
import type { ProfileInput, UserProfile } from '../profile/profile-model';
import type { ProfileRepository } from './profile-repository';
import { mapProfileRow, profileColumns, toProfileUpdate, type ProfileRow } from './profile-row-mapping';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const loadFailedMessage = 'Das Profil konnte nicht geladen werden. Bitte später erneut versuchen.';
const saveFailedMessage = 'Das Profil konnte nicht gespeichert werden. Bitte später erneut versuchen.';

/**
 * Supabase-Umsetzung von `ProfileRepository`. Die Datenbank (RLS, Spaltenrechte, Check-Constraints) ist die Sicherheitsgrenze;
 * die Prüfung hier ist Bedienhilfe.
 * Eingaben: Supabase-Client. Fehler: Fachfehler als `ProfileError`, Netzfehler als `Error`.
 * Feature: F-03
 */
export class SupabaseProfileRepository implements ProfileRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async getProfile(userId: string): Promise<UserProfile | null> {
    if (!uuidPattern.test(userId)) return null;
    const { data, error } = await this.client.from('profiles').select(profileColumns).eq('id', userId).maybeSingle();
    if (error) throw new Error(loadFailedMessage);
    return data ? mapProfileRow(data as ProfileRow) : null;
  }

  async updateOwnProfile(input: ProfileInput): Promise<UserProfile> {
    const { data: sessionData } = await this.client.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) throw new ProfileError(profileAccessMessages.authRequired);
    const normalized = requireValidProfileInput(input);
    const { data, error } = await this.client.from('profiles').update(toProfileUpdate(normalized)).eq('id', userId).select(profileColumns).single();
    if (error) {
      if (error.code === '23514') throw new ProfileError(profileAccessMessages.invalidInput);
      throw new Error(saveFailedMessage);
    }
    return mapProfileRow(data as ProfileRow);
  }
}
