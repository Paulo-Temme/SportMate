// Stellt der Oberfläche Datenzugriff, Hallen, Hallenbilder, Profile und Anmeldung bereit: Supabase, wenn konfiguriert, sonst lokal (F-01, F-32, F-43, F-61, F-03, F-63).
import type { AuthGateway } from './auth-gateway';
import { CheckoutClient } from './checkout-client';
import { emptyFilters } from '../events/event-model';
import type { EventRepository } from './event-repository';
import { createMemoryStorage, type KeyValueStorage } from './key-value-storage';
import { LocalAuthGateway } from './local-auth-gateway';
import { LocalEventRepository } from './local-event-repository';
import { LocalPaymentRepository } from './local-payment-repository';
import { LocalModerationRepository } from './local-moderation-repository';
import { LocalModerationStore } from './local-moderation-store';
import { LocalProfileRepository } from './local-profile-repository';
import { LocalSession } from './local-session';
import { LocalVenueImageRepository } from './local-venue-image-repository';
import { LocalVenueRepository } from './local-venue-repository';
import { createDemoPlaceSearch } from '@/lib/geocoding/demo-place-search';
import { createNominatimPlaceSearch } from '@/lib/geocoding/nominatim-place-search';
import { createPostalCodeFirstPlaceSearch } from '@/lib/geocoding/postal-code-first-place-search';
import { createThrottledPlaceSearch, type PlaceSearch } from '@/lib/geocoding/place-search';
import { createUnavailablePlaceSearch } from '@/lib/geocoding/unavailable-place-search';
import { SupabaseAuthGateway } from './supabase-auth-gateway';
import { getSupabaseBrowserClient, readSupabaseEnvironment, toSupabaseConfig, type SupabaseEnvironment } from './supabase-client';
import { SupabaseEventRepository } from './supabase-event-repository';
import { SupabaseModerationRepository } from './supabase-moderation-repository';
import { SupabaseProfileRepository } from './supabase-profile-repository';
import { SupabaseVenueImageRepository } from './supabase-venue-image-repository';
import { SupabaseVenueRepository } from './supabase-venue-repository';
import type { PaymentRepository } from './payment-repository';
import type { ModerationRepository } from './moderation-repository';
import type { ProfileRepository } from './profile-repository';
import type { VenueImageRepository } from './venue-image-repository';
import type { VenueRepository } from './venue-repository';

/** Woher die Daten kommen. "local" zeigt die Oberfläche als Demo-Modus an. */
export type DataMode = 'local' | 'supabase';

/** Alles, was die Oberfläche für Daten und Anmeldung braucht. */
export interface DataServices {
  events: EventRepository;
  venues: VenueRepository;
  /** Bilder der Hallen (F-61). */
  venueImages: VenueImageRepository;
  auth: AuthGateway;
  /** Öffentliche Profile und eigenes Profil (F-03). */
  profiles: ProfileRepository;
  /** Melden, Blockieren, eigene Sperre (F-63). */
  moderation: ModerationRepository;
  placeSearch: PlaceSearch;
  /** Zugang zu den Stripe-Routen des Servers (Status, Checkout, Zahlung prüfen; F-64). */
  checkout: CheckoutClient;
  /** Verbuchte Zahlungen (F-64); im Supabase-Modus `null`, dort wird nicht bezahlt. */
  payments: PaymentRepository | null;
  mode: DataMode;
}

/**
 * Speicher des lokalen Modus. Treffen liegen nur im Arbeitsspeicher, damit Neuladen den Ausgangszustand
 * wiederherstellt (F-32 AK3); Konten und Sitzung liegen in `persistent` (Browser: localStorage).
 */
export type LocalStorages = { events: KeyValueStorage; persistent: KeyValueStorage };

let browserServices: DataServices | undefined;

function findBrowserStorage(): KeyValueStorage | undefined {
  return typeof window === 'undefined' ? undefined : window.localStorage;
}

/**
 * Baut die lokalen Dienste. Repositories und Anmeldung teilen dieselbe Sitzung (aktuelle Person).
 * Eingaben: Speicher. Rückgabe: Dienste im Modus "local", Start als Gast.
 * Feature: F-32
 */
export function buildLocalServices(storages: LocalStorages): DataServices {
  const session = new LocalSession(storages.persistent);
  const venues = new LocalVenueRepository({ storage: storages.events, persistent: storages.persistent, session });
  const moderationStore = new LocalModerationStore(storages.persistent);
  const events = new LocalEventRepository({ storage: storages.events, session, findBooking: (bookingId) => venues.findBooking(bookingId), moderation: moderationStore });
  const profiles = new LocalProfileRepository({ session, storage: storages.persistent });
  const moderation = new LocalModerationRepository({
    session,
    store: moderationStore,
    findDisplayName: async (userId) => (await profiles.getProfile(userId))?.displayName ?? null,
    haveSharedEvent: (firstId, secondId) => events.hasSharedEvent(firstId, secondId),
    removeFromUpcomingEvents: (blockerId, blockedId) => events.removeFromUpcomingEvents(blockerId, blockedId),
  });
  return {
    events,
    venues,
    venueImages: new LocalVenueImageRepository({ session, findVenue: (venueId) => venues.getVenue(venueId) }),
    auth: new LocalAuthGateway({ session, storage: storages.persistent }),
    profiles,
    moderation,
    placeSearch: createDemoPlaceSearch(),
    checkout: new CheckoutClient(),
    payments: new LocalPaymentRepository({
      storage: storages.persistent,
      session,
      venues,
      now: () => new Date(),
      context: {
        getViewerId: () => session.getUser()?.id ?? null,
        findBooking: (bookingId) => venues.findBooking(bookingId),
        listLinkedEvents: async (bookingId) => (await events.listEvents({ ...emptyFilters, mine: true })).filter((event) => event.bookingId === bookingId),
        listParticipants: (eventId) => events.listParticipants(eventId),
      },
    }),
    mode: 'local',
  };
}

/**
 * Wählt die Ortssuche für den Betrieb mit Supabase: `off` ergibt die abgeschaltete Suche, sonst Nominatim mit Drossel,
 * davor die Reihenfolge „PLZ vor Ort“ (BUG-10; die Drossel gilt so für jede einzelne Anfrage).
 * Eingaben: Wert von `NEXT_PUBLIC_PLACE_SEARCH`. Rückgabe: `PlaceSearch`. Fehler: keine.
 * Feature: F-52 AK9, BUG-10
 */
export function selectPlaceSearch(setting: string | undefined): PlaceSearch {
  if (isPlaceSearchOff(setting)) return createUnavailablePlaceSearch();
  return createPostalCodeFirstPlaceSearch(createThrottledPlaceSearch(createNominatimPlaceSearch()));
}

/** `off` schaltet die Ortssuche ab, egal ob groß oder klein geschrieben und mit Rand-Leerzeichen (F-52 AK9). */
function isPlaceSearchOff(setting: string | undefined): boolean {
  return setting?.trim().toLowerCase() === 'off';
}

/**
 * Baut die Dienste passend zur Konfiguration.
 * Eingaben: Umgebungswerte, dauerhafter Speicher für den lokalen Modus (Standard: Arbeitsspeicher),
 * Einstellung `NEXT_PUBLIC_PLACE_SEARCH` (`off` schaltet die Ortssuche ab).
 * Rückgabe: Supabase-Dienste, wenn URL und Schlüssel gesetzt sind, sonst lokale Dienste.
 * Feature: F-01, F-32, F-52
 */
export function buildDataServices(
  environment: SupabaseEnvironment,
  persistent: KeyValueStorage = createMemoryStorage(),
  placeSearchSetting: string | undefined = undefined,
): DataServices {
  const config = toSupabaseConfig(environment);
  if (!config) {
    const local = buildLocalServices({ events: createMemoryStorage(), persistent });
    return isPlaceSearchOff(placeSearchSetting) ? { ...local, placeSearch: createUnavailablePlaceSearch() } : local;
  }
  const client = getSupabaseBrowserClient(config);
  return {
    events: new SupabaseEventRepository(client),
    venues: new SupabaseVenueRepository(client),
    venueImages: new SupabaseVenueImageRepository(client),
    auth: new SupabaseAuthGateway(client),
    profiles: new SupabaseProfileRepository(client),
    moderation: new SupabaseModerationRepository(client),
    placeSearch: selectPlaceSearch(placeSearchSetting),
    checkout: new CheckoutClient(),
    payments: null,
    mode: 'supabase',
  };
}

/**
 * Liefert die Dienste der App. Im Browser immer dieselbe Instanz, damit alle Seiten dieselbe Person sehen.
 * Rückgabe: Dienste aus `process.env` und localStorage; auf dem Server jedes Mal neu (ohne Browser-Speicher).
 * Feature: F-01, F-32
 */
export function createDataServices(): DataServices {
  const persistent = findBrowserStorage();
  if (!persistent) return buildDataServices(readSupabaseEnvironment(), undefined, process.env.NEXT_PUBLIC_PLACE_SEARCH);
  browserServices ??= buildDataServices(readSupabaseEnvironment(), persistent, process.env.NEXT_PUBLIC_PLACE_SEARCH);
  return browserServices;
}
