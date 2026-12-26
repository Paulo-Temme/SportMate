import { describe, expect, it } from 'vitest';
import { buildBooking, validBookingInput } from '../../../tests/fixtures/sample-venues';
import { findDuplicateRequest } from './booking-duplicate';

const input = { ...validBookingInput, startsAt: '2026-12-08T17:00:00.000Z', endsAt: '2026-12-08T19:00:00.000Z' };

describe('F-75: doppelte Hallenanfrage erkennen', () => {
  it('F-75 AK1: gleiche Angaben mit Status angefragt sind doppelt', () => {
    const existing = buildBooking({ status: 'requested' });
    expect(findDuplicateRequest([existing], input, 'lea')).toBe(existing);
  });

  it('F-75 AK1: gleiche Angaben mit Status bestätigt sind doppelt', () => {
    const existing = buildBooking({ status: 'confirmed' });
    expect(findDuplicateRequest([existing], input, 'lea')).toBe(existing);
  });

  it('F-75 AK1: abgelehnte und stornierte Anfragen blocken nicht', () => {
    expect(findDuplicateRequest([buildBooking({ status: 'declined' })], input, 'lea')).toBeNull();
    expect(findDuplicateRequest([buildBooking({ status: 'cancelled' })], input, 'lea')).toBeNull();
  });

  it('F-75 AK1: ein anderes Ende (1 Minute), eine andere Halle oder eine andere Person ist nie doppelt', () => {
    const existing = buildBooking();
    expect(findDuplicateRequest([existing], { ...input, endsAt: '2026-12-08T19:01:00.000Z' }, 'lea')).toBeNull();
    expect(findDuplicateRequest([existing], { ...input, venueId: 'andere-halle' }, 'lea')).toBeNull();
    expect(findDuplicateRequest([existing], input, 'sam')).toBeNull();
  });

  it('F-75 AK2: Zeiten werden als Zeitpunkt verglichen, nicht als Text', () => {
    const existing = buildBooking({ startsAt: '2027-01-12T16:00:00.000Z', endsAt: '2027-01-12T18:00:00.000Z' });
    const sameInstants = { ...input, startsAt: '2027-01-12T17:00:00+01:00', endsAt: '2027-01-12T19:00:00+01:00' };
    expect(findDuplicateRequest([existing], sameInstants, 'lea')).toBe(existing);
  });
});
