'use client';
// Felder PLZ, Ort, Straße (optional) und Knopf „Suchen“ über der Karte in Schritt 2 (F-52).
import { useRef, useState, type FormEvent } from 'react';
import type { GeoPoint } from '@/lib/events/event-model';
import {
  placeNotFoundMessage,
  placeSearchAttribution,
  placeSearchUnavailableMessage,
  validatePlaceQuery,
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
};

const emptyQuery: PlaceQuery = { postalCode: '', city: '', street: '' };

/** Sucht und übersetzt das Ergebnis in eine Meldung (`null` = alles gut, Punkt wurde gemeldet). */
async function searchAndReport(placeSearch: PlaceSearch, query: PlaceQuery, onPlaceFound: (point: GeoPoint) => void): Promise<string | null> {
  try {
    const point = await placeSearch.findPlace(query);
    if (!point) return placeNotFoundMessage;
    onPlaceFound(point);
    return null;
  } catch {
    return placeSearchUnavailableMessage;
  }
}

/**
 * Suchfelder für den Treffpunkt: Suche nur auf Knopfdruck oder Enter, nie beim Tippen. Die Straße wird nicht gespeichert.
 * Das Formular stoppt das Absende-Ereignis, damit es einen umgebenden Assistenten nicht absendet (React reicht Ereignisse
 * auch durch Portale nach oben).
 * Eingaben: siehe `PlaceSearchFieldsProps`. Rückgabe: Formular mit Meldung (`role="alert"`) und Quellenangabe.
 * Fehler: keine; Fehler der Suche erscheinen als Meldung.
 * Feature: F-52
 */
export function PlaceSearchFields({ placeSearch, onPlaceFound }: PlaceSearchFieldsProps) {
  const [query, setQuery] = useState<PlaceQuery>(emptyQuery);
  const [message, setMessage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const running = useRef(false);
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
    setMessage(await searchAndReport(placeSearch, query, onPlaceFound));
    running.current = false;
    setSearching(false);
  };

  return (
    <form className={styles.search} noValidate onSubmit={submit}>
      <div className={styles.cityRow}>
        <FormField label="PLZ">
          {(field) => (
            <input {...field} className={wizardStyles.input} inputMode="numeric" autoComplete="postal-code" value={query.postalCode} onChange={(event) => edit({ postalCode: event.target.value })} />
          )}
        </FormField>
        <FormField label="Ort">
          {(field) => <input {...field} className={wizardStyles.input} autoComplete="address-level2" value={query.city} onChange={(event) => edit({ city: event.target.value })} />}
        </FormField>
      </div>
      <FormField label="Straße (optional)">
        {(field) => <input {...field} className={wizardStyles.input} autoComplete="street-address" value={query.street} onChange={(event) => edit({ street: event.target.value })} />}
      </FormField>
      {message && (
        <p className={styles.message} role="alert">
          {message}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={styles.button} disabled={searching}>
          {searching ? 'Sucht …' : 'Suchen'}
        </button>
        <p className={styles.source}>{placeSearchAttribution}</p>
      </div>
    </form>
  );
}
