// Fachliches Datenmodell des Buchungspilots: Halle, Zeitfenster, Anfrage, Belegung und Grenzwerte (Hallenpilot: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50).
import type { Sport } from '../events/event-model';
import type { BookingPaymentState, UnknownPaymentState } from '../payments/booking-payment-state';
import type { VenuePayment } from '../payments/payment-model';

/** ISO-Wochentag: 1 = Montag … 7 = Sonntag. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Alle Wochentage in Reihenfolge, für Formulare und Prüfungen. */
export const weekdays: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 7];

/** Kurznamen der Wochentage. */
export const weekdayLabels: Readonly<Record<Weekday, string>> = { 1: 'Mo', 2: 'Di', 3: 'Mi', 4: 'Do', 5: 'Fr', 6: 'Sa', 7: 'So' };

/** Buchbares Zeitfenster an einem Wochentag, Uhrzeiten als "HH:MM" in Berliner Zeit. */
export type OpeningSlot = { weekday: Weekday; opensAt: string; closesAt: string };

/** Eingaben beim Anlegen oder Bearbeiten einer Halle (F-43). */
export type VenueInput = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  sports: Sport[];
  /** Ausstattung: Punkte aus `venueEquipmentOptions` plus eigene Punkte (F-43 AK9). */
  equipment: string[];
  /** Höchstzahl Personen in der Halle. */
  capacity: number;
  /** Unverbindlicher Richtpreis je Stunde in Cent, 0 = kostenlos. */
  pricePerHourCents: number;
  cancellationTerms: string;
  houseRules: string;
  openingHours: OpeningSlot[];
};

/** Halle aus Sicht einer betrachtenden Person. */
export type Venue = VenueInput & {
  id: string;
  /** Konto der Betreiberin; leer bei Testhallen ohne Konto. */
  operatorId: string;
  operatorName: string;
  /** Testdaten, in der Oberfläche als solche gekennzeichnet. */
  isDemo: boolean;
  /** Ob die betrachtende Person diese Halle betreibt. */
  isViewerOperator: boolean;
};

/** Gespeicherter Zustand einer Anfrage (ADR-0012). */
/** Grund einer Stornierung durch das System: die Halle wurde gelöscht (F-77). */
export type BookingCancelReason = 'venue_deleted';

export type BookingStatus = 'requested' | 'confirmed' | 'declined' | 'cancelled';

/** Entscheidung der Betreiberin über eine Anfrage. */
export type BookingDecision = 'confirm' | 'decline';

/** Eingaben einer Hallenanfrage (F-33, F-34). Personendaten nur der verantwortlichen Person (NFR-7). */
export type BookingRequestInput = {
  venueId: string;
  /** Freiwillig seit F-33 Fassung 2: `null` = Anfrage ohne Sportart. */
  sport: Sport | null;
  startsAt: string;
  endsAt: string;
  groupSize: number;
  /**
   * Name der verantwortlichen Person. Seit F-33 Fassung 2 füllt ihn `resolveResponsiblePerson` aus dem Konto;
   * die Repositories übernehmen übergebene Werte nicht (lokal ersetzt, Supabase sendet sie nicht).
   */
  responsibleName: string;
  /** E-Mail-Adresse oder Telefonnummer der verantwortlichen Person. */
  contact: string;
  /** Häkchen „Hallenregeln und Stornobedingungen gelesen“ (F-34). */
  rulesAccepted: boolean;
};

/** Gespeicherte Anfrage bzw. Buchung. */
export type BookingRequest = Omit<BookingRequestInput, 'rulesAccepted'> & {
  id: string;
  venueName: string;
  /** Beim Absenden gezeigter Richtpreis in Cent (F-34). */
  guidePriceCents: number;
  status: BookingStatus;
  /** Grund einer Stornierung durch das System, sonst nicht gesetzt (F-77). */
  cancelReason?: BookingCancelReason;
  /** Konto der anfragenden Person. Geht nie an die Betreiberin (NFR-7). */
  requesterId: string;
  decidedAt: string | null;
  /** Von der Betreiberin beim Bestätigen festgelegter Endpreis in Cent, sonst `null` (F-71). */
  finalPriceCents: number | null;
};

/** Was die Betreiberin von einer Anfrage sieht: alles außer der Konto-Kennung (F-33 AK3, NFR-7). */
export type OperatorRequestView = Omit<BookingRequest, 'requesterId'> & { paymentState?: BookingPaymentState | UnknownPaymentState; payments?: VenuePayment[] };

/** Belegte Zeitspanne für den Kalender. `detail` nur in der Betreibersicht (F-49). */
export type OccupancyBlock = { startsAt: string; endsAt: string; status: 'requested' | 'confirmed'; detail?: string };

/** Grenzwerte der Hallen und Anfragen. Die SQL-Checks in Migration 0003 nennen dieselben Werte (ADR-0009). */
export const venueLimits = {
  nameMin: 3,
  nameMax: 80,
  addressMin: 5,
  addressMax: 200,
  capacityMin: 2,
  capacityMax: 200,
  priceCentsMax: 50_000,
  termsMin: 10,
  termsMax: 500,
  rulesMax: 500,
  groupSizeMin: 1,
  responsibleMin: 2,
  responsibleMax: 60,
  contactMin: 5,
  contactMax: 120,
  equipmentItemMin: 2,
  equipmentItemMax: 40,
  equipmentMax: 20,
} as const;

/** Feste Auswahl der Ausstattung in Anzeigereihenfolge (F-43 AK9). */
export const venueEquipmentOptions: readonly string[] = ['Fußballtore', 'Basketballkörbe', 'Volleyballnetz', 'Badmintonfelder', 'Tischtennisplatten', 'Umkleiden', 'Duschen'];

/**
 * Liefert die bearbeitbaren Angaben einer Halle, z. B. zum Füllen des Formulars.
 * Eingaben: Halle. Rückgabe: neue `VenueInput` ohne Kennung und Sichtfelder (Listen kopiert).
 * Feature: F-43
 */
export function toVenueInput(venue: Venue): VenueInput {
  return {
    name: venue.name,
    address: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    sports: [...venue.sports],
    equipment: [...venue.equipment],
    capacity: venue.capacity,
    pricePerHourCents: venue.pricePerHourCents,
    cancellationTerms: venue.cancellationTerms,
    houseRules: venue.houseRules,
    openingHours: venue.openingHours.map((slot) => ({ ...slot })),
  };
}
