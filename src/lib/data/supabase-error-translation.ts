// Übersetzt Fehler von Supabase (Datenbankcodes, Auth-Codes) in deutsche Meldungen. Die einzige Stelle dafür (F-01, F-22, Hallenpilot).
import { AuthError, authMessages, type AuthField } from '../auth/auth-error';
import { EventError } from '../events/event-error';
import type { EventInput } from '../events/event-model';
import { describeFieldRule, maxDurationMessage } from '../events/event-validation';
import { fullEventMessage } from '../events/participation';
import { moderationMessages } from '../moderation/moderation-model';
import { overlapWithoutTitleMessage } from '../events/time-overlap';
import { bookingLinkMessages } from '../venues/booking-link';
import { bookingMessages } from '../venues/booking-status';
import { bookingInputMessages } from '../venues/booking-validation';
import { VenueError, venueAccessMessages } from '../venues/venue-error';
import type { VenueInput } from '../venues/venue-model';
import { describeVenueFieldRule } from '../venues/venue-validation';

/** Fehlerform von PostgREST/RPC: Code steht in `message`, bei INVALID_INPUT der Constraint in `details`. */
export type DatabaseError = { message: string; details?: string | null };

/** Fehlerform von Supabase Auth. */
export type AuthApiError = { message: string; code?: string };

const eventMessages: Record<string, string> = {
  EVENT_FULL: fullEventMessage,
  AUTH_REQUIRED: 'Bitte zuerst anmelden.',
  PROFILE_MISSING: 'Profil fehlt. Bitte neu anmelden.',
  EVENT_NOT_FOUND: 'Dieses Treffen gibt es nicht.',
  EVENT_CANCELLED: 'Das Treffen ist abgesagt.',
  EVENT_STARTED: 'Das Treffen hat bereits begonnen.',
  ORGANIZER_CANNOT_LEAVE: 'Als organisierende Person kannst du das gesamte Treffen absagen.',
  NOT_ORGANIZER: 'Nur die organisierende Person darf das Treffen absagen.',
  EVENT_OVERLAP: overlapWithoutTitleMessage,
  NOT_PARTICIPANT: 'Nur Teilnehmende sehen die Liste.',
  ACCOUNT_BANNED: moderationMessages.accountBanned,
  EVENT_BLOCKED: moderationMessages.joinBlocked,
};

// Constraint-Namen aus supabase/migrations/0001_initial_schema.sql → Formularfeld (events_sport_allowed seit 0007: Länge 2–30, F-51).
const constraintFields: Record<string, keyof EventInput> = {
  events_title_length: 'title',
  events_sport_allowed: 'sport',
  events_location_name_length: 'locationName',
  events_meeting_point_length: 'meetingPoint',
  events_latitude_range: 'latitude',
  events_longitude_range: 'latitude',
  events_end_after_start: 'endsAt',
  events_max_duration: 'endsAt',
  events_capacity_range: 'capacity',
  events_min_participants_range: 'minParticipants',
  events_level_allowed: 'level',
  events_age_group_allowed: 'ageGroup',
  events_cost_range: 'costCents',
  events_bring_along_length: 'bringAlong',
  events_description_length: 'description',
};

// Constraints, deren Meldung nicht die erste Regel ihres Feldes ist.
const constraintMessages: Record<string, string> = {
  events_max_duration: maxDurationMessage,
};

const authCodes: Record<string, { message: string; field?: AuthField }> = {
  invalid_credentials: { message: authMessages.wrongCredentials },
  user_already_exists: { message: authMessages.emailTaken, field: 'email' },
  email_exists: { message: authMessages.emailTaken, field: 'email' },
  weak_password: { message: authMessages.passwordTooShort, field: 'password' },
  email_address_invalid: { message: authMessages.invalidEmail, field: 'email' },
  email_not_confirmed: { message: authMessages.emailNotConfirmed },
};

const unexpectedMessage = 'Das hat nicht geklappt. Bitte später erneut versuchen.';

// Kopplung Treffen ↔ Hallenbuchung (F-50): Meldung am Feld Beginn.
const bookingLinkCodes: Record<string, string> = {
  BOOKING_NOT_FOUND: bookingLinkMessages.notFound,
  BOOKING_NOT_OWN: bookingLinkMessages.notOwn,
  BOOKING_NOT_CONFIRMED: bookingLinkMessages.notConfirmed,
  EVENT_OUTSIDE_BOOKING: bookingLinkMessages.outside,
};

function translateInvalidInput(details: string | null | undefined): EventError {
  const field = details ? constraintFields[details] : undefined;
  const specific = details && Object.hasOwn(constraintMessages, details) ? constraintMessages[details] : null;
  const message = field ? (specific ?? describeFieldRule(field)) : null;
  return field && message ? new EventError(message, field) : new EventError('Bitte die Eingaben prüfen.');
}

/**
 * Übersetzt einen Fehler der Datenbankfunktionen in einen `EventError`.
 * Eingaben: Fehler mit Code in `message`. Rückgabe: `EventError` mit deutscher Meldung, bei Eingabefehlern mit Feld;
 * unbekannte Codes ergeben eine allgemeine Meldung.
 * Feature: F-17, F-18, F-22, F-23, F-50, F-53
 */
export function translateEventError(error: DatabaseError): EventError {
  if (error.message === 'START_IN_PAST') return new EventError('Der Termin muss in der Zukunft liegen.', 'startsAt');
  if (error.message === 'INVALID_INPUT') return translateInvalidInput(error.details);
  if (Object.hasOwn(bookingLinkCodes, error.message)) return new EventError(bookingLinkCodes[error.message], 'startsAt');
  return new EventError(Object.hasOwn(eventMessages, error.message) ? eventMessages[error.message] : unexpectedMessage);
}

function findAuthCode(error: AuthApiError): string | undefined {
  if (error.code && Object.hasOwn(authCodes, error.code)) return error.code;
  if (/already registered/i.test(error.message)) return 'user_already_exists';
  if (/invalid login credentials/i.test(error.message)) return 'invalid_credentials';
  if (/email address/i.test(error.message) && /invalid/i.test(error.message)) return 'email_address_invalid';
  return undefined;
}

/**
 * Übersetzt einen Fehler von Supabase Auth in einen `AuthError`.
 * Eingaben: Fehler mit `code` (neuere Versionen) und/oder `message`. Rückgabe: `AuthError`; Unbekanntes ergibt eine allgemeine Meldung.
 * Feature: F-01
 */
export function translateAuthError(error: AuthApiError): AuthError {
  const code = findAuthCode(error);
  if (!code) return new AuthError(authMessages.unexpected);
  return new AuthError(authCodes[code].message, authCodes[code].field);
}

const venueMessages: Record<string, string> = {
  AUTH_REQUIRED: venueAccessMessages.authRequired,
  PROFILE_MISSING: 'Profil fehlt. Bitte neu anmelden.',
  CONTACT_MISSING: 'Zu deinem Konto fehlt eine E-Mail-Adresse. Bitte melde dich mit E-Mail und Passwort an.',
  NOT_OPERATOR_ROLE: venueAccessMessages.operatorRoleRequired,
  VENUE_NOT_FOUND: venueAccessMessages.venueNotFound,
  NOT_VENUE_OPERATOR: venueAccessMessages.notVenueOperator,
  RULES_NOT_ACCEPTED: bookingInputMessages.rulesNotAccepted,
  SPORT_NOT_OFFERED: bookingInputMessages.sportNotOffered,
  START_IN_PAST: bookingInputMessages.startInPast,
  OUTSIDE_OPENING_HOURS: bookingInputMessages.outsideOpeningHours,
  REQUEST_NOT_FOUND: bookingMessages.notFound,
  REQUEST_DECIDED: bookingMessages.alreadyDecided,
  BOOKING_CONFLICT: bookingMessages.conflict,
  BOOKING_STARTED: bookingMessages.started,
  NOT_REQUESTER: bookingMessages.notRequester,
  REQUEST_CLOSED: bookingMessages.closed,
};

// Constraint-Namen der Anfragen → Feld und Meldung (Migration 0003).
const bookingConstraints: Record<string, { field: 'startsAt' | 'endsAt' | 'groupSize' | 'responsibleName' | 'contact'; message: string }> = {
  booking_requests_end_after_start: { field: 'endsAt', message: bookingInputMessages.endBeforeStart },
  booking_requests_responsible_name_length: { field: 'responsibleName', message: bookingInputMessages.responsibleName },
  booking_requests_contact_length: { field: 'contact', message: bookingInputMessages.contact },
  booking_requests_group_size_capacity: { field: 'groupSize', message: bookingInputMessages.groupSizeOverCapacity },
};

// Constraint-Namen aus supabase/migrations/0003_venue_booking_pilot.sql → Feld der Halle.
const venueConstraintFields: Record<string, keyof VenueInput> = {
  venues_name_length: 'name',
  venues_address_length: 'address',
  venues_latitude_range: 'latitude',
  venues_longitude_range: 'latitude',
  venues_sports_allowed: 'sports',
  venues_equipment_valid: 'equipment',
  venues_capacity_range: 'capacity',
  venues_price_range: 'pricePerHourCents',
  venues_cancellation_terms_length: 'cancellationTerms',
  venues_house_rules_length: 'houseRules',
  venue_opening_hours_missing: 'openingHours',
  venue_opening_hours_order: 'openingHours',
  venue_opening_hours_overlap: 'openingHours',
  venue_opening_hours_weekday: 'openingHours',
  venue_opening_hours_format: 'openingHours',
};

function translateVenueInvalidInput(details: string | null | undefined): VenueError {
  const booking = details && Object.hasOwn(bookingConstraints, details) ? bookingConstraints[details] : undefined;
  if (booking) return new VenueError(booking.message, booking.field);
  const field = details && Object.hasOwn(venueConstraintFields, details) ? venueConstraintFields[details] : undefined;
  return field ? new VenueError(describeVenueFieldRule(field), field) : new VenueError('Bitte die Eingaben prüfen.');
}

/**
 * Übersetzt einen Fehler der Datenbankfunktionen des Buchungspilots in einen `VenueError`.
 * Eingaben: Fehler mit Code in `message`, bei INVALID_INPUT der Constraint in `details`; optional Meldungen je Code,
 * die im Zusammenhang genauer sind (z. B. NOT_VENUE_OPERATOR beim Entscheiden statt beim Bearbeiten).
 * Rückgabe: `VenueError` mit deutscher Meldung; unbekannte Codes ergeben eine allgemeine Meldung.
 * Feature: F-43, F-35
 */
export function translateVenueError(error: DatabaseError, contextMessages: Readonly<Record<string, string>> = {}): VenueError {
  if (error.message === 'INVALID_INPUT') return translateVenueInvalidInput(error.details);
  const messages = { ...venueMessages, ...contextMessages };
  return new VenueError(Object.hasOwn(messages, error.message) ? messages[error.message] : unexpectedMessage);
}
