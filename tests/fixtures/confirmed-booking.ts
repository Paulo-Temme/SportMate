// Gemeinsamer Test-Hilfsbau (F-80): Anfragen, bestätigte Buchungen und gekoppelte Treffen entstehen durch echte Aktionen
// über die Repositories, nicht mehr aus festen Demo-Daten. Alles Testdaten.
import type { DataServices } from '../../src/lib/data/data-services';
import type { EventRepository } from '../../src/lib/data/event-repository';
import type { VenueRepository } from '../../src/lib/data/venue-repository';
import type { SportEvent } from '../../src/lib/events/event-model';
import { toBerlinDay } from '../../src/lib/events/event-search';
import { addDays, toBerlinIso } from '../../src/lib/venues/berlin-clock';
import type { BookingRequest, BookingRequestInput } from '../../src/lib/venues/venue-model';

/** Kennung der Testhalle von Nora (täglich 08:00–22:00, Badminton möglich). */
export const fixtureVenueId = 'demo-halle';

/** Zugriff, den der Hilfsbau braucht: Hallen, optional Treffen, und der Wechsel der angemeldeten Person. */
export interface FixtureAccess {
  venues: VenueRepository;
  events?: EventRepository;
  signIn: (personId: string) => unknown;
}

/** Zugriff aus den lokalen Diensten (`buildLocalServices`); der Wechsel läuft über die Demo-Anmeldung. */
export function accessFromServices(services: DataServices): FixtureAccess {
  return { venues: services.venues, events: services.events, signIn: (personId) => services.auth.signInAsDemo(personId) };
}

/** Wahlmöglichkeiten; ohne Angaben: Lea fragt übermorgen 18–20 Uhr in der Halle von Nora an, Nora bestätigt mit 5000 Cent. */
export interface BookingFixtureOptions {
  requesterId?: string;
  operatorId?: string;
  venueId?: string;
  sport?: BookingRequestInput['sport'];
  groupSize?: number;
  startsAt?: string;
  endsAt?: string;
  now?: Date;
  /** Endpreis in Cent; `undefined` bestätigt ohne Endpreis. */
  finalPriceCents?: number;
  /** Treffen an die Buchung koppeln; die Personen treten ihm bei. */
  meetingParticipantIds?: string[];
}

/** Ergebnis: die Buchung in ihrem Endzustand, optional das gekoppelte Treffen. */
export interface BookingFixture {
  booking: BookingRequest;
  meeting: SportEvent | null;
}

/** In `days` Tagen um `clock` Uhr Berliner Zeit als ISO-Text. */
export function dayAt(days: number, clock: string, now = new Date()): string {
  return toBerlinIso(addDays(toBerlinDay(now), days), clock);
}

async function signInAs(access: FixtureAccess, personId: string): Promise<void> {
  await access.signIn(personId);
}

/** Die angegebene Person stellt eine Anfrage (Status „angefragt“) und bleibt angemeldet. */
export async function createRequestedBooking(access: FixtureAccess, options: BookingFixtureOptions = {}): Promise<BookingRequest> {
  const { requesterId = 'lea', venueId = fixtureVenueId, sport = 'Badminton', groupSize = 8, now } = options;
  await signInAs(access, requesterId);
  return access.venues.requestBooking({
    venueId,
    sport,
    startsAt: options.startsAt ?? dayAt(2, '18:00', now),
    endsAt: options.endsAt ?? dayAt(2, '20:00', now),
    groupSize,
    responsibleName: requesterId.charAt(0).toUpperCase() + requesterId.slice(1),
    contact: `${requesterId}@example.org`,
    rulesAccepted: true,
  });
}

/**
 * Anfrage stellen, als Betreiberin mit Endpreis bestätigen, optional ein Treffen koppeln (Beitritt der Teilnehmenden);
 * danach ist wieder die anfragende Person angemeldet. Rückgabe: Buchung (bestätigt) und Treffen.
 */
export async function createConfirmedBooking(access: FixtureAccess, options: BookingFixtureOptions = {}): Promise<BookingFixture> {
  const { requesterId = 'lea', operatorId = 'nora', finalPriceCents = 5000, meetingParticipantIds } = options;
  const requested = await createRequestedBooking(access, options);
  await signInAs(access, operatorId);
  await access.venues.decideRequest(requested.id, 'confirm', finalPriceCents);
  await signInAs(access, requesterId);
  const booking = (await access.venues.listMyRequests()).find((entry) => entry.id === requested.id);
  if (!booking) throw new Error('Die bestätigte Buchung fehlt in der Liste der anfragenden Person.');
  if (!meetingParticipantIds) return { booking, meeting: null };
  return { booking, meeting: await createLinkedMeeting(access, booking, meetingParticipantIds) };
}

async function createLinkedMeeting(access: FixtureAccess, booking: BookingRequest, participantIds: string[]): Promise<SportEvent> {
  if (!access.events) throw new Error('Für ein Treffen braucht der Hilfsbau Zugriff auf die Treffen.');
  const created = await access.events.createEvent({
    title: 'Badminton in der Halle (eigene Buchung)',
    sport: booking.sport ?? 'Badminton',
    locationName: booking.venueName,
    meetingPoint: booking.venueName,
    latitude: 54.7881,
    longitude: 9.4283,
    startsAt: booking.startsAt,
    endsAt: booking.endsAt,
    capacity: booking.groupSize,
    minParticipants: 2,
    level: 'Alle Niveaus',
    ageGroup: '',
    costCents: 0,
    bringAlong: '',
    description: '',
    bookingId: booking.id,
  });
  for (const personId of participantIds) {
    await signInAs(access, personId);
    await access.events.joinEvent(created.id);
  }
  await signInAs(access, booking.requesterId);
  return (await access.events.getEvent(created.id)) ?? created;
}
