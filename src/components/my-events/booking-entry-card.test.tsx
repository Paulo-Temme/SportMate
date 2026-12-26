// @vitest-environment jsdom
// Komponententest der Buchungskarte unter "Meine Treffen" (F-83).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BookingEntryCard } from './booking-entry-card';

afterEach(cleanup);

describe('BookingEntryCard', () => {
  it('F-83 AK5: zeigt Hallenname, Termin und Schilder', () => {
    render(
      <BookingEntryCard
        entry={{
          bookingId: 'b1', venueName: 'Sporthalle Nord', startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T19:00:00.000Z',
          badges: [{ label: 'Bestätigt', tone: 'ok' }, { label: '1 von 2 bezahlt', tone: 'info' }],
        }}
      />,
    );
    const card = screen.getByTestId('booking-entry');
    expect(within(card).getByText('Sporthalle Nord')).toBeTruthy();
    expect(within(card).getByText('Bestätigt')).toBeTruthy();
    expect(within(card).getByText('1 von 2 bezahlt')).toBeTruthy();
    expect(within(card).getByText(/10\.12\./)).toBeTruthy();
  });
});
