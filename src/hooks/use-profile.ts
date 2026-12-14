'use client';
// Lädt ein öffentliches Profil über das ProfileRepository und lädt nach jeder Datenänderung neu (F-03).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import type { UserProfile } from '@/lib/profile/profile-model';

/** Ladezustand eines Profils. Feature: F-03 */
export type ProfileState = { status: 'loading' } | { status: 'error' } | { status: 'missing' } | { status: 'ready'; profile: UserProfile };

/**
 * Lädt das Profil zur Kennung, sobald sich Kennung, Datenstand oder angemeldete Person ändern.
 * Eingaben: Kennung oder `null` (dann bleibt der Zustand „lädt“). Rückgabe: Ladezustand.
 * Feature: F-03
 */
export function useProfile(userId: string | null): ProfileState {
  const { profiles, dataVersion, user } = useAppServices();
  const [state, setState] = useState<{ key: string; value: ProfileState }>({ key: '', value: { status: 'loading' } });
  const key = `${userId ?? ''}|${dataVersion}|${user?.id ?? ''}`;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    profiles
      .getProfile(userId)
      .then((profile) => active && setState({ key, value: profile ? { status: 'ready', profile } : { status: 'missing' } }))
      .catch(() => active && setState({ key, value: { status: 'error' } }));
    return () => {
      active = false;
    };
  }, [profiles, userId, key]);

  return state.key === key ? state.value : { status: 'loading' };
}
