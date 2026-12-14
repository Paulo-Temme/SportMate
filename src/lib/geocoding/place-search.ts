// Schnittstelle, Meldungstexte, Prüfung und Drossel der Ortssuche (F-52).
import type { GeoPoint } from '@/lib/events/event-model';

/** Eingabe der Ortssuche, alle Felder als getippter Text (Straße darf leer sein). Feature: F-52 */
export type PlaceQuery = { postalCode: string; city: string; street: string };

/** Meldung, wenn PLZ und Ort fehlen oder die PLZ nicht 5 Ziffern hat. Feature: F-52 */
export const placeQueryErrorMessage = 'Bitte PLZ (5 Ziffern) oder Ort angeben.';

/** Fehlertext der Eingabeprüfung; einziger Wert ist `placeQueryErrorMessage`. Feature: F-52 */
export type PlaceQueryError = typeof placeQueryErrorMessage;

/** Meldung, wenn der Dienst nichts findet. Feature: F-52 */
export const placeNotFoundMessage = 'Ort nicht gefunden – prüfe PLZ und Ort.';

/** Meldung, wenn der Dienst nicht erreichbar ist oder abgeschaltet wurde. Feature: F-52 */
export const placeSearchUnavailableMessage = 'Suche gerade nicht möglich – verschiebe die Karte selbst.';

/** Quellenangabe neben dem Knopf „Suchen“ (ODbL, ADR-0014). Feature: F-52 */
export const placeSearchAttribution = 'Suche: © OpenStreetMap-Mitwirkende';

/** Gefundener Ort: Kartenpunkt, dazu PLZ und Stadt, wenn der Dienst sie kennt. Feature: F-52, BUG-09 */
export type FoundPlace = GeoPoint & { postalCode?: string; city?: string };

/** Übersetzt eine Anfrage in einen Kartenpunkt. Feature: F-52 */
export interface PlaceSearch {
  /**
   * Sucht den Ort zur Anfrage.
   * Eingaben: geprüfte Anfrage. Rückgabe: Ort (Punkt, ggf. PLZ und Stadt) oder `null`, wenn nichts gefunden wurde.
   * Fehler: wirft `PlaceSearchUnavailable` bei Netzwerkfehler, Zeitüberschreitung oder abgeschalteter Suche.
   */
  findPlace(query: PlaceQuery): Promise<FoundPlace | null>;
}

/** Fehler: Der Suchdienst ist nicht erreichbar (Netz, Zeitüberschreitung, abgeschaltet). Feature: F-52 */
export class PlaceSearchUnavailable extends Error {
  constructor(message: string = placeSearchUnavailableMessage) {
    super(message);
    this.name = 'PlaceSearchUnavailable';
  }
}

/**
 * Bildet die Adresse „PLZ Stadt“ eines Treffers. Eine gültige getippte PLZ (5 Ziffern) geht vor, sonst gilt die PLZ des
 * Dienstes (BUG-10: Nominatim liefert für Flensburg sonst „24891“); bei der Stadt geht die Angabe des Dienstes vor.
 * Eingaben: Treffer, Anfrage. Rückgabe: z. B. „24103 Kiel“, leer, wenn PLZ oder Stadt fehlt.
 * Fehler: keine.
 * Feature: BUG-09, BUG-10 AK2
 */
export function describePlaceAddress(place: FoundPlace, query: PlaceQuery): string {
  const typedPostalCode = query.postalCode.trim();
  const postalCode = /^\d{5}$/.test(typedPostalCode) ? typedPostalCode : (place.postalCode ?? typedPostalCode);
  const city = place.city ?? query.city.trim();
  return postalCode !== '' && city !== '' ? `${postalCode} ${city}` : '';
}

/**
 * Prüft die Eingabe vor der Suche.
 * Eingaben: Anfrage. Rückgabe: `placeQueryErrorMessage`, wenn PLZ und Ort leer sind oder die PLZ nicht 5 Ziffern hat, sonst `null`.
 * Fehler: keine.
 * Feature: F-52 AK4
 */
export function validatePlaceQuery(query: PlaceQuery): PlaceQueryError | null {
  const postalCode = query.postalCode.trim();
  const city = query.city.trim();
  if (postalCode === '' && city === '') return placeQueryErrorMessage;
  if (postalCode !== '' && !/^\d{5}$/.test(postalCode)) return placeQueryErrorMessage;
  return null;
}

/** Einstellungen der Drossel; Zeit und Warten sind austauschbar, damit Tests ohne echte Wartezeit laufen. Feature: F-52 */
export type ThrottleOptions = {
  /** Mindestabstand zwischen zwei Anfragen an `inner` in ms, Standard 1000. */
  minIntervalMs?: number;
  /** Uhr in ms, Standard `Date.now`. */
  now?: () => number;
  /** Wartefunktion, Standard `setTimeout`. */
  wait?: (ms: number) => Promise<void>;
};

/** Entfernt Rand-Leerzeichen aus allen Feldern; gleiche Anfragen sehen danach gleich aus. */
function trimQuery(query: PlaceQuery): PlaceQuery {
  return { postalCode: query.postalCode.trim(), city: query.city.trim(), street: query.street.trim() };
}

/**
 * Umhüllt eine Suche mit Drossel (höchstens 1 Anfrage pro Sekunde) und Zwischenspeicher für gleiche Anfragen
 * (gleiche PLZ, Ort, Straße nach Entfernen der Rand-Leerzeichen). Auch „nicht gefunden“ (`null`) wird gespeichert,
 * Fehler nicht. Anfragen laufen nacheinander, jede beginnt frühestens `minIntervalMs` nach dem Beginn der vorigen.
 * Eingaben: innere Suche, Optionen. Rückgabe: gedrosselte Suche.
 * Fehler: gibt Fehler der inneren Suche weiter.
 * Feature: F-52 AK7
 */
export function createThrottledPlaceSearch(inner: PlaceSearch, options: ThrottleOptions = {}): PlaceSearch {
  const minIntervalMs = options.minIntervalMs ?? 1000;
  const now = options.now ?? Date.now;
  const wait = options.wait ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const cache = new Map<string, Promise<FoundPlace | null>>();
  let lastStart: number | null = null;
  let queue: Promise<unknown> = Promise.resolve();

  const run = async (query: PlaceQuery): Promise<FoundPlace | null> => {
    if (lastStart !== null) {
      const remaining = minIntervalMs - (now() - lastStart);
      if (remaining > 0) await wait(remaining);
    }
    lastStart = now();
    return inner.findPlace(query);
  };

  return {
    findPlace(query) {
      const trimmed = trimQuery(query);
      const key = JSON.stringify(trimmed);
      const cached = cache.get(key);
      if (cached) return cached;
      const result = queue.then(() => run(trimmed));
      queue = result.catch(() => undefined);
      cache.set(key, result);
      result.catch(() => cache.delete(key));
      return result;
    },
  };
}
