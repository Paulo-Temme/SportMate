// Testhallen für den Demo-Modus ohne Server. Ausdrücklich Testdaten: keine reale Halle ist buchbar (F-43, F-32).
import { weekdays, type Venue } from './venue-model';

/** Gespeicherte Halle ohne Sichtfelder der betrachtenden Person. */
export type StoredVenue = Omit<Venue, 'isViewerOperator'>;

/** Demopersonen, die von Anfang an die Rolle „Betreiber“ haben. */
export const demoOperatorIds: readonly string[] = ['nora', 'hallenbetreiber'];

/** Kennung der wichtigsten Testhalle (Vorführung und Akzeptanztests). */
export const demoVenueId = 'demo-halle';

/**
 * Erzeugt die Testhallen der Demo-Betreiberin Nora und des Demo-Kontos Hallenbetreiber.
 * Rückgabe: neue Liste; jede Halle trägt „(Testdaten)“ im Namen. Koordinaten sind fiktive Punkte in Flensburg.
 * Feature: F-43, F-72
 */
export function createDemoVenues(): StoredVenue[] {
  return [
    {
      id: demoVenueId,
      operatorId: 'nora',
      operatorName: 'Nora',
      isDemo: true,
      name: 'Halle Demo (Testdaten)',
      address: 'Teststraße 1, 24937 Flensburg (Testdaten)',
      latitude: 54.7881,
      longitude: 9.4283,
      sports: ['Fußball', 'Volleyball', 'Badminton', 'Basketball'],
      equipment: ['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen'],
      capacity: 30,
      pricePerHourCents: 2500,
      cancellationTerms: 'Kostenlos stornierbar bis 48 Stunden vor Beginn, danach 50 % des Richtpreises. (Testdaten)',
      houseRules: 'Nur Hallenschuhe mit heller Sohle. Halle nach der Nutzung besenrein verlassen. (Testdaten)',
      openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
    },
    {
      id: 'demo-halle-nord',
      operatorId: 'nora',
      operatorName: 'Nora',
      isDemo: true,
      name: 'Sporthalle Nord (Testdaten)',
      address: 'Nordstraße 5, 24939 Flensburg (Testdaten)',
      latitude: 54.8052,
      longitude: 9.4231,
      sports: ['Badminton', 'Tischtennis'],
      equipment: ['Badmintonfelder', 'Tischtennisplatten', 'Umkleiden'],
      capacity: 16,
      pricePerHourCents: 1800,
      cancellationTerms: 'Kostenlos stornierbar bis 24 Stunden vor Beginn. (Testdaten)',
      houseRules: 'Schläger und Bälle bitte selbst mitbringen. (Testdaten)',
      openingHours: [
        ...([1, 2, 3, 4, 5] as const).map((weekday) => ({ weekday, opensAt: '17:00', closesAt: '22:00' })),
        { weekday: 6, opensAt: '10:00', closesAt: '14:00' },
      ],
    },
    {
      id: 'demo-halle-betreiber',
      operatorId: 'hallenbetreiber',
      operatorName: 'Hallenbetreiber',
      isDemo: true,
      name: 'Sporthalle Hallenbetreiber (Testdaten)',
      address: 'Betreiberweg 3, 24937 Flensburg (Testdaten)',
      latitude: 54.7955,
      longitude: 9.4355,
      sports: ['Volleyball', 'Fußball', 'Basketball'],
      equipment: ['Volleyballnetz', 'Basketballkörbe', 'Umkleiden'],
      capacity: 24,
      pricePerHourCents: 3000,
      cancellationTerms: 'Kostenlos stornierbar bis 24 Stunden vor Beginn. (Testdaten)',
      houseRules: 'Nur Hallenschuhe mit heller Sohle. (Testdaten)',
      openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
    },
  ];
}

/**
 * Leitet die Sicht einer Person auf eine gespeicherte Halle ab.
 * Eingaben: Halle, Kennung der betrachtenden Person oder `null`. Rückgabe: `Venue`.
 * Feature: F-43
 */
export function toViewerVenue(stored: StoredVenue, viewerId: string | null): Venue {
  return { ...stored, isViewerOperator: viewerId !== null && viewerId !== '' && stored.operatorId === viewerId };
}
