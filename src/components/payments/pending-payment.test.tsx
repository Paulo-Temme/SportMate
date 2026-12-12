// @vitest-environment jsdom
// Komponententests: laufende Zahlung sperrt jeden Zahlknopf, „Zahlung prüfen“, Merkzettel vor der Weiterleitung, Abbruch (F-79 AK6 bis AK9).
// Ersetzt sind nur Stripe-Abfragen, Anfragen, Treffen, Hinweise und Navigation; der Zahlungsspeicher ist der echte lokale.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EventDetail } from '@/components/event/event-detail';
import { InvitationCards } from '@/components/payments/invitation-cards';
import { buildViewerEvent } from '@/components/test-support/sample-viewer-event';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import { createMemoryStorage } from '@/lib/data/key-value-storage';
import { LocalPaymentRepository } from '@/lib/data/local-payment-repository';
import type { CheckoutIntent } from '@/lib/payments/checkout-intent';
import { PaymentError } from '@/lib/payments/payment-error';
import type { PaymentShare, ShareInvitation } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

const services = vi.hoisted(() => {
  const state = {
    requests: [] as unknown[],
    event: null as unknown,
    shares: [] as unknown[],
    query: '',
    session: null as unknown,
    sessionError: null as unknown,
    startError: null as unknown,
    rerender: () => {},
  };
  const startCheckout = vi.fn();
  const fetchSession = vi.fn();
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: {
      listEvents: () => Promise.resolve(state.event ? [state.event] : []),
      getEvent: () => Promise.resolve(state.event),
      listParticipants: () => Promise.resolve([]),
      joinEvent: vi.fn(),
      leaveEvent: vi.fn(),
      cancelEvent: vi.fn(),
    },
    payments: null as unknown,
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout, fetchSession },
    mode: 'local' as const,
    notifyDataChanged: () => {
      value.dataVersion += 1;
      state.rerender();
    },
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  };
  return { state, value, startCheckout, fetchSession };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(services.state.query),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
}));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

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
const split: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const invitation: ShareInvitation = {
  bookingId: 'demo-anfrage-lea',
  share: split[1],
  booking: { venueName: 'Halle Demo (Testdaten)', startsAt: leaBooking.startsAt, endsAt: leaBooking.endsAt, organizerName: 'Lea' },
};
const demoMeeting = buildViewerEvent({
  id: 'demo-badminton-halle-testdaten',
  title: 'Badminton in der Halle (Testdaten)',
  bookingId: 'demo-anfrage-lea',
  organizerId: 'lea',
  organizerName: 'Lea',
  startsAt: leaBooking.startsAt,
  endsAt: leaBooking.endsAt,
  isViewerParticipant: true,
  participantCount: 2,
});

function freshIntent(payerId: string, amountCents: number, sessionId = `cs_test_${payerId}`): CheckoutIntent {
  return {
    sessionId,
    bookingId: 'demo-anfrage-lea',
    payerId,
    amountCents,
    venueName: 'Halle Demo (Testdaten)',
    startsAt: leaBooking.startsAt,
    endsAt: leaBooking.endsAt,
    createdAt: new Date().toISOString(),
  };
}

let repository: LocalPaymentRepository;
let order: string[];
const assign = vi.fn();

beforeEach(() => {
  repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
  order = [];
  const delegating = {
    listPayments: (bookingId: string) => repository.listPayments(bookingId),
    recordPayment: (payment: Parameters<typeof repository.recordPayment>[0]) => repository.recordPayment(payment),
    getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
    savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
    listShares: () => Promise.resolve(services.state.shares),
    listSharesForViewer: () => Promise.resolve([]),
    listIntents: () => repository.listIntents(),
    removeIntent: (sessionId: string) => repository.removeIntent(sessionId),
    saveIntent: async (intent: CheckoutIntent) => {
      order.push('merkzettel');
      return repository.saveIntent(intent);
    },
  };
  services.value.payments = delegating;
  services.value.user = { id: 'lea', displayName: 'Lea', email: null };
  services.value.dataVersion = 0;
  services.state.requests = [leaBooking];
  services.state.event = null;
  services.state.shares = [];
  services.state.query = '';
  services.startCheckout.mockReset();
  services.fetchSession.mockReset();
  assign.mockReset();
  assign.mockImplementation(() => order.push('weiterleitung'));
  vi.stubGlobal('location', { assign });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function showMyRequests() {
  const view = render(<MyRequestsView />);
  services.state.rerender = () => view.rerender(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
  return view;
}

describe('F-79 AK6: laufende Zahlung sperrt jeden Zahlknopf', () => {
  it('F-79 AK6: „Meine Anfragen“ zeigt statt des Zahlknopfs „Zahlung läuft noch.“ und „Zahlung prüfen“', async () => {
    await repository.saveIntent(freshIntent('lea', 5000));
    await showMyRequests();
    expect(await screen.findByText('Zahlung läuft noch.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Zahlung prüfen' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Jetzt bezahlen' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });

  it('F-79 AK6: der Merkzettel einer anderen Person sperrt Lea nicht', async () => {
    await repository.saveIntent(freshIntent('tom', 2500));
    await showMyRequests();
    expect(screen.getByRole('button', { name: 'Jetzt bezahlen' })).toBeTruthy();
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
  });

  it('F-79 AK6: ein 30 Minuten alter Merkzettel sperrt nicht mehr', async () => {
    await repository.saveIntent({ ...freshIntent('lea', 5000), createdAt: new Date(Date.now() - 31 * 60 * 1000).toISOString() });
    await showMyRequests();
    expect(screen.getByRole('button', { name: 'Jetzt bezahlen' })).toBeTruthy();
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
  });

  it('F-79 AK6: die Einladungskarte zeigt für Tom „Zahlung läuft noch.“ und „Zahlung prüfen“ statt des Zahlknopfs', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.shares = split;
    await repository.saveIntent(freshIntent('tom', 2500));
    render(<InvitationCards invitations={[invitation]} />);
    expect(await screen.findByText('Zahlung läuft noch.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Zahlung prüfen' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Jetzt bezahlen/ })).toBeNull();
  });

  it('F-79 AK6: ohne Merkzettel zeigt die Einladungskarte den Zahlknopf', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.shares = split;
    render(<InvitationCards invitations={[invitation]} />);
    expect(await screen.findByRole('button', { name: /Jetzt bezahlen/ })).toBeTruthy();
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
  });

  it('F-79 AK6: der Anteil im Treffen-Detail zeigt für Tom „Zahlung läuft noch.“ und „Zahlung prüfen“', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.shares = split;
    services.state.event = demoMeeting;
    await repository.saveIntent(freshIntent('tom', 2500));
    render(<EventDetail eventId="demo-badminton-halle-testdaten" now={new Date('2099-12-01T10:00:00Z')} />);
    expect(await screen.findByText('Zahlung läuft noch.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Zahlung prüfen' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Anteil bezahlen/ })).toBeNull();
  });
});

describe('F-79 AK7: „Zahlung prüfen“', () => {
  it('F-79 AK7: mit bezahlter Session wird verbucht, der Merkzettel gelöscht und „Bezahlt: 50 €“ gezeigt', async () => {
    await repository.saveIntent(freshIntent('lea', 5000, 'cs_test_lea'));
    services.fetchSession.mockResolvedValue({ sessionId: 'cs_test_lea', paid: true, amountCents: 5000, bookingId: 'demo-anfrage-lea', payerId: 'lea' });
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Zahlung prüfen' }));
    expect(await screen.findByText('Bezahlt: 50 €')).toBeTruthy();
    expect(await repository.listPayments('demo-anfrage-lea')).toHaveLength(1);
    expect(await repository.listIntents()).toEqual([]);
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
  });

  it('F-79 AK7: mit unbezahlter Session wird der Merkzettel gelöscht und der Zahlknopf ist wieder da', async () => {
    await repository.saveIntent(freshIntent('lea', 5000, 'cs_test_lea'));
    services.fetchSession.mockResolvedValue({ sessionId: 'cs_test_lea', paid: false, amountCents: 5000, bookingId: 'demo-anfrage-lea', payerId: 'lea' });
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Zahlung prüfen' }));
    expect(await screen.findByRole('button', { name: 'Jetzt bezahlen' })).toBeTruthy();
    expect(await repository.listIntents()).toEqual([]);
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([]);
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
  });

  it('F-79 AK7: mit unbekannter Session wird der Merkzettel gelöscht und der Zahlknopf ist wieder da', async () => {
    await repository.saveIntent(freshIntent('lea', 5000, 'cs_test_lea'));
    services.fetchSession.mockRejectedValue(new PaymentError('Zahlung nicht gefunden.'));
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Zahlung prüfen' }));
    expect(await screen.findByRole('button', { name: 'Jetzt bezahlen' })).toBeTruthy();
    expect(await repository.listIntents()).toEqual([]);
  });

  it('F-79 AK7: ist Stripe nicht erreichbar, bleibt der Merkzettel und die Sperre, mit Fehlermeldung', async () => {
    await repository.saveIntent(freshIntent('lea', 5000, 'cs_test_lea'));
    services.fetchSession.mockRejectedValue(new PaymentError('Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen.'));
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Zahlung prüfen' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(await repository.listIntents()).toHaveLength(1);
    expect(screen.getByText('Zahlung läuft noch.')).toBeTruthy();
  });
});

describe('F-79 AK8: Merkzettel vor der Weiterleitung', () => {
  async function startPaying() {
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Jetzt bezahlen' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' }));
  }

  it('F-79 AK8: Reihenfolge Session anlegen, Merkzettel speichern, zu Stripe weiterleiten', async () => {
    services.startCheckout.mockImplementation(async () => {
      order.push('session');
      return 'https://checkout.stripe.com/c/pay/cs_test_neu#abc';
    });
    await startPaying();
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/cs_test_neu#abc'));
    expect(order).toEqual(['session', 'merkzettel', 'weiterleitung']);
    expect(await repository.listIntents()).toEqual([
      {
        sessionId: 'cs_test_neu',
        bookingId: 'demo-anfrage-lea',
        payerId: 'lea',
        amountCents: 5000,
        venueName: 'Halle Demo (Testdaten)',
        startsAt: leaBooking.startsAt,
        endsAt: leaBooking.endsAt,
        createdAt: expect.any(String),
      },
    ]);
  });

  it('F-79 AK8: schlägt das Anlegen der Session fehl, wird nichts gespeichert und nicht weitergeleitet', async () => {
    services.startCheckout.mockRejectedValue(new PaymentError('Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen.'));
    await startPaying();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(await repository.listIntents()).toEqual([]);
    expect(assign).not.toHaveBeenCalled();
  });
});

describe('F-79 AK9: Abbruch auf der Stripe-Seite', () => {
  it('F-79 AK9: `?zahlung=abgebrochen` löscht den Merkzettel, der Zahlknopf ist wieder frei', async () => {
    services.state.query = 'zahlung=abgebrochen';
    await repository.saveIntent(freshIntent('lea', 5000));
    await showMyRequests();
    expect(screen.getByText('Zahlung abgebrochen – es wurde nichts abgebucht.')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Jetzt bezahlen' })).toBeTruthy();
    expect(screen.queryByText('Zahlung läuft noch.')).toBeNull();
    expect(await repository.listIntents()).toEqual([]);
  });

  it('F-79 AK9: ohne Abbruch bleibt der Merkzettel erhalten', async () => {
    await repository.saveIntent(freshIntent('lea', 5000));
    await showMyRequests();
    expect(await repository.listIntents()).toHaveLength(1);
  });
});
