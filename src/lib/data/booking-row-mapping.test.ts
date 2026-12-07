import { describe, expect, it } from 'vitest';
import { validBookingInput } from '../../../tests/fixtures/sample-venues';
import { mapBookingRow, toRequestBookingParams, type BookingRow } from './booking-row-mapping';

const row: BookingRow = {
  id: 'a1',
  venue_id: 'v1',
  requester_id: 'konto-lea',
  sport: 'Volleyball',
  starts_at: '2026-12-10T17:00:00+00:00',
  ends_at: '2026-12-10T19:00:00+00:00',
  group_size: 10,
  responsible_name: 'Lea',
  contact: 'lea@example.org',
  guide_price_cents: 5000,
  status: 'requested',
  decided_at: null,
  venue: { name: 'Halle Demo (Testdaten)' },
};

describe('F-33: Abbildung zwischen Tabellenzeilen und Anfragen', () => {
  it('F-33 AK1: bildet eine Zeile auf eine Anfrage mit Zeiten in UTC ab', () => {
    expect(mapBookingRow(row)).toEqual({
      id: 'a1',
      venueId: 'v1',
      venueName: 'Halle Demo (Testdaten)',
      sport: 'Volleyball',
      startsAt: '2026-12-10T17:00:00.000Z',
      endsAt: '2026-12-10T19:00:00.000Z',
      groupSize: 10,
      responsibleName: 'Lea',
      contact: 'lea@example.org',
      guidePriceCents: 5000,
      status: 'requested',
      requesterId: 'konto-lea',
      decidedAt: null,
    });
  });

  it('F-34 AK2: übergibt das Häkchen an request_booking', () => {
    expect(toRequestBookingParams(validBookingInput)).toEqual({
      p_venue_id: 'halle-test',
      p_sport: 'Volleyball',
      p_starts_at: '2026-12-10T17:00:00.000Z',
      p_ends_at: '2026-12-10T19:00:00.000Z',
      p_group_size: 10,
      p_responsible_name: 'Lea',
      p_contact: 'lea@example.org',
      p_rules_accepted: true,
    });
  });
});
