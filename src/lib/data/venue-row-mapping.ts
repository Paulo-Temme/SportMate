// Übersetzt zwischen Tabellenzeilen der Hallen (snake_case) und dem Modell des Buchungspilots. Reine Funktionen (F-43).
import type { Sport } from '../events/event-model';
import type { Venue, VenueInput, Weekday } from '../venues/venue-model';

/** Zeile aus `venue_opening_hours`; Postgres liefert Uhrzeiten als "HH:MM:SS". */
export type OpeningHourRow = { weekday: Weekday; opens_at: string; closes_at: string };

/** Zeile aus `venues` mit eingebetteten Zeitfenstern und dem Anzeigenamen der Betreiberin. */
export type VenueRow = {
  id: string;
  operator_id: string | null;
  operator_name: string | null;
  is_demo: boolean;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  sports: Sport[];
  /** Rückfall `[]`, falls die Spalte in der Antwort fehlt. Migration 0004 muss vor dem Code laufen: ohne die Spalte schlägt die Abfrage fehl. */
  equipment?: string[];
  capacity: number;
  price_per_hour_cents: number;
  cancellation_terms: string;
  house_rules: string;
  operator: { display_name: string } | null;
  venue_opening_hours: OpeningHourRow[];
};

/** Spaltenauswahl für `VenueRow`. */
export const venueRowColumns =
  'id, operator_id, operator_name, is_demo, name, address, latitude, longitude, sports, equipment, capacity, price_per_hour_cents, ' +
  'cancellation_terms, house_rules, operator:profiles!venues_operator_id_fkey(display_name), venue_opening_hours(weekday, opens_at, closes_at)';

function toClock(time: string): string {
  return time.slice(0, 5);
}

/**
 * Bildet eine Zeile auf eine Halle ab. Zeitfenster nach Wochentag und Beginn sortiert.
 * Eingaben: Zeile, Kennung der betrachtenden Person oder `null`. Rückgabe: neue `Venue`.
 * Feature: F-43
 */
export function mapVenueRow(row: VenueRow, viewerId: string | null): Venue {
  const openingHours = row.venue_opening_hours
    .map((slot) => ({ weekday: slot.weekday, opensAt: toClock(slot.opens_at), closesAt: toClock(slot.closes_at) }))
    .sort((first, second) => first.weekday - second.weekday || first.opensAt.localeCompare(second.opensAt));
  return {
    id: row.id,
    operatorId: row.operator_id ?? '',
    operatorName: row.operator?.display_name ?? row.operator_name ?? 'Unbekannt',
    isDemo: row.is_demo,
    isViewerOperator: viewerId !== null && row.operator_id === viewerId,
    name: row.name,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    sports: row.sports,
    equipment: row.equipment ?? [],
    capacity: row.capacity,
    pricePerHourCents: row.price_per_hour_cents,
    cancellationTerms: row.cancellation_terms,
    houseRules: row.house_rules,
    openingHours,
  };
}

/** Parameter der Datenbankfunktion `save_venue`. */
export type SaveVenueParams = {
  p_venue_id: string | null;
  p_name: string;
  p_address: string;
  p_latitude: number;
  p_longitude: number;
  p_sports: Sport[];
  p_equipment: string[];
  p_capacity: number;
  p_price_per_hour_cents: number;
  p_cancellation_terms: string;
  p_house_rules: string;
  p_opening_hours: Array<{ weekday: Weekday; opens_at: string; closes_at: string }>;
};

/**
 * Baut die Parameter für `save_venue`.
 * Eingaben: Hallenangaben, Kennung der Halle oder `null` für eine neue. Rückgabe: Objekt mit `p_`-Schlüsseln.
 * Feature: F-43
 */
export function toSaveVenueParams(input: VenueInput, venueId: string | null): SaveVenueParams {
  return {
    p_venue_id: venueId,
    p_name: input.name,
    p_address: input.address,
    p_latitude: input.latitude,
    p_longitude: input.longitude,
    p_sports: input.sports,
    p_equipment: input.equipment.map((item) => item.trim()),
    p_capacity: input.capacity,
    p_price_per_hour_cents: input.pricePerHourCents,
    p_cancellation_terms: input.cancellationTerms,
    p_house_rules: input.houseRules,
    p_opening_hours: input.openingHours.map((slot) => ({ weekday: slot.weekday, opens_at: slot.opensAt, closes_at: slot.closesAt })),
  };
}
