// @vitest-environment jsdom
// Komponententest des Anfrageformulars: Fehler zur Kontaktangabe aus dem Konto muss sichtbar sein (F-33 AK7–AK10, REV-05).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bookingInputMessages } from '@/lib/venues/booking-validation';
import { VenueError } from '@/lib/venues/venue-error';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { BookingRequestSection } from './booking-request-form';

const requestBooking = vi.fn();
const mockUser: { current: { id: string; displayName: string; email: string } | null } = { current: null };
const longEmail = `${'a'.repeat(110)}@example.org`; // 122 Zeichen, über der Grenze von 120

// Nur Datenzugriff und Navigation werden ersetzt; das Formular selbst läuft echt.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { requestBooking },
    notifyDataChanged: () => {},
    authReady: true,
    user: mockUser.current,
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

afterEach(() => {
  mockUser.current = { id: 'lea', displayName: 'Lea', email: longEmail };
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

mockUser.current = { id: 'lea', displayName: 'Lea', email: longEmail };

const venueWithRules: Venue = {
  ...venue,
  houseRules: 'Nur Hallenschuhe mit heller Sohle. Halle nach der Nutzung besenrein verlassen.',
};
const referenceSentence = 'Die Hallenregeln stehen oben unter „Auf einen Blick“.';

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

  it('F-39 AK8: der Kasten über „Anfrage senden“ zeigt Stornobedingungen und den Verweis, nicht die Regeln im Volltext', () => {
    render(<BookingRequestSection venue={venueWithRules} />);
    expect(screen.getByText('Kostenlos bis 24 Stunden vorher.')).toBeTruthy();
    expect(screen.getByText(referenceSentence)).toBeTruthy();
    expect(screen.queryByText(/Nur Hallenschuhe/)).toBeNull();
    expect(screen.queryByText(/besenrein/)).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' })).toBeTruthy();
  });

  it('F-39 AK8: Gäste sehen denselben Kasten mit Verweis statt Regeltext', () => {
    mockUser.current = null;
    render(<BookingRequestSection venue={venueWithRules} />);
    expect(screen.getByText('Kostenlos bis 24 Stunden vorher.')).toBeTruthy();
    expect(screen.getByText(referenceSentence)).toBeTruthy();
    expect(screen.queryByText(/Nur Hallenschuhe/)).toBeNull();
    expect(screen.getByText('Zum Anfragen bitte anmelden.')).toBeTruthy();
  });

  it('F-75 AK4: die Meldung zur doppelten Anfrage steht am Formular, die Eingaben bleiben erhalten', async () => {
    mockUser.current = { id: 'lea', displayName: 'Lea', email: 'lea@example.org' };
    requestBooking.mockRejectedValue(new VenueError(bookingInputMessages.duplicateRequest, 'startsAt'));
    render(<BookingRequestSection venue={venue} />);
    fireEvent.change(screen.getByLabelText('Personen'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Anfrage senden' }));
    expect(await screen.findByText('Diese Anfrage hast du schon gestellt.')).toBeTruthy();
    expect((screen.getByLabelText('Personen') as HTMLInputElement).value).toBe('10');
    expect((screen.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }) as HTMLInputElement).checked).toBe(true);
  });
});
