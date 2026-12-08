// @vitest-environment jsdom
// Komponententest der Hallenliste: Escape aus der offenen Zeile setzt den Fokus auf die Zeilen-Schaltfläche (F-37 AK2h, BUG-05).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueResultList } from './venue-result-list';

// Der Belegungskalender lädt über die App-Dienste; für den Fokus ist er ohne Belang.
vi.mock('./occupancy-calendar', () => ({ OccupancyCalendar: () => <p>Kalender</p> }));

// jsdom kennt `scrollIntoView` nicht; die Zeile ruft es beim Öffnen auf.
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

const venue: Venue = {
  id: 'halle-demo',
  operatorId: '',
  operatorName: 'Nora',
  isDemo: true,
  isViewerOperator: false,
  name: 'Halle Demo (Testdaten)',
  address: 'Teststraße 1, 10115 Berlin',
  latitude: 52.5,
  longitude: 13.4,
  sports: ['Volleyball'],
  equipment: [],
  capacity: 12,
  pricePerHourCents: 2500,
  cancellationTerms: '',
  houseRules: '',
  openingHours: [],
};

function renderList(onClose: () => void) {
  return render(
    <>
      <button type="button">Außerhalb</button>
      <VenueResultList state={{ status: 'ready', value: [venue] }} openId={venue.id} onToggle={() => undefined} onClose={onClose} />
    </>,
  );
}

describe('VenueResultList', () => {
  it('F-37 AK2h (BUG-05): Escape mit Fokus in der offenen Zeile ruft onClose auf und setzt den Fokus auf die Zeilen-Schaltfläche', () => {
    const onClose = vi.fn();
    renderList(onClose);
    const link = screen.getByRole('link', { name: 'Halle anfragen' });
    link.focus();
    expect(document.activeElement).toBe(link);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /^Halle Demo/ }));
  });

  it('F-37 AK2h (BUG-05): Escape mit Fokus außerhalb der Zeile lässt den Fokus, wo er ist', () => {
    const onClose = vi.fn();
    renderList(onClose);
    const outside = screen.getByRole('button', { name: 'Außerhalb' });
    outside.focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(outside);
  });
});
