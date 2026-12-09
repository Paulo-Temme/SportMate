'use client';
// Lädt Daten des Buchungspilots über das VenueRepository bzw. VenueImageRepository und lädt nach jeder Datenänderung neu (Hallenpilot: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50, F-61).
import { useEffect, useRef, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import type { VenueImageRepository } from '@/lib/data/venue-image-repository';
import type { VenueRepository } from '@/lib/data/venue-repository';

/** Ladezustand einer Abfrage. */
export type VenueQueryState<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; value: T };

// Gemeinsamer Ablauf: lädt, sobald sich Speicher, Schlüssel, Datenstand oder angemeldete Person ändern.
function useRepositoryQuery<R, T>(repository: R, load: (repository: R) => Promise<T>, key: string): VenueQueryState<T> {
  const { dataVersion, user } = useAppServices();
  const loadRef = useRef(load);
  const [state, setState] = useState<{ key: string; value: VenueQueryState<T> }>({ key, value: { status: 'loading' } });
  const userId = user?.id ?? '';

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let active = true;
    loadRef
      .current(repository)
      .then((value) => active && setState({ key, value: { status: 'ready', value } }))
      .catch(() => active && setState({ key, value: { status: 'error' } }));
    return () => {
      active = false;
    };
  }, [repository, key, dataVersion, userId]);

  return state.key === key ? state.value : { status: 'loading' };
}

/**
 * Führt eine Abfrage aus, sobald sich `key`, die angemeldete Person oder der Datenstand ändert.
 * Eingaben: Ladefunktion, Schlüssel der Abfrage (z. B. Kennung der Halle). Rückgabe: Ladezustand.
 * Feature: F-43
 */
export function useVenueQuery<T>(load: (venues: VenueRepository) => Promise<T>, key: string): VenueQueryState<T> {
  return useRepositoryQuery(useAppServices().venues, load, key);
}

/**
 * Wie `useVenueQuery`, aber über die Hallenbilder.
 * Eingaben: Ladefunktion, Schlüssel. Rückgabe: Ladezustand.
 * Feature: F-61
 */
export function useVenueImageQuery<T>(load: (images: VenueImageRepository) => Promise<T>, key: string): VenueQueryState<T> {
  return useRepositoryQuery(useAppServices().venueImages, load, key);
}
