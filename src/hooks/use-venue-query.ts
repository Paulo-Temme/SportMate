'use client';
// Lädt Daten des Buchungspilots über das VenueRepository und lädt nach jeder Datenänderung neu (Hallenpilot: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50).
import { useEffect, useRef, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import type { VenueRepository } from '@/lib/data/venue-repository';

/** Ladezustand einer Abfrage. */
export type VenueQueryState<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; value: T };

/**
 * Führt eine Abfrage aus, sobald sich `key`, die angemeldete Person oder der Datenstand ändert.
 * Eingaben: Ladefunktion, Schlüssel der Abfrage (z. B. Kennung der Halle). Rückgabe: Ladezustand.
 * Feature: F-43
 */
export function useVenueQuery<T>(load: (venues: VenueRepository) => Promise<T>, key: string): VenueQueryState<T> {
  const { venues, dataVersion, user } = useAppServices();
  const loadRef = useRef(load);
  const [state, setState] = useState<{ key: string; value: VenueQueryState<T> }>({ key, value: { status: 'loading' } });
  const userId = user?.id ?? '';

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let active = true;
    loadRef
      .current(venues)
      .then((value) => active && setState({ key, value: { status: 'ready', value } }))
      .catch(() => active && setState({ key, value: { status: 'error' } }));
    return () => {
      active = false;
    };
  }, [venues, key, dataVersion, userId]);

  return state.key === key ? state.value : { status: 'loading' };
}
