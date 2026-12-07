// Formularwerte der Hallenanfrage und Umwandlung in die Eingabe der Kernlogik; Zeiten gelten in Berliner Zeit (F-33, F-34).
import type { AuthUser } from '@/lib/auth/auth-user';
import type { Sport } from '@/lib/events/event-model';
import { toBerlinDay } from '@/lib/events/event-search';
import { addDays, toBerlinIso } from '@/lib/venues/berlin-clock';
import type { BookingRequestInput, Venue } from '@/lib/venues/venue-model';

/** Rohwerte des Anfrageformulars. */
export type BookingDraft = {
  date: string;
  startTime: string;
  endTime: string;
  sport: Sport;
  groupSize: string;
  responsibleName: string;
  contact: string;
  rulesAccepted: boolean;
};

/**
 * Startwerte: morgen 18:00–20:00, erste Sportart der Halle, Name und E-Mail der angemeldeten Person.
 * Eingaben: Halle, angemeldete Person, aktueller Zeitpunkt. Rückgabe: Entwurf. Feature: F-33
 */
export function createBookingDraft(venue: Venue, user: AuthUser | null, now: Date): BookingDraft {
  return {
    date: addDays(toBerlinDay(now), 1),
    startTime: '18:00',
    endTime: '20:00',
    sport: venue.sports[0],
    groupSize: '',
    responsibleName: user?.displayName ?? '',
    contact: user?.email ?? '',
    rulesAccepted: false,
  };
}

/**
 * Wandelt die Formularwerte in eine Anfrage um. Unlesbare Zahlen werden `NaN`, unlesbare Zeiten leer, damit die Prüfung sie meldet.
 * Eingaben: Entwurf, Halle. Rückgabe: `BookingRequestInput`. Feature: F-33
 */
export function buildBookingInput(draft: BookingDraft, venue: Venue): BookingRequestInput {
  const size = draft.groupSize.trim();
  return {
    venueId: venue.id,
    sport: draft.sport,
    startsAt: toBerlinIso(draft.date, draft.startTime),
    endsAt: toBerlinIso(draft.date, draft.endTime),
    groupSize: /^\d+$/.test(size) ? Number(size) : Number.NaN,
    responsibleName: draft.responsibleName,
    contact: draft.contact,
    rulesAccepted: draft.rulesAccepted,
  };
}
