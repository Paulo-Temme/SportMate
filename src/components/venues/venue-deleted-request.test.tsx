// @vitest-environment jsdom
// Komponententests: Anfragen und Einladungen zu einer gelöschten Halle unter „Meine Anfragen“ (F-77 AK2a, AK2c).
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentRecord, PaymentShare, ShareInvitation } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

const services = vi.hoisted(() => {
  const state = { requests: [] as unknown[], shares: [] as unknown[], payments: [] as unknown[], invitations: [] as unknown[] };
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      listShares: () => Promise.resolve(state.shares),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      listSharesForViewer: () => Promise.resolve(state.invitations),
    },
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout: vi.fn() },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'tom', displayName: 'Tom', email: null },
  };
  return { state, value };
});
vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.requests = [];
  services.state.shares = [];
  services.state.payments = [];
  services.state.invitations = [];
});

const deleted: BookingRequest = {
  id: 'anfrage-tom',
  venueId: 'halle-weg',
  venueName: 'Halle Weg',
  sport: 'Badminton',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  groupSize: 8,
  responsibleName: 'Tom',
  contact: 'tom@example.org',
  guidePriceCents: 5000,
  status: 'cancelled',
  cancelReason: 'venue_deleted',
  requesterId: 'tom',
  decidedAt: null,
  finalPriceCents: 5000,
};
const record: PaymentRecord = { checkoutSessionId: 'cs_test_tom', bookingId: 'anfrage-tom', payerId: 'tom', amountCents: 5000 };
const refundHint = 'Bereits gezahlte Beträge bitte im Stripe-Dashboard erstatten (Testmodus).';

async function open() {
  render(<MyRequestsView />);
  await act(async () => {});
}

describe('F-77 AK2a: Anfrage zu gelöschter Halle', () => {
  it('F-77 AK2a: zeigt „Storniert – Halle wurde gelöscht“ mit Hallennamen, ohne Zahl- und Stornieren-Knopf', async () => {
    services.state.requests = [deleted];
    await open();
    expect(await screen.findByText('Storniert – Halle wurde gelöscht')).toBeTruthy();
    expect(screen.getByText('Halle Weg')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /bezahlen/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Stornieren' })).toBeNull();
    expect(screen.queryByText(refundHint)).toBeNull();
  });

  it('F-77 AK2a: mit vorhandener Zahlung steht zusätzlich der Erstattungshinweis', async () => {
    services.state.requests = [deleted];
    services.state.payments = [record];
    await open();
    expect(await screen.findByText(refundHint)).toBeTruthy();
  });
});

describe('F-77 AK2c: Einladung zu gelöschter Halle', () => {
  const share: PaymentShare = { userId: 'tom', displayName: 'Tom', amountCents: 2500 };
  const invitation: ShareInvitation = {
    bookingId: 'anfrage-lea',
    share,
    cancelReason: 'venue_deleted',
    booking: { venueName: 'Halle Weg', startsAt: '2099-12-11T17:00:00.000Z', endsAt: '2099-12-11T19:00:00.000Z', organizerName: 'Lea' },
  };

  it('F-77 AK2c: die Einladungskarte zeigt „Storniert – Halle wurde gelöscht“ und keinen Zahlknopf', async () => {
    services.state.invitations = [invitation];
    services.state.shares = [share];
    await open();
    const card = await screen.findByTestId('booking-invitation');
    expect(card.textContent).toContain('Storniert – Halle wurde gelöscht');
    expect(screen.queryByRole('button', { name: /bezahlen/ })).toBeNull();
  });
});
