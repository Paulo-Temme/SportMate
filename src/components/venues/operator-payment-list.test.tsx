// @vitest-environment jsdom
// Komponententest der Betreiberkarte: Liste „Zahlungen“ mit Namen, nie mit Kennungen oder E-Mails (F-78 AK6, NFR-7).
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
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
  contact: 'Telefon 0151 000000',
  guidePriceCents: 5000,
  status: 'confirmed',
  decidedAt: '2099-12-01T10:00:00.000Z',
  finalPriceCents: 5000,
};

describe('F-78 AK6: Betreiber sieht Namen, keine Kennungen', () => {
  it('F-78 AK6: Mia (Kennung u-17) zahlte 25 € um 18:32, die Liste nennt nur „Mia“', async () => {
    services.listPaymentStates.mockResolvedValue([
      { bookingId: 'demo-anfrage-lea', targetCents: 5000, paidCents: 2500, payments: [{ payerName: 'Mia', amountCents: 2500, paidAt: '2026-12-12T17:32:00.000Z' }] },
    ]);
    render(<OperatorRequests requests={[confirmed]} />);
    const list = await screen.findByRole('list', { name: 'Zahlungen' });
    expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Mia · 25 € · 12.12.2026, 18:32']);
    await waitFor(() => expect(screen.getByTestId('operator-request')).toBeTruthy());
    await act(async () => {});
    const text = screen.getByTestId('operator-request').textContent ?? '';
    expect(text).not.toContain('u-17');
    expect(text).not.toContain('@');
  });
});
