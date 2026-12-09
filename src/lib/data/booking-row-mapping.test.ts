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

describe('F-33 Fassung 2: Abbildung ohne Sportart und ohne Personendaten im Aufruf', () => {
  // Hinweis: der Test zur Zeile ohne Sportart ist nach dem Rumpf schon grün (die Abbildung reicht `null` durch); er sichert AK9 ab.
  // Der Typ `BookingRow.sport` ist noch `Sport`; die Umsetzung weitet ihn auf `Sport | null`, dann entfällt der Umweg über `unknown`.
  it('F-33 AK9: liest eine Zeile ohne Sportart als sport: null', () => {
    const withoutSport = { ...row, sport: null } as unknown as BookingRow;
    expect(mapBookingRow(withoutSport).sport).toBeNull();
  });

  it('F-33 AK9: request_booking bekommt weder p_responsible_name noch p_contact', () => {
    const params = toRequestBookingParams(validBookingInput);
    expect(Object.keys(params)).not.toContain('p_responsible_name');
    expect(Object.keys(params)).not.toContain('p_contact');
  });

  it('F-33 AK9: p_sport steht nur im Aufruf, wenn eine Sportart gewählt ist', () => {
    expect(toRequestBookingParams(validBookingInput)).toEqual({
      p_venue_id: 'halle-test',
      p_sport: 'Volleyball',
      p_starts_at: '2026-12-10T17:00:00.000Z',
      p_ends_at: '2026-12-10T19:00:00.000Z',
      p_group_size: 10,
      p_rules_accepted: true,
    });
    const withoutSport = toRequestBookingParams({ ...validBookingInput, sport: null });
    expect(Object.keys(withoutSport)).not.toContain('p_sport');
    expect(withoutSport).toEqual({
      p_venue_id: 'halle-test',
      p_starts_at: '2026-12-10T17:00:00.000Z',
      p_ends_at: '2026-12-10T19:00:00.000Z',
      p_group_size: 10,
      p_rules_accepted: true,
    });
  });
});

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
      finalPriceCents: null,
    });
  });

  it('F-34 AK2: übergibt das Häkchen an request_booking', () => {
    expect(toRequestBookingParams(validBookingInput)).toEqual({
      p_venue_id: 'halle-test',
      p_sport: 'Volleyball',
      p_starts_at: '2026-12-10T17:00:00.000Z',
      p_ends_at: '2026-12-10T19:00:00.000Z',
      p_group_size: 10,
      p_rules_accepted: true,
    });
  });
});
