// Ortssuche über den öffentlichen Nominatim-Dienst von OpenStreetMap (F-52, ADR-0014).
import type { GeoPoint } from '@/lib/events/event-model';
import { PlaceSearchUnavailable, type PlaceQuery, type PlaceSearch } from './place-search';

/** Einstellungen der Nominatim-Suche; alles austauschbar für Tests ohne Netz. Feature: F-52 */
export type NominatimOptions = { fetchImpl?: typeof fetch; timeoutMs?: number; baseUrl?: string };

const defaultBaseUrl = 'https://nominatim.openstreetmap.org/search';

/**
 * Baut die Anfrage-URL: format=json, limit=1, countrycodes=de, accept-language=de, postalcode, city, street nur wenn angegeben.
 * Eingaben: Anfrage, optional Basis-URL (Standard `https://nominatim.openstreetmap.org/search`). Rückgabe: URL-Text.
 * Fehler: keine.
 * Feature: F-52 AK3
 */
export function buildNominatimUrl(query: PlaceQuery, baseUrl: string = defaultBaseUrl): string {
  const url = new URL(baseUrl);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'de');
  url.searchParams.set('accept-language', 'de');
  url.searchParams.set('postalcode', query.postalCode);
  url.searchParams.set('city', query.city);
  if (query.street.trim() !== '') url.searchParams.set('street', query.street);
  return url.toString();
}

/** Liest den ersten Treffer; leere Liste ergibt `null`, jede andere Form ist ein Dienstfehler. */
function readFirstPoint(body: unknown): GeoPoint | null {
  if (!Array.isArray(body)) throw new PlaceSearchUnavailable();
  if (body.length === 0) return null;
  const first: unknown = body[0];
  const record = typeof first === 'object' && first !== null ? (first as Record<string, unknown>) : {};
  const latitude = Number(record.lat);
  const longitude = Number(record.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || record.lat === '' || record.lon === '') throw new PlaceSearchUnavailable();
  return { latitude, longitude };
}

async function requestPoint(fetchImpl: typeof fetch, url: string, signal: AbortSignal): Promise<GeoPoint | null> {
  const response = await fetchImpl(url, { signal });
  if (!response.ok) throw new PlaceSearchUnavailable();
  return readFirstPoint(await response.json());
}

/**
 * Erzeugt die Suche über Nominatim (Zeitüberschreitung Standard 8000 ms).
 * Eingaben: Optionen. Rückgabe: `PlaceSearch`; `findPlace` wirft `PlaceSearchUnavailable` bei Netzwerkfehler,
 * Zeitüberschreitung oder Fehlerstatus und gibt `null` bei leerem Ergebnis.
 * Feature: F-52 AK1, AK5, AK6
 */
export function createNominatimPlaceSearch(options: NominatimOptions = {}): PlaceSearch {
  const timeoutMs = options.timeoutMs ?? 8000;
  return {
    async findPlace(query) {
      const fetchImpl = options.fetchImpl ?? ((input, init) => fetch(input, init));
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;
      // Der Wettlauf mit dem Zeitgeber greift auch, wenn fetch das Abbruchsignal ignoriert.
      const timeout = new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new PlaceSearchUnavailable());
        }, timeoutMs);
      });
      try {
        return await Promise.race([requestPoint(fetchImpl, buildNominatimUrl(query, options.baseUrl), controller.signal), timeout]);
      } catch {
        throw new PlaceSearchUnavailable();
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
