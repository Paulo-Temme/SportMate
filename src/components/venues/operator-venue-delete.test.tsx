// @vitest-environment jsdom
// Komponententests „Halle löschen“ auf der Hallenkarte im Betreiberbereich (F-77).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Venue } from '@/lib/venues/venue-model';
import { OperatorVenueCard } from './operator-venue-card';

const services = vi.hoisted(() => ({
  deleteVenue: vi.fn(),
  showToast: vi.fn(),
  notifyDataChanged: vi.fn(),
  supported: true,
}));
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: services.supported ? { deleteVenue: services.deleteVenue } : {},
    notifyDataChanged: services.notifyDataChanged,
    dataVersion: 0,
    authReady: true,
    user: { id: 'nora', displayName: 'Nora', email: null },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => services.showToast }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.deleteVenue.mockReset();
  services.showToast.mockReset();
  services.notifyDataChanged.mockReset();
  services.supported = true;
});

const venue: Venue = {
  id: 'siss',
  operatorId: 'nora',
  operatorName: 'Nora',
  isDemo: false,
  isViewerOperator: true,
  name: 'Siss',
  address: 'Flensburg',
  latitude: 54.78,
  longitude: 9.43,
  sports: ['Volleyball'],
  equipment: [],
  capacity: 44,
  pricePerHourCents: 1200,
  cancellationTerms: '',
  houseRules: '',
  openingHours: [],
};

function openDialog() {
  render(<OperatorVenueCard venue={venue} openRequests={0} />);
  fireEvent.click(screen.getByRole('button', { name: /Halle löschen/ }));
  return screen.getByRole('dialog', { name: 'Halle wirklich löschen?' });
}

describe('F-77: Halle löschen in der Oberfläche', () => {
  it('F-77 AK5: Rückfrage mit Fokus im Dialog, Bestätigen ruft deleteVenue und zeigt „Halle gelöscht“', async () => {
    services.deleteVenue.mockResolvedValue(undefined);
    const dialog = openDialog();
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Löschen' }));
    await waitFor(() => expect(services.deleteVenue).toHaveBeenCalledWith('siss'));
    await waitFor(() => expect(services.showToast).toHaveBeenCalledWith('Halle gelöscht'));
    expect(services.notifyDataChanged).toHaveBeenCalled();
  });

  it('F-77 AK5: Abbrechen und Escape schließen den Dialog ohne Aufruf', () => {
    const dialog = openDialog();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    openDialog();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(services.deleteVenue).not.toHaveBeenCalled();
    expect(services.showToast).not.toHaveBeenCalled();
  });

  it('F-77 AK5: bei einem Fehler steht die Meldung im Dialog und der Dialog bleibt offen', async () => {
    services.deleteVenue.mockRejectedValue(new Error('Diese Halle hat noch offene oder bestätigte Anfragen.'));
    const dialog = openDialog();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Löschen' }));
    expect((await within(dialog).findByRole('alert')).textContent).toBe('Diese Halle hat noch offene oder bestätigte Anfragen.');
    expect(services.showToast).not.toHaveBeenCalled();
  });

  it('F-77 AK6: ohne deleteVenue (Supabase-Modus) gibt es keinen Knopf „Halle löschen“', () => {
    services.supported = false;
    render(<OperatorVenueCard venue={venue} openRequests={0} />);
    expect(screen.getByRole('link', { name: /bearbeiten/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Halle löschen/ })).toBeNull();
  });
});
