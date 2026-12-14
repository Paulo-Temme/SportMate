// @vitest-environment jsdom
// Komponententests der Betreiberkarte: Zahlungsstand mit Betrag (F-74 AK5, NFR-7).
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRequestView } from '@/lib/venues/venue-model';
import { OperatorRequests } from './operator-requests';

const services = vi.hoisted(() => ({ listPaymentStates: vi.fn() }));
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { decideRequest: vi.fn() },
    mode: 'local',
    checkout: { isEnabled: () => Promise.resolve(true) },
    payments: { listPaymentStatesForVenue: services.listPaymentStates },
    notifyDataChanged: vi.fn(),
    dataVersion: 0,
    authReady: true,
    user: { id: 'nora', displayName: 'Nora', email: null },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.listPaymentStates.mockReset();
});

const confirmed: OperatorRequestView = {
  id: 'demo-anfrage-lea',
  venueId: 'halle-demo',
  venueName: 'Halle Demo (Testdaten)',
  sport: 'Badminton',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  groupSize: 8,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  guidePriceCents: 5000,
  status: 'confirmed',
  decidedAt: '2099-12-01T10:00:00.000Z',
  finalPriceCents: 5000,
};

describe('F-74 AK5: Betreiberkarte nennt den Zahlungsstand mit Betrag', () => {
  it.each([
    [2500, 'Teilweise bezahlt: 25 € von 50 €'],
    [5000, 'Bezahlt: 50 €'],
    [0, 'Offen: 0 € von 50 €'],
  ])('F-74 AK5: gezahlt %i Cent ergibt „%s“', async (paidCents, text) => {
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'demo-anfrage-lea', targetCents: 5000, paidCents }]);
    render(<OperatorRequests requests={[confirmed]} />);
    await waitFor(() => expect(screen.getByText(text)).toBeTruthy());
  });

  it('F-74 AK5: die Karte enthält keine Konto-Kennungen (NFR-7)', async () => {
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'demo-anfrage-lea', targetCents: 5000, paidCents: 2500 }]);
    render(<OperatorRequests requests={[confirmed]} />);
    await waitFor(() => expect(screen.getByText('Teilweise bezahlt: 25 € von 50 €')).toBeTruthy());
    await act(async () => {});
    const text = screen.getByTestId('operator-request').textContent ?? '';
    expect(text).not.toContain('requesterId');
    expect(text).not.toMatch(/cs_test|payerId/);
  });
});
