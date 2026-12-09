// Ortssuche über den öffentlichen Nominatim-Dienst von OpenStreetMap (F-52, ADR-0014).
import { PlaceSearchUnavailable, type FoundPlace, type PlaceQuery, type PlaceSearch } from './place-search';

/** Einstellungen der Nominatim-Suche; alles austauschbar für Tests ohne Netz. Feature: F-52 */
export type NominatimOptions = { fetchImpl?: typeof fetch; timeoutMs?: number; baseUrl?: string };

const defaultBaseUrl = 'https://nominatim.openstreetmap.org/search';

/**
 * Baut die Anfrage-URL: format=json, limit=1, countrycodes=de, accept-language=de, addressdetails=1 (PLZ und Stadt, BUG-09), postalcode, city, street nur wenn nicht leer.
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
  url.searchParams.set('addressdetails', '1');
  const optional: Array<[string, string]> = [
    ['postalcode', query.postalCode],
    ['city', query.city],
    ['street', query.street],
  ];
  optional.forEach(([name, value]) => {
    if (value.trim() !== '') url.searchParams.set(name, value);
  });
  return url.toString();
}

/** Wandelt einen Koordinatentext in eine Zahl im erlaubten Bereich; alles andere ist ein Dienstfehler. */
function parseCoordinate(value: unknown, limit: number): number {
  if (typeof value !== 'string' || value.trim() === '') throw new PlaceSearchUnavailable();
  const number = Number(value);
  if (!Number.isFinite(number) || Math.abs(number) > limit) throw new PlaceSearchUnavailable();
  return number;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function firstText(...values: unknown[]): string | undefined {
  const text = values.find((value) => typeof value === 'string' && value.trim() !== '');
  return typeof text === 'string' ? text.trim() : undefined;
}

/** Liest PLZ und Stadt (city, sonst town, sonst village) aus `address`; fehlende Angaben entfallen (BUG-09). */
function readAddress(value: unknown): Pick<FoundPlace, 'postalCode' | 'city'> {
  const address = asRecord(value);
  const city = firstText(address.city, address.town, address.village);
  const postalCode = firstText(address.postcode);
  return { ...(city ? { city } : {}), ...(postalCode ? { postalCode } : {}) };
}

/** Liest den ersten Treffer; leere Liste ergibt `null`, jede andere Form ist ein Dienstfehler. */
function readFirstPlace(body: unknown): FoundPlace | null {
  if (!Array.isArray(body)) throw new PlaceSearchUnavailable();
  if (body.length === 0) return null;
  const record = asRecord(body[0]);
  return { latitude: parseCoordinate(record.lat, 90), longitude: parseCoordinate(record.lon, 180), ...readAddress(record.address) };
}

async function requestPlace(fetchImpl: typeof fetch, url: string, signal: AbortSignal): Promise<FoundPlace | null> {
  const response = await fetchImpl(url, { signal, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' });
  if (!response.ok) throw new PlaceSearchUnavailable();
  return readFirstPlace(await response.json());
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
        return await Promise.race([requestPlace(fetchImpl, buildNominatimUrl(query, options.baseUrl), controller.signal), timeout]);
      } catch {
        throw new PlaceSearchUnavailable();
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
