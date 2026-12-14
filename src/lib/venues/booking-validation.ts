// Prüft eine Hallenanfrage: Zeit, Öffnungszeiten, Sportart, Gruppengröße, verantwortliche Person, Kontakt, Häkchen (F-33, F-34).
import { parseClock, readBerlinClock } from './berlin-clock';
import { demoContactText } from './responsible-person';
import { VenueError } from './venue-error';
import { venueLimits, type BookingRequestInput, type Venue } from './venue-model';

/** Meldungen der Anfrageprüfung. Einzige Stelle für diese Texte (auch für Datenbankcodes). */
export const bookingInputMessages = {
  timeMissing: 'Bitte Datum, Beginn und Ende angeben.',
  startInPast: 'Der Termin muss in der Zukunft liegen.',
  endBeforeStart: 'Das Ende muss nach dem Beginn liegen.',
  outsideOpeningHours: 'Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.',
  sportNotOffered: 'Diese Sportart bietet die Halle nicht an.',
  responsibleName: `Bitte den Namen der verantwortlichen Person angeben (${venueLimits.responsibleMin}–${venueLimits.responsibleMax} Zeichen).`,
  contact: 'Bitte eine E-Mail-Adresse oder Telefonnummer angeben.',
  rulesNotAccepted: 'Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.',
  groupSizeOverCapacity: 'Bitte nicht mehr Personen angeben, als die Halle fasst.',
  duplicateRequest: 'Diese Anfrage hast du schon gestellt.',
} as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s/()-]{6,}$/;

/**
 * Meldung für die Gruppengröße einer Halle, z. B. „Bitte 1 bis 30 Personen angeben.“
 * Eingaben: Kapazität der Halle. Rückgabe: Text. Feature: F-33
 */
export function describeGroupSizeRule(capacity: number): string {
  return `Bitte ${venueLimits.groupSizeMin} bis ${capacity} Personen angeben.`;
}

// Der Platzhalter für Demo-Konten ohne E-Mail (F-33 AK8) ist als einziger Text ohne Adresse oder Nummer gültig.
function isValidContact(contact: string): boolean {
  const text = contact.trim();
  if (text === demoContactText) return true;
  if (text.length < venueLimits.contactMin || text.length > venueLimits.contactMax) return false;
  return emailPattern.test(text) || (phonePattern.test(text) && text.replace(/\D/g, '').length >= 6);
}

/**
 * Prüft, ob eine Zeitspanne vollständig in einem Zeitfenster der Halle am selben Berliner Kalendertag liegt.
 * Eingaben: Halle (Zeitfenster), Beginn und Ende als ISO-Text. Rückgabe: `true`, wenn buchbar.
 * Feature: F-33
 */
export function fitsOpeningHours(venue: Pick<Venue, 'openingHours'>, startsAt: string, endsAt: string): boolean {
  const start = readBerlinClock(startsAt);
  const end = readBerlinClock(endsAt);
  if (start.day !== end.day) return false;
  return venue.openingHours.some((slot) => {
    const opens = parseClock(slot.opensAt);
    const closes = parseClock(slot.closesAt);
    return slot.weekday === start.weekday && opens !== null && closes !== null && opens <= start.minutes && end.minutes <= closes;
  });
}

function findTimeError(input: BookingRequestInput, venue: Venue, now: Date): VenueError | null {
  const start = Date.parse(input.startsAt);
  const end = Date.parse(input.endsAt);
  if (Number.isNaN(start) || Number.isNaN(end)) return new VenueError(bookingInputMessages.timeMissing, 'startsAt');
  if (start <= now.getTime()) return new VenueError(bookingInputMessages.startInPast, 'startsAt');
  if (end <= start) return new VenueError(bookingInputMessages.endBeforeStart, 'endsAt');
  return fitsOpeningHours(venue, input.startsAt, input.endsAt) ? null : new VenueError(bookingInputMessages.outsideOpeningHours, 'startsAt');
}

function findDetailError(input: BookingRequestInput, venue: Venue): VenueError | null {
  if (input.sport !== null && !venue.sports.includes(input.sport)) return new VenueError(bookingInputMessages.sportNotOffered, 'sport');
  const sizeOk = Number.isInteger(input.groupSize) && input.groupSize >= venueLimits.groupSizeMin && input.groupSize <= venue.capacity;
  if (!sizeOk) return new VenueError(describeGroupSizeRule(venue.capacity), 'groupSize');
  const nameLength = input.responsibleName.trim().length;
  if (nameLength < venueLimits.responsibleMin || nameLength > venueLimits.responsibleMax) {
    return new VenueError(bookingInputMessages.responsibleName, 'responsibleName');
  }
  if (!isValidContact(input.contact)) return new VenueError(bookingInputMessages.contact, 'contact');
  return input.rulesAccepted ? null : new VenueError(bookingInputMessages.rulesNotAccepted, 'rulesAccepted');
}

/**
 * Findet den ersten Fehler einer Anfrage in Formularreihenfolge (Zeit, Sportart, Personen, Name, Kontakt, Häkchen).
 * Eingaben: Anfrage, Halle, aktueller Zeitpunkt. Rückgabe: `VenueError` mit Feld oder `null`.
 * Feature: F-33, F-34
 */
export function findBookingInputError(input: BookingRequestInput, venue: Venue, now: Date): VenueError | null {
  return findTimeError(input, venue, now) ?? findDetailError(input, venue);
}

/**
 * Prüft eine Anfrage vollständig.
 * Eingaben: Anfrage, Halle, aktueller Zeitpunkt. Fehler: `VenueError` beim ersten Fehler.
 * Feature: F-33, F-34
 */
export function validateBookingInput(input: BookingRequestInput, venue: Venue, now: Date): void {
  const error = findBookingInputError(input, venue, now);
  if (error) throw error;
}
