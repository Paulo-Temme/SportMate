'use client';
// Lädt die eigene Liste blockierter Personen und lädt nach jeder Datenänderung neu (F-63).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import type { BlockedPerson } from '@/lib/moderation/moderation-model';

/** Ladezustand der Liste. Feature: F-63 */
export type BlockedUsersState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; people: BlockedPerson[] };

/**
 * Lädt die blockierten Personen der angemeldeten Person.
 * Rückgabe: Ladezustand; Gäste bekommen eine leere Liste.
 * Feature: F-63 AK3
 */
export function useBlockedUsers(): BlockedUsersState {
  const { moderation, dataVersion, user } = useAppServices();
  const key = `${user?.id ?? ''}|${dataVersion}`;
  const [state, setState] = useState<{ key: string; value: BlockedUsersState }>({ key: '', value: { status: 'loading' } });

  useEffect(() => {
    let active = true;
    moderation
      .listBlockedUsers()
      .then((people) => active && setState({ key, value: { status: 'ready', people } }))
      .catch(() => active && setState({ key, value: { status: 'error' } }));
    return () => {
      active = false;
    };
  }, [moderation, key]);

  return state.key === key ? state.value : { status: 'loading' };
}
