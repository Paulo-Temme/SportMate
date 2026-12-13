// @vitest-environment jsdom
// Komponententest der Betreiberkarte: Farbton des Zahlungsstands und Preiszeilen (F-82 AK2, AK3).
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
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
  id: 'anfrage-1',
  venueId: 'halle-demo',
  venueName: 'Halle Demo (Testdaten)',
  sport: 'Badminton',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  groupSize: 2,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  guidePriceCents: 6000,
  status: 'confirmed',
  decidedAt: '2099-12-01T10:00:00.000Z',
  finalPriceCents: 12000,
};

describe('F-82 AK2: Zahlungs-Schilder tragen einen Farbton', () => {
  it.each([
    [12000, 'ok'],
    [6000, 'warn'],
    [0, 'info'],
  ])('F-82 AK2: gezahlt %i Cent von 120 € ergibt Ton %s', async (paidCents, tone) => {
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'anfrage-1', targetCents: 12000, paidCents }]);
    render(<OperatorRequests requests={[confirmed]} />);
    await waitFor(() => expect(screen.getByTestId('payment-state').getAttribute('data-tone')).toBe(tone));
    expect(screen.getByTestId('payment-amount').getAttribute('data-tone')).toBe(tone);
  });
});

describe('F-82 AK3: Preiszeilen mit Label und Wert', () => {
  it('F-82 AK3: Richtpreis und Endpreis haben Label und Wert in getrennten Elementen', async () => {
    services.listPaymentStates.mockResolvedValue([]);
    render(<OperatorRequests requests={[confirmed]} />);
    const card = await screen.findByTestId('operator-request');
    const guide = within(card).getByText('Richtpreis');
    expect(guide.nextElementSibling?.textContent).toBe('60 €');
    const final = within(card).getByText('Endpreis');
    expect(final.nextElementSibling?.textContent).toBe('120 €');
  });
});
