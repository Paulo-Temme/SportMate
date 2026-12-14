// @vitest-environment jsdom
// Komponententests: Zahlungsliste unter „Meine Anfragen“ und in der Einladungskarte (F-78 AK4, AK5).
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InvitationCards } from '@/components/payments/invitation-cards';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentRecord, PaymentShare, ShareInvitation } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

const shares: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const leaPaid: PaymentRecord = { checkoutSessionId: 'cs_test_lea', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 2500, paidAt: '2026-12-12T17:32:00.000Z', payerName: 'Lea' };
const tomPaid: PaymentRecord = { ...leaPaid, checkoutSessionId: 'cs_test_tom', payerId: 'tom', payerName: 'Tom' };

const services = vi.hoisted(() => {
  const state = { payments: [] as unknown[], requests: [] as unknown[] };
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      listPaymentsForBookings: () => Promise.resolve(state.payments),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      listShares: () => Promise.resolve([]),
    },
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout: vi.fn() },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null as string | null },
  };
  return { state, value };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => '/' }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.payments = [];
  services.state.requests = [];
});

const booking: BookingRequest = {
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
  requesterId: 'lea',
  decidedAt: '2099-12-01T10:00:00.000Z',
  finalPriceCents: 5000,
};

describe('F-78 AK4: Liste „Zahlungen“ unter „Meine Anfragen“', () => {
  it('F-78 AK4: Lea zahlte 25 €, die Liste zeigt Lea bezahlt mit Zeitpunkt und Tom offen', async () => {
    services.state.requests = [booking];
    services.state.payments = [leaPaid];
    vi.spyOn(services.value.payments, 'listShares').mockResolvedValue(shares as never[]);
    render(<MyRequestsView />);
    const list = await screen.findByRole('list', { name: 'Zahlungen' });
    await act(async () => {});
    const items = within(list).getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toEqual(['Lea · 25 € · Bezahlt · 12.12.2026, 18:32', 'Tom · 25 € · Offen']);
  });
});

describe('F-78 AK5: Eingeladene sehen nur die eigene Zeile', () => {
  it('F-78 AK5: Tom sieht Betrag, Status und Zeitpunkt, keine Zeile von Lea', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.payments = [leaPaid, tomPaid];
    vi.spyOn(services.value.payments, 'listShares').mockResolvedValue(shares as never[]);
    const invitation: ShareInvitation = {
      bookingId: 'demo-anfrage-lea',
      share: shares[1],
      booking: { venueName: 'Halle Demo (Testdaten)', startsAt: '2099-12-11T17:00:00.000Z', endsAt: '2099-12-11T19:00:00.000Z', organizerName: 'Lea' },
    };
    render(<InvitationCards invitations={[invitation]} />);
    const list = await screen.findByRole('list', { name: 'Zahlungen' });
    const items = within(list).getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toEqual(['25 € · Bezahlt · 12.12.2026, 18:32']);
    services.value.user = { id: 'lea', displayName: 'Lea', email: null };
  });
});
