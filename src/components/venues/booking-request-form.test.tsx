// @vitest-environment jsdom
// Komponententest des Anfrageformulars: Fehler zur Kontaktangabe aus dem Konto muss sichtbar sein (F-33 AK7–AK10, REV-05).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { BookingRequestSection } from './booking-request-form';

const requestBooking = vi.fn();
const longEmail = `${'a'.repeat(110)}@example.org`; // 122 Zeichen, über der Grenze von 120

// Nur Datenzugriff und Navigation werden ersetzt; das Formular selbst läuft echt.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { requestBooking },
    notifyDataChanged: () => {},
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: longEmail },
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

afterEach(() => {
  cleanup();
  requestBooking.mockReset();
});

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
  pricePerHourCents: 0,
  cancellationTerms: 'Kostenlos bis 24 Stunden vorher.',
  houseRules: '',
  openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
};

describe('BookingRequestSection', () => {
  it('F-33 AK7: ungültiger Kontakt aus dem Konto (E-Mail mit 121+ Zeichen) zeigt eine Meldung und sendet nichts', () => {
    render(<BookingRequestSection venue={venue} />);
    fireEvent.change(screen.getByLabelText('Personen'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Anfrage senden' }));

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('Bitte eine E-Mail-Adresse oder Telefonnummer angeben.');
    expect(requestBooking).not.toHaveBeenCalled();
  });
});
