import { describe, expect, it } from 'vitest';
import { createDemoBookings } from './demo-bookings';

describe('F-80 AK1: keine festen Demo-Buchungen', () => {
  it.each([new Date('2026-12-10T11:00:00Z'), new Date('2026-10-25T00:30:00+02:00'), new Date('2026-03-29T00:00:00+01:00')])(
    'F-80 AK1: createDemoBookings liefert eine leere Liste, auch ohne demo-anfrage-lea und demo-anfrage-tom (jetzt = %s)',
    (now) => {
      const bookings = createDemoBookings(now);
      expect(bookings).toEqual([]);
      expect(bookings.map((booking) => booking.id)).not.toContain('demo-anfrage-lea');
      expect(bookings.map((booking) => booking.id)).not.toContain('demo-anfrage-tom');
    },
  );
});
