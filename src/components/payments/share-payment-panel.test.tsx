// @vitest-environment jsdom
// Komponententests: eigener Hallenanteil unter „Meine Treffen“ und im Treffen-Detail, Stand „x von y bezahlt“ unter „Meine Anfragen“ (F-67 AK11, AK12).
// Nur Datenzugriff, Hinweise und Navigation sind ersetzt; Tom und Lea sind die Demo-Personen mit der Aufteilung lea 2500, tom 2500.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildViewerEvent } from '@/components/test-support/sample-viewer-event';
import { EventDetail } from '@/components/event/event-detail';
import { MyEventsView } from '@/components/my-events/my-events-view';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentRecord, PaymentShare } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

// Stabile Verweise, sonst laden die Oberflächen endlos neu.
const services = vi.hoisted(() => {
  const state = {
    viewerId: 'tom',
    stripeEnabled: true,
    shares: [] as unknown[],
    payments: [] as unknown[],
    requests: [] as unknown[],
    event: null as unknown,
  };
  const startCheckout = vi.fn(async () => '/zahlung/rueckkehr?session_id=cs_test_tom');
  const forBooking = (bookingId: string) => (bookingId === 'demo-anfrage-lea' ? state.payments : []);
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: {
      listEvents: () => Promise.resolve(state.event ? [state.event] : []),
      getEvent: () => Promise.resolve(state.event),
      listParticipants: () =>
        Promise.resolve([
          { userId: 'lea', displayName: 'Lea', isOrganizer: true },
          { userId: 'tom', displayName: 'Tom', isOrganizer: false },
        ]),
      joinEvent: vi.fn(),
      leaveEvent: vi.fn(),
      cancelEvent: vi.fn(),
    },
    payments: {
      listPayments: (bookingId: string) => Promise.resolve(forBooking(bookingId)),
      listPaymentsForBookings: (bookingIds: readonly string[]) => Promise.resolve(bookingIds.flatMap((id) => forBooking(id))),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
      listShares: () => Promise.resolve(state.shares),
      saveShares: (_bookingId: string, shares: unknown) => Promise.resolve(shares),
      recordPayment: (payment: unknown) => Promise.resolve(payment),
    },
    checkout: { isEnabled: () => Promise.resolve(state.stripeEnabled), startCheckout },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'tom', displayName: 'Tom', email: null },
  };
  return { state, value, startCheckout };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
}));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.stripeEnabled = true;
  services.state.shares = [];
  services.state.payments = [];
  services.state.requests = [];
  services.state.event = null;
  services.startCheckout.mockClear();
  services.value.user = { id: 'tom', displayName: 'Tom', email: null };
});

const split: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const tomPayment: PaymentRecord = { checkoutSessionId: 'cs_test_tom', bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 };

// Beginn weit in der Zukunft, damit die Echtzeituhr der Oberfläche das Bezahlen nicht sperrt.
const demoMeeting = buildViewerEvent({
  id: 'demo-badminton-halle-testdaten',
  title: 'Badminton in der Halle (Testdaten)',
  bookingId: 'demo-anfrage-lea',
  organizerId: 'lea',
  organizerName: 'Lea',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  isViewerParticipant: true,
  participantCount: 2,
});

const leaBooking: BookingRequest = {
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

async function showMyEventsAsTom() {
  services.state.event = demoMeeting;
  render(<MyEventsView />);
  await screen.findByRole('heading', { name: 'Badminton in der Halle (Testdaten)', level: 3 }).catch(() => screen.findByText('Badminton in der Halle (Testdaten)'));
  await act(async () => {});
}

async function showDetailAsTom() {
  services.state.event = demoMeeting;
  render(<EventDetail eventId="demo-badminton-halle-testdaten" now={new Date('2099-12-01T10:00:00Z')} />);
  await screen.findAllByText('Badminton in der Halle (Testdaten)');
  await act(async () => {});
}

describe('F-67 AK11: eigener Anteil unter „Meine Treffen“ und im Treffen-Detail', () => {
  it('F-67 AK11: die Karte zeigt Tom „Dein Hallenanteil: 25 € offen“', async () => {
    services.state.shares = split;
    await showMyEventsAsTom();
    expect(await screen.findByText('Dein Hallenanteil: 25 € offen')).toBeTruthy();
  });

  it('F-67 AK11: das Detail zeigt „Anteil bezahlen: 25 € (Testmodus)“ mit dem Hinweis zur Testzahlung', async () => {
    services.state.shares = split;
    await showDetailAsTom();
    expect(await screen.findByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' })).toBeTruthy();
    expect(screen.getByText('Testzahlung über Stripe – es wird kein echtes Geld abgebucht.')).toBeTruthy();
  });

  it('F-67 AK5: der Klick startet den Checkout für Toms Anteil mit payerId tom und bookingId demo-anfrage-lea', async () => {
    services.state.shares = split;
    await showDetailAsTom();
    fireEvent.click(await screen.findByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' }));
    await waitFor(() => expect(services.startCheckout).toHaveBeenCalledTimes(1));
    expect(services.startCheckout).toHaveBeenCalledWith(expect.objectContaining({ bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 }));
  });

  it('F-67 AK11: nach Toms Zahlung steht auf der Karte und im Detail „Dein Hallenanteil: bezahlt“ und es gibt keinen Knopf', async () => {
    services.state.shares = split;
    services.state.payments = [tomPayment];
    await showMyEventsAsTom();
    expect(await screen.findByText('Dein Hallenanteil: bezahlt')).toBeTruthy();
    cleanup();
    await showDetailAsTom();
    expect(await screen.findByText('Dein Hallenanteil: bezahlt')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Anteil bezahlen/ })).toBeNull();
  });

  it('F-67 AK11: ohne Aufteilung erscheint weder Anteil noch Knopf (Karte und Detail)', async () => {
    await showMyEventsAsTom();
    expect(screen.queryByText(/Dein Hallenanteil/)).toBeNull();
    cleanup();
    await showDetailAsTom();
    expect(screen.queryByText(/Dein Hallenanteil/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Anteil bezahlen/ })).toBeNull();
  });

  it('F-67 AK11: bei ausgeschalteter Zahlung erscheint weder Anteil noch Knopf, auch mit Aufteilung', async () => {
    services.state.stripeEnabled = false;
    services.state.shares = split;
    await showMyEventsAsTom();
    expect(screen.queryByText(/Dein Hallenanteil/)).toBeNull();
    cleanup();
    await showDetailAsTom();
    expect(screen.queryByRole('button', { name: /Anteil bezahlen/ })).toBeNull();
  });

  it('F-67 Q1: Tom sieht den Gesamtstand „von 2 bezahlt“ nirgends', async () => {
    services.state.shares = split;
    services.state.payments = [tomPayment];
    await showMyEventsAsTom();
    await screen.findByText('Dein Hallenanteil: bezahlt');
    expect(document.body.textContent ?? '').not.toMatch(/von 2 bezahlt/);
    cleanup();
    await showDetailAsTom();
    await screen.findByText('Dein Hallenanteil: bezahlt');
    expect(document.body.textContent ?? '').not.toMatch(/von 2 bezahlt/);
  });
});

describe('F-67 AK12: Stand „x von y bezahlt“ für die organisierende Person', () => {
  async function showMyRequestsAsLea() {
    services.value.user = { id: 'lea', displayName: 'Lea', email: null };
    services.state.requests = [leaBooking];
    services.state.event = { ...demoMeeting, isViewerOrganizer: true };
    render(<MyRequestsView />);
    await screen.findByText('Halle Demo (Testdaten)');
    await act(async () => {});
  }

  it('F-67 AK12: bei Toms Zahlung zeigt Leas Zeile „1 von 2 bezahlt“ und ihren eigenen Knopf „Anteil bezahlen: 25 € (Testmodus)“', async () => {
    services.state.shares = split;
    services.state.payments = [tomPayment];
    await showMyRequestsAsLea();
    expect(await screen.findByText('1 von 2 bezahlt')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' })).toBeTruthy();
  });

  it('F-67 AK12: ohne Zahlung steht „0 von 2 bezahlt“', async () => {
    services.state.shares = split;
    await showMyRequestsAsLea();
    expect(await screen.findByText('0 von 2 bezahlt')).toBeTruthy();
  });

  it('F-67 AK12: ohne Aufteilung gibt es keinen Stand „x von y bezahlt“', async () => {
    await showMyRequestsAsLea();
    await screen.findByRole('button', { name: /Halle bezahlen|Kosten aufteilen/ }).catch(() => undefined);
    expect(document.body.textContent ?? '').not.toMatch(/von \d+ bezahlt/);
  });
});
