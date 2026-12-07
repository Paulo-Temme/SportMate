// Schnittstelle des Datenzugriffs auf Hallen und Hallenanfragen. Oberfläche kennt nur diese Schnittstelle (F-33 bis F-38).
import type { BookingRequest, BookingRequestInput, Venue, VenueInput } from '../venues/venue-model';

/**
 * Speicher für Hallen, Betreiberrolle und Anfragen. Umsetzungen: Demo-Modus (`LocalVenueRepository`) und Supabase.
 * Fehler: Fachregelverstöße werfen `VenueError` mit deutscher Meldung; technische Fehler werfen `Error`.
 * Feature: F-36
 */
export interface VenueRepository {
  /** Alle Hallen, nach Namen sortiert. Auch für Gäste. */
  listVenues(): Promise<Venue[]>;

  /** Eine Halle oder `null`, wenn es sie nicht gibt. */
  getVenue(venueId: string): Promise<Venue | null>;

  /** Hallen der angemeldeten Person; Gäste: leere Liste. */
  listOwnVenues(): Promise<Venue[]>;

  /** Ob die angemeldete Person die Rolle „Betreiber“ gewählt hat. Gäste: `false`. */
  isOperator(): Promise<boolean>;

  /** Schaltet die Rolle „Betreiber“ der angemeldeten Person. Fehler: Gast. */
  setOperator(enabled: boolean): Promise<void>;

  /** Legt eine Halle an (ohne `venueId`) oder ändert eine eigene. Fehler: Gast, keine Rolle, fremde/unbekannte Halle, ungültige Angaben. */
  saveVenue(input: VenueInput, venueId?: string): Promise<Venue>;

  /** Sendet eine Anfrage; sie ist danach „Angefragt“, keine Buchung (F-33). Fehler: Gast, unbekannte Halle, ungültige Anfrage, Häkchen fehlt. */
  requestBooking(input: BookingRequestInput): Promise<BookingRequest>;

  /** Eigene Anfragen, aufsteigend nach Beginn; Gäste: leere Liste (F-33). */
  listMyRequests(): Promise<BookingRequest[]>;
}
