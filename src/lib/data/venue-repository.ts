// Schnittstelle des Datenzugriffs auf Hallen und Hallenanfragen. Oberfläche kennt nur diese Schnittstelle (Hallenpilot: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50).
import type { BookingDecision, BookingRequest, BookingRequestInput, OccupancyBlock, OperatorRequestView, Venue, VenueInput } from '../venues/venue-model';

/**
 * Speicher für Hallen, Betreiberrolle und Anfragen. Umsetzungen: Demo-Modus (`LocalVenueRepository`) und Supabase.
 * Fehler: Fachregelverstöße werfen `VenueError` mit deutscher Meldung; technische Fehler werfen `Error`.
 * Feature: F-43
 */
export interface VenueRepository {
  /** Alle Hallen, nach Namen sortiert. Auch für Gäste. */
  listVenues(): Promise<Venue[]>;

  /** Eine Halle oder `null`, wenn es sie nicht gibt. */
  getVenue(venueId: string): Promise<Venue | null>;

  /** Hallen der angemeldeten Person; Gäste: leere Liste. */
  listOwnVenues(): Promise<Venue[]>;

  /** Ob die angemeldete Person die Rolle „Betreiber“ hat (vergibt das Projektteam, F-42 AK4). Gäste: `false`. */
  isOperator(): Promise<boolean>;

  /**
   * Nur im Demo-Modus: gekennzeichneter Umschalter „Demo: als Betreiber ansehen“. Im Supabase-Modus fehlt die Methode;
   * dort vergibt nur das Projektteam die Rolle in der Datenbank (F-42 AK4). Fehler: Gast.
   */
  setDemoOperatorRole?(enabled: boolean): Promise<void>;

  /** Legt eine Halle an (ohne `venueId`) oder ändert eine eigene. Fehler: Gast, keine Rolle, fremde/unbekannte Halle, ungültige Angaben. */
  saveVenue(input: VenueInput, venueId?: string): Promise<Venue>;

  /** Nur im Demo-Modus: löscht eine eigene Halle (F-77). Im Supabase-Modus fehlt die Methode. */
  deleteVenue?(venueId: string): Promise<void>;

  /** Sendet eine Anfrage; sie ist danach „Angefragt“, keine Buchung (F-33). Fehler: Gast, unbekannte Halle, ungültige Anfrage, Häkchen fehlt. */
  requestBooking(input: BookingRequestInput): Promise<BookingRequest>;

  /** Eigene Anfragen, aufsteigend nach Beginn; Gäste: leere Liste (F-33). */
  listMyRequests(): Promise<BookingRequest[]>;

  /** Anfragen zu eigenen Hallen, ohne Konto-Kennung der anfragenden Person (F-35, NFR-7). Gäste/ohne Hallen: leer. */
  listOperatorRequests(): Promise<OperatorRequestView[]>;

  /**
   * Bestätigt oder lehnt eine Anfrage zu einer eigenen Halle ab. Beim Bestätigen legt der optionale Endpreis (Cent) den zu
   * zahlenden Betrag fest (F-71); beim Ablehnen und im Supabase-Modus wird er nicht gespeichert.
   * Fehler: Gast, fremde Halle, bereits entschieden, begonnen, Konflikt (F-35), ungültiger Endpreis (F-71).
   */
  decideRequest(requestId: string, decision: BookingDecision, finalPriceCents?: number): Promise<OperatorRequestView>;

  /** Storniert eine eigene Anfrage oder Buchung vor Beginn. Fehler: Gast, fremde Anfrage, abgeschlossen, begonnen (F-40). */
  cancelRequest(requestId: string): Promise<BookingRequest>;

  /**
   * Belegung einer Halle im Zeitraum [von, bis). Betreiberin der Halle: angefragt und bestätigt mit Kurzangabe;
   * alle anderen (auch Gäste): nur bestätigte Zeitspannen ohne Personendaten (F-49, NFR-7).
   */
  listOccupancy(venueId: string, fromIso: string, toIso: string): Promise<OccupancyBlock[]>;
}
