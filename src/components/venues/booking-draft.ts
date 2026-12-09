// Formularwerte der Hallenanfrage und Umwandlung in die Eingabe der Kernlogik; Zeiten gelten in Berliner Zeit (F-33, F-34).
import type { AuthUser } from '@/lib/auth/auth-user';
import { toBerlinDay } from '@/lib/events/event-search';
import { addDays, toBerlinIso } from '@/lib/venues/berlin-clock';
import { resolveResponsiblePerson } from '@/lib/venues/responsible-person';
import type { BookingRequestInput, Venue } from '@/lib/venues/venue-model';

/** Rohwerte des Anfrageformulars. */
export type BookingDraft = {
  date: string;
  startTime: string;
  endTime: string;
  groupSize: string;
  rulesAccepted: boolean;
};

/**
 * Startwerte: morgen 18:00–20:00. Sportart, Name und Kontakt stehen nicht im Entwurf (F-33 Fassung 2).
 * Eingaben: aktueller Zeitpunkt. Rückgabe: Entwurf. Feature: F-33
 */
export function createBookingDraft(now: Date): BookingDraft {
  return {
    date: addDays(toBerlinDay(now), 1),
    startTime: '18:00',
    endTime: '20:00',
    groupSize: '',
    rulesAccepted: false,
  };
}

/**
 * Wandelt die Formularwerte in eine Anfrage um, ohne Sportart; Name und Kontakt kommen aus dem Konto.
 * Unlesbare Zahlen werden `NaN`, unlesbare Zeiten leer, damit die Prüfung sie meldet.
 * Eingaben: Entwurf, Halle, angemeldete Person. Rückgabe: `BookingRequestInput`. Feature: F-33
 */
export function buildBookingInput(draft: BookingDraft, venue: Venue, user: AuthUser): BookingRequestInput {
  const size = draft.groupSize.trim();
  return {
    venueId: venue.id,
    sport: null,
    startsAt: toBerlinIso(draft.date, draft.startTime),
    endsAt: toBerlinIso(draft.date, draft.endTime),
    groupSize: /^\d+$/.test(size) ? Number(size) : Number.NaN,
    ...resolveResponsiblePerson(user),
    rulesAccepted: draft.rulesAccepted,
  };
}
