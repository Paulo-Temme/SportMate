'use client';
// Felder PLZ, Ort, Straße (optional) und Knopf „Suchen“ über der Karte in Schritt 2 (F-52).
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { GeoPoint } from '@/lib/events/event-model';
import {
  describePlaceAddress,
  placeNotFoundMessage,
  placeSearchAttribution,
  placeSearchUnavailableMessage,
  validatePlaceQuery,
  type FoundPlace,
  type PlaceQuery,
  type PlaceSearch,
} from '@/lib/geocoding/place-search';
import { FormField } from './form-field';
import styles from './place-search-fields.module.css';
import wizardStyles from './create-wizard.module.css';

/** Eingaben von `PlaceSearchFields`. Feature: F-52 */
export type PlaceSearchFieldsProps = {
  placeSearch: PlaceSearch;
  /** Wird mit dem gefundenen Punkt aufgerufen, damit die Karte dorthin springt. */
  onPlaceFound: (point: GeoPoint) => void;
  /** Wird nach einem Treffer mit „PLZ Stadt“ aufgerufen, leer, wenn PLZ oder Stadt fehlt (BUG-09). */
  onAddressFound?: (address: string) => void;
};

const emptyQuery: PlaceQuery = { postalCode: '', city: '', street: '' };

/** Ergebnis einer Suche: gefundener Punkt oder Meldung für die Person. */
type SearchOutcome = { place: FoundPlace } | { message: string };

async function searchPlace(placeSearch: PlaceSearch, query: PlaceQuery): Promise<SearchOutcome> {
  try {
    const place = await placeSearch.findPlace(query);
    return place ? { place } : { message: placeNotFoundMessage };
  } catch {
    return { message: placeSearchUnavailableMessage };
  }
}

/**
 * Suchfelder für den Treffpunkt: Suche nur auf Knopfdruck oder Enter, nie beim Tippen. Die Straße wird nicht gespeichert;
 * PLZ und Stadt des Treffers gehen an `onAddressFound` (BUG-09).
 * Das Formular stoppt das Absende-Ereignis, damit es einen umgebenden Assistenten nicht absendet (React reicht Ereignisse
 * auch durch Portale nach oben).
 * Läuft die Suche noch, wenn die Felder verschwinden, wird das Ergebnis verworfen.
 * Eingaben: siehe `PlaceSearchFieldsProps`. Rückgabe: Formular mit Meldung (`role="alert"`) und Quellenangabe.
 * Fehler: keine; Fehler der Suche erscheinen als Meldung.
 * Feature: F-52
 */
export function PlaceSearchFields({ placeSearch, onPlaceFound, onAddressFound }: PlaceSearchFieldsProps) {
  const [query, setQuery] = useState<PlaceQuery>(emptyQuery);
  const [message, setMessage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const running = useRef(false);
  const mounted = useRef(false);
  // Ein Ergebnis, das nach dem Verlassen von Schritt 2 ankommt, wird verworfen (REV-01).
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const edit = (patch: Partial<PlaceQuery>) => setQuery((current) => ({ ...current, ...patch }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (running.current) return;
    const problem = validatePlaceQuery(query);
    setMessage(problem);
    if (problem) return;
    running.current = true;
    setSearching(true);
    const outcome = await searchPlace(placeSearch, query);
    running.current = false;
    if (!mounted.current) return;
    setSearching(false);
    if ('message' in outcome) {
      setMessage(outcome.message);
      return;
    }
    const { latitude, longitude } = outcome.place;
    onPlaceFound({ latitude, longitude });
    onAddressFound?.(describePlaceAddress(outcome.place, query));
  };

  return (
    <form className={styles.search} role="search" aria-label="Ort suchen" noValidate onSubmit={submit}>
      <div className={styles.cityRow}>
        <FormField label="PLZ">
          {(field) => (
            <input {...field} className={wizardStyles.input} inputMode="numeric" maxLength={5} autoComplete="postal-code" value={query.postalCode} onChange={(event) => edit({ postalCode: event.target.value })} />
          )}
        </FormField>
        <FormField label="Ort">
          {(field) => <input {...field} className={wizardStyles.input} autoComplete="address-level2" maxLength={100} value={query.city} onChange={(event) => edit({ city: event.target.value })} />}
        </FormField>
      </div>
      <FormField label="Straße (optional)">
        {(field) => <input {...field} className={wizardStyles.input} autoComplete="street-address" maxLength={100} value={query.street} onChange={(event) => edit({ street: event.target.value })} />}
      </FormField>
      {message && (
        <p className={styles.message} role="alert">
          {message}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={styles.button} aria-disabled={searching}>
          {searching ? 'Sucht …' : 'Suchen'}
        </button>
        <p className={styles.source}>{placeSearchAttribution}</p>
      </div>
    </form>
  );
}
