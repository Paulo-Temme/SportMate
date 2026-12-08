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

/** Übersetzt eine Anfrage in einen Kartenpunkt. Feature: F-52 */
export interface PlaceSearch {
  /**
   * Sucht den Ort zur Anfrage.
   * Eingaben: geprüfte Anfrage. Rückgabe: Punkt oder `null`, wenn nichts gefunden wurde.
   * Fehler: wirft `PlaceSearchUnavailable` bei Netzwerkfehler, Zeitüberschreitung oder abgeschalteter Suche.
   */
  findPlace(query: PlaceQuery): Promise<GeoPoint | null>;
}

/** Fehler: Der Suchdienst ist nicht erreichbar (Netz, Zeitüberschreitung, abgeschaltet). Feature: F-52 */
export class PlaceSearchUnavailable extends Error {
  constructor(message: string = placeSearchUnavailableMessage) {
    super(message);
    this.name = 'PlaceSearchUnavailable';
  }
}

/**
 * Prüft die Eingabe vor der Suche.
 * Eingaben: Anfrage. Rückgabe: `placeQueryErrorMessage`, wenn PLZ und Ort leer sind oder die PLZ nicht 5 Ziffern hat, sonst `null`.
 * Fehler: keine.
 * Feature: F-52 AK4
 */
export function validatePlaceQuery(_query: PlaceQuery): PlaceQueryError | null {
  return notImplemented();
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

/**
 * Umhüllt eine Suche mit Drossel (höchstens 1 Anfrage pro Sekunde) und Zwischenspeicher für gleiche Anfragen
 * (gleiche PLZ, Ort, Straße nach Entfernen der Rand-Leerzeichen).
 * Eingaben: innere Suche, Optionen. Rückgabe: gedrosselte Suche.
 * Fehler: gibt Fehler der inneren Suche weiter.
 * Feature: F-52 AK7
 */
export function createThrottledPlaceSearch(_inner: PlaceSearch, _options?: ThrottleOptions): PlaceSearch {
  return { findPlace: () => notImplemented() };
}

function notImplemented(): never {
  throw new Error('noch nicht umgesetzt');
}
