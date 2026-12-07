import { describe, expect, it } from 'vitest';
import { validInput } from '../../../tests/fixtures/sample-events';
import { mapEventRow, toCreateEventParams, type EventRow } from './event-row-mapping';
import { translateEventError } from './supabase-error-translation';

const row: EventRow = {
  id: '11111111-1111-4111-8111-111111111111',
  organizer_id: 'konto-lea',
  organizer_name: null,
  is_demo: false,
  sport: 'Volleyball',
  title: 'Volleyball in der Halle',
  description: '',
  meeting_point: 'Teststraße 1, 24937 Flensburg (Testdaten)',
  location_name: 'Halle Demo (Testdaten)',
  latitude: 54.788,
  longitude: 9.428,
  starts_at: '2026-12-08T17:00:00+00:00',
  ends_at: '2026-12-08T19:00:00+00:00',
  capacity: 10,
  min_participants: 2,
  level: 'Alle Niveaus',
  age_group: '',
  cost_cents: 0,
  bring_along: '',
  participant_count: 1,
  external_participants: 0,
  status: 'published',
  organizer: { display_name: 'Lea' },
  booking_id: 'buchung-1',
};

describe('F-50: Kopplung an eine Hallenbuchung im Supabase-Modus', () => {
  it('F-50 AK4: liest booking_id als bookingId, ohne Buchung bleibt sie leer', () => {
    const viewer = { userId: null, participatingIds: new Set<string>() };
    expect(mapEventRow(row, viewer).bookingId).toBe('buchung-1');
    expect(mapEventRow({ ...row, booking_id: null }, viewer).bookingId).toBeUndefined();
  });

  it('F-50 AK4: sendet p_booking_id nur, wenn eine Buchung gewählt ist', () => {
    expect(toCreateEventParams({ ...validInput, bookingId: 'buchung-1' }).p_booking_id).toBe('buchung-1');
    expect(toCreateEventParams(validInput)).not.toHaveProperty('p_booking_id');
  });

  it.each([
    ['BOOKING_NOT_FOUND', 'Diese Hallenbuchung gibt es nicht.'],
    ['BOOKING_NOT_OWN', 'Nur eigene Hallenbuchungen können verknüpft werden.'],
    ['BOOKING_NOT_CONFIRMED', 'Nur bestätigte Hallenbuchungen können verknüpft werden.'],
    ['EVENT_OUTSIDE_BOOKING', 'Das Treffen muss im Zeitraum der Hallenbuchung liegen.'],
  ])('F-50 AK3: übersetzt %s am Feld Beginn', (code, message) => {
    const error = translateEventError({ message: code });
    expect(error.message).toBe(message);
    expect(error.field).toBe('startsAt');
  });
});
