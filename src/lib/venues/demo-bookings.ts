// Anfragen und Buchungen für den Demo-Modus, relativ zu "jetzt" (morgen in „Halle Demo (Testdaten)“). Ausdrücklich Testdaten (F-35, F-49, F-50).
import { toBerlinDay } from '../events/event-search';
import { addDays, toBerlinIso } from './berlin-clock';
import { demoVenueId } from './demo-venues';
import type { BookingRequest } from './venue-model';

const venueName = 'Halle Demo (Testdaten)';

function tomorrowAt(now: Date, clock: string): string {
  return toBerlinIso(addDays(toBerlinDay(now), 1), clock);
}

/**
 * Erzeugt die Demo-Anfragen für morgen: Lea bestätigt 18–20 Uhr (für F-50 koppelbar), Tom angefragt 20–22 Uhr,
 * Kim angefragt 19–21 Uhr (überschneidet Leas Buchung, zeigt den Konflikt aus F-35 AK4).
 * Eingaben: aktueller Zeitpunkt. Rückgabe: neue Liste.
 * Feature: F-35
 */
export function createDemoBookings(now: Date): BookingRequest[] {
  const base = { venueId: demoVenueId, venueName, decidedAt: null, finalPriceCents: null };
  return [
    {
      ...base,
      id: 'demo-anfrage-lea',
      sport: 'Badminton',
      startsAt: tomorrowAt(now, '18:00'),
      endsAt: tomorrowAt(now, '20:00'),
      groupSize: 8,
      responsibleName: 'Lea',
      contact: 'lea@example.org',
      guidePriceCents: 5000,
      status: 'confirmed',
      requesterId: 'lea',
      decidedAt: now.toISOString(),
      finalPriceCents: 5000,
    },
    {
      ...base,
      id: 'demo-anfrage-tom',
      sport: 'Volleyball',
      startsAt: tomorrowAt(now, '20:00'),
      endsAt: tomorrowAt(now, '22:00'),
      groupSize: 6,
      responsibleName: 'Tom',
      contact: 'tom@example.org',
      guidePriceCents: 5000,
      status: 'requested',
      requesterId: 'tom',
    },
    {
      ...base,
      id: 'demo-anfrage-kim',
      sport: 'Basketball',
      startsAt: tomorrowAt(now, '19:00'),
      endsAt: tomorrowAt(now, '21:00'),
      groupSize: 10,
      responsibleName: 'Kim',
      contact: 'kim@example.org',
      guidePriceCents: 5000,
      status: 'requested',
      requesterId: 'kim',
    },
  ];
}
