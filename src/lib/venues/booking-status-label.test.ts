// Tests des Statustexts „Bestätigt“ (F-74 AK1).
import { describe, expect, it } from 'vitest';
import { describeBookingStatus } from './booking-status';

describe('F-74 AK1: describeBookingStatus', () => {
  it('F-74 AK1: confirmed heißt „Bestätigt“', () => {
    expect(describeBookingStatus('confirmed')).toBe('Bestätigt');
  });

  it.each([
    ['requested', 'Angefragt – noch keine verbindliche Buchung'],
    ['declined', 'Abgelehnt'],
    ['cancelled', 'Storniert'],
  ] as const)('F-74 AK1: %s bleibt „%s“', (status, text) => {
    expect(describeBookingStatus(status)).toBe(text);
  });
});
