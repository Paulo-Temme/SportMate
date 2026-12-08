// Formularwerte des Erstellen-Assistenten, Umwandlung in die Eingabe der Kernlogik, Prüfung je Schritt, Übernahme einer Hallenbuchung (F-17, F-50).
import { EventError } from '@/lib/events/event-error';
import type { AgeGroup, EventInput, EventSport, Level } from '@/lib/events/event-model';
import { findEventInputError } from '@/lib/events/event-validation';
import type { EventLocationFromBooking } from '@/lib/venues/booking-link';

/** Schritte des Assistenten. */
export type WizardStep = 1 | 2 | 3;

/** Rohwerte der Eingabefelder (Texte, wie sie im Formular stehen). */
export type EventDraft = {
  title: string;
  /** Feste Sportart oder frei eingegebener Name (F-51). */
  sport: EventSport;
  locationName: string;
  latitude: number;
  longitude: number;
  date: string;
  startTime: string;
  endTime: string;
  capacity: string;
  minParticipants: string;
  level: Level;
  ageGroup: AgeGroup;
  cost: string;
  bringAlong: string;
  meetingPoint: string;
  description: string;
  /** Gewählte bestätigte Hallenbuchung (F-50); fehlt ohne Halle. */
  bookingId?: string;
};

/** Fehlermeldung je Feld. */
export type DraftErrors = Partial<Record<keyof EventInput, string>>;

const stepFields: Record<WizardStep, Array<keyof EventInput>> = {
  1: ['title', 'sport'],
  2: ['locationName', 'latitude', 'longitude', 'startsAt', 'endsAt'],
  3: ['meetingPoint', 'capacity', 'minParticipants', 'level', 'ageGroup', 'costCents', 'bringAlong', 'description'],
};

function toLocalDay(moment: Date): string {
  const month = String(moment.getMonth() + 1).padStart(2, '0');
  const day = String(moment.getDate()).padStart(2, '0');
  return `${moment.getFullYear()}-${month}-${day}`;
}

/**
 * Leerer Entwurf: morgen 18–20 Uhr, Treffpunkt in Flensburg, 8 Plätze, mindestens 2, alle Niveaus, kostenlos.
 * Eingaben: aktueller Zeitpunkt. Rückgabe: Entwurf.
 * Feature: F-17
 */
export function createEmptyDraft(now: Date): EventDraft {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  return {
    title: '',
    sport: 'Fußball',
    locationName: '',
    latitude: 54.7856,
    longitude: 9.4366,
    date: toLocalDay(tomorrow),
    startTime: '18:00',
    endTime: '20:00',
    capacity: '8',
    minParticipants: '2',
    level: 'Alle Niveaus',
    ageGroup: '',
    cost: '',
    bringAlong: '',
    meetingPoint: '',
    description: '',
  };
}

function toLocalTime(moment: Date): string {
  return `${String(moment.getHours()).padStart(2, '0')}:${String(moment.getMinutes()).padStart(2, '0')}`;
}

/**
 * Übernimmt Ort und Zeit einer Hallenbuchung in den Entwurf. Datum und Uhrzeit in der Zeitzone des Geräts, wie `buildEventInput`.
 * Eingaben: Felder aus `buildEventLocationFromBooking`. Rückgabe: Änderungen für den Entwurf.
 * Feature: F-50
 */
export function toBookingDraftPatch(location: EventLocationFromBooking): Partial<EventDraft> {
  const start = new Date(location.startsAt);
  return {
    bookingId: location.bookingId,
    locationName: location.locationName,
    meetingPoint: location.meetingPoint,
    latitude: location.latitude,
    longitude: location.longitude,
    date: toLocalDay(start),
    startTime: toLocalTime(start),
    endTime: toLocalTime(new Date(location.endsAt)),
  };
}

function toIso(date: string, time: string): string {
  const moment = new Date(`${date}T${time}`);
  return Number.isFinite(moment.getTime()) ? moment.toISOString() : '';
}

function toCents(cost: string): number {
  const normalized = cost.trim().replace(/\s|€/g, '').replace(',', '.');
  if (normalized === '') return 0;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Math.round(Number(normalized) * 100) : Number.NaN;
}

/**
 * Wandelt die Formularwerte in die Eingabe der Kernlogik um. Datum und Uhrzeit gelten in der Zeitzone des Geräts.
 * Eingaben: Entwurf. Rückgabe: `EventInput`; Unlesbares wird zu leerem Text bzw. `NaN`, damit die Prüfung es meldet.
 * Feature: F-17
 */
export function buildEventInput(draft: EventDraft): EventInput {
  return {
    title: draft.title,
    sport: draft.sport,
    locationName: draft.locationName,
    meetingPoint: draft.meetingPoint,
    latitude: draft.latitude,
    longitude: draft.longitude,
    startsAt: toIso(draft.date, draft.startTime),
    endsAt: toIso(draft.date, draft.endTime),
    capacity: Number.parseInt(draft.capacity, 10),
    minParticipants: Number.parseInt(draft.minParticipants, 10),
    level: draft.level,
    ageGroup: draft.ageGroup,
    costCents: toCents(draft.cost),
    bringAlong: draft.bringAlong,
    description: draft.description,
    ...(draft.bookingId ? { bookingId: draft.bookingId } : {}),
  };
}

// Gültige Platzhalter für Felder späterer Schritte, damit die Prüfung nur den aktuellen Schritt bewertet.
function fillLaterSteps(input: EventInput, step: WizardStep, now: Date): EventInput {
  const start = new Date(now.getTime() + 24 * 3_600_000);
  const later: EventInput = {
    ...input,
    locationName: '',
    latitude: 54.7856,
    longitude: 9.4366,
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 3_600_000).toISOString(),
    meetingPoint: 'Treffpunkt folgt',
    capacity: 10,
    minParticipants: 2,
    level: 'Alle Niveaus',
    ageGroup: '',
    costCents: 0,
    bringAlong: '',
    description: '',
  };
  const keep = ([1, 2, 3] as const).filter((candidate) => candidate <= step).flatMap((candidate) => stepFields[candidate]);
  return Object.fromEntries(
    (Object.keys(input) as Array<keyof EventInput>).map((field) => [field, keep.includes(field) ? input[field] : later[field]]),
  ) as EventInput;
}

/**
 * Prüft einen Schritt mit den Fachregeln (`findEventInputError`) und meldet den ersten Fehler dieses oder eines früheren Schritts.
 * Eingaben: Entwurf, Schritt, aktueller Zeitpunkt. Rückgabe: Fehler je Feld; leer, wenn der Schritt gültig ist.
 * Feature: F-17
 */
export function findStepErrors(draft: EventDraft, step: WizardStep, now = new Date()): DraftErrors {
  const error = findEventInputError(fillLaterSteps(buildEventInput(draft), step, now), now);
  return toDraftErrors(error);
}

/**
 * Übersetzt einen Fachfehler in eine Feldmeldung.
 * Eingaben: Fehler oder `null`. Rückgabe: Fehler je Feld; Fehler ohne Feld (z. B. nicht angemeldet) ergeben nichts.
 * Feature: F-17
 */
export function toDraftErrors(error: EventError | null): DraftErrors {
  if (!error?.field) return {};
  return { [error.field]: error.message };
}

/**
 * Liefert den Schritt, in dem ein Feld steht.
 * Eingaben: Feld der Eingabe. Rückgabe: Schritt 1–3.
 * Feature: F-17
 */
export function stepOfField(field: keyof EventInput): WizardStep {
  return ([1, 2, 3] as const).find((step) => stepFields[step].includes(field)) ?? 1;
}

function formatCostField(costCents: number): string {
  if (!Number.isInteger(costCents) || costCents <= 0) return '';
  return costCents % 100 === 0 ? String(costCents / 100) : (costCents / 100).toFixed(2).replace('.', ',');
}

function findNextSameWeekday(weekday: number, now: Date): Date {
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  while (next.getDay() !== weekday) next.setDate(next.getDate() + 1);
  return next;
}

/**
 * Füllt den Entwurf aus einem früheren Treffen („Nochmal organisieren“): alle Angaben bis auf das Datum, keine Hallenbuchung.
 * Datum ist der nächste gleiche Wochentag nach heute; Uhrzeiten und Datum in der Zeitzone des Geräts wie `buildEventInput`.
 * Eingaben: früheres Treffen, aktueller Zeitpunkt. Rückgabe: Entwurf.
 * Feature: F-56
 */
export function createDraftFromEvent(event: EventInput, now: Date): EventDraft {
  const start = new Date(event.startsAt);
  return {
    title: event.title,
    sport: event.sport,
    locationName: event.locationName,
    latitude: event.latitude,
    longitude: event.longitude,
    date: toLocalDay(findNextSameWeekday(start.getDay(), now)),
    startTime: toLocalTime(start),
    endTime: toLocalTime(new Date(event.endsAt)),
    capacity: String(event.capacity),
    minParticipants: String(event.minParticipants),
    level: event.level,
    ageGroup: event.ageGroup,
    cost: formatCostField(event.costCents),
    bringAlong: event.bringAlong,
    meetingPoint: event.meetingPoint,
    description: event.description,
  };
}
