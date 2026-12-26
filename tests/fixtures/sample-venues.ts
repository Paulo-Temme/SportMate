// Gültige Beispielwerte für Hallen und Hallenanfragen in Unit- und Integrationstests (Hallenpilot: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50). Alles Testdaten.
import type { BookingRequest, BookingRequestInput, Venue, VenueInput } from '../../src/lib/venues/venue-model';

/** Gültige Eingabe einer neuen Halle (Szenario F-43). */
export const validVenueInput: VenueInput = {
  name: 'Testhalle Sam (Testdaten)',
  address: 'Gutenbergstraße 1, 24941 Flensburg',
  latitude: 54.7801,
  longitude: 9.4402,
  sports: ['Volleyball', 'Badminton'],
  equipment: [],
  capacity: 24,
  pricePerHourCents: 3000,
  cancellationTerms: 'Kostenlos stornierbar bis 48 Stunden vorher.',
  houseRules: 'Hallenschuhe mit heller Sohle.',
  openingHours: [{ weekday: 1, opensAt: '17:00', closesAt: '22:00' }],
};

/** Testhalle wie „Halle Demo (Testdaten)“: täglich 08:00–22:00, 30 Personen, 25 € pro Stunde. */
export const testVenue: Venue = {
  id: 'halle-test',
  operatorId: 'nora',
  operatorName: 'Nora',
  isDemo: true,
  isViewerOperator: false,
  name: 'Halle Demo (Testdaten)',
  address: 'Teststraße 1, 24937 Flensburg (Testdaten)',
  latitude: 54.788,
  longitude: 9.428,
  sports: ['Fußball', 'Volleyball', 'Badminton', 'Basketball'],
  equipment: [],
  capacity: 30,
  pricePerHourCents: 2500,
  cancellationTerms: 'Kostenlos stornierbar bis 48 Stunden vor Beginn. (Testdaten)',
  houseRules: 'Nur Hallenschuhe mit heller Sohle. (Testdaten)',
  openingHours: ([1, 2, 3, 4, 5, 6, 7] as const).map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
};

/** Gültige Anfrage für die Testhalle am Donnerstag, 10.12.2026, 18:00–20:00 Uhr Berliner Zeit (F-33 AK1). */
export const validBookingInput: BookingRequestInput = {
  venueId: 'halle-test',
  sport: 'Volleyball',
  startsAt: '2026-12-10T17:00:00.000Z',
  endsAt: '2026-12-10T19:00:00.000Z',
  groupSize: 10,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  rulesAccepted: true,
};

/** Gespeicherte Anfrage mit frei wählbaren Abweichungen; Standard: Lea, Testhalle, 08.12.2026 18:00–20:00, angefragt. */
export function buildBooking(overrides: Partial<BookingRequest> = {}): BookingRequest {
  return {
    id: 'anfrage-1',
    venueId: 'halle-test',
    venueName: 'Halle Demo (Testdaten)',
    sport: 'Volleyball',
    startsAt: '2026-12-08T17:00:00.000Z',
    endsAt: '2026-12-08T19:00:00.000Z',
    groupSize: 10,
    responsibleName: 'Lea',
    contact: 'lea@example.org',
    guidePriceCents: 5000,
    status: 'requested',
    requesterId: 'lea',
    decidedAt: null,
    finalPriceCents: null,
    ...overrides,
  };
}
