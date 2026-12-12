// @vitest-environment jsdom
// Komponententests „Verbindlich buchen“ und Einladungen unter „Meine Anfragen“ (F-73 AK4 bis AK7). Nur Datenzugriff und Hinweise sind ersetzt.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import { PaymentError } from '@/lib/payments/payment-error';
import type { BookingInfo, PaymentRecord, PaymentShare, ShareInvitation } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

// Stabile Verweise, sonst lädt die Oberfläche endlos neu.
const services = vi.hoisted(() => {
  const state = {
    requests: [] as unknown[],
    shares: [] as unknown[],
    payments: [] as unknown[],
    invitations: [] as unknown[],
    saveError: null as Error | null,
  };
  const startCheckout = vi.fn(async () => '/zahlung/rueckkehr?session_id=cs_test_tom');
  const saveShares = vi.fn(async (...args: unknown[]) => {
    if (state.saveError) throw state.saveError;
    return args[1];
  });
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      listShares: () => Promise.resolve(state.shares),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
      saveShares,
      listSharesForViewer: () => Promise.resolve(state.invitations),
    },
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null } as { id: string; displayName: string; email: null },
  };
  return { state, value, startCheckout, saveShares };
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
  services.state.saveError = null;
  services.saveShares.mockClear();
  services.startCheckout.mockClear();
  services.value.user = { id: 'lea', displayName: 'Lea', email: null };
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
const split: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const info: BookingInfo = { venueName: 'Halle Demo (Testdaten)', startsAt: leaBooking.startsAt, endsAt: leaBooking.endsAt, organizerName: 'Lea' };
const invitation: ShareInvitation = { bookingId: 'demo-anfrage-lea', share: split[1], booking: info };
const record = (payerId: string, id: string): PaymentRecord => ({ checkoutSessionId: id, bookingId: 'demo-anfrage-lea', payerId, amountCents: 2500 });

async function openAsLea(requests: BookingRequest[] = [leaBooking]) {
  services.state.requests = requests;
  render(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
}

async function startPaying() {
  fireEvent.click(await screen.findByRole('button', { name: 'Jetzt bezahlen' }));
}

describe('F-73 AK4: Bereich „Verbindlich buchen“', () => {
  it('F-73 AK4: Lea sieht die Wahl „Allein zahlen“ und „Mit Freunden“ sowie den bisherigen Zahlknopf', async () => {
    await openAsLea();
    await startPaying();
    expect(await screen.findByRole('heading', { name: 'Verbindlich buchen' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Allein zahlen' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Mit Freunden' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeTruthy();
  });

  it('F-73 AK4: „Mit Freunden“ zeigt Häkchen für Tom, Alex, Kim, Sam, Nora, Emi, nicht für Lea', async () => {
    await openAsLea();
    await startPaying();
    fireEvent.click(await screen.findByRole('radio', { name: 'Mit Freunden' }));
    expect(screen.getAllByRole('checkbox').map((box) => (box as HTMLInputElement).labels?.[0]?.textContent)).toEqual(['Tom', 'Alex', 'Kim', 'Sam', 'Nora', 'Emi']);
    expect(screen.getByRole('button', { name: 'Speichern' })).toBeTruthy();
  });

  it('F-73 AK4: Tom gewählt zeigt die Vorschau Lea 25 € und Tom 25 €, Speichern ruft saveShares mit Kurzinfo auf', async () => {
    await openAsLea();
    await startPaying();
    fireEvent.click(await screen.findByRole('radio', { name: 'Mit Freunden' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Tom' }));
    expect(screen.getByText('Lea: 25 €')).toBeTruthy();
    expect(screen.getByText('Tom: 25 €')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(services.saveShares).toHaveBeenCalledWith('demo-anfrage-lea', split, info));
  });
});

describe('F-73 AK5: Einladung bei Tom', () => {
  it('F-73 AK5: Tom sieht die Karte mit Anteil 25 € und dem Zahlknopf, Klick startet die Zahlung', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.invitations = [invitation];
    services.state.shares = split;
    render(<MyRequestsView />);
    expect(await screen.findByText('Einladung von Lea · Halle Demo (Testdaten) · Dein Anteil 25 €')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Jetzt bezahlen: 25 € (Testmodus)' }));
    await waitFor(() => expect(services.startCheckout).toHaveBeenCalledWith(expect.objectContaining({ bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 })));
  });

  it('F-73 AK5: nach der Zahlung steht „Bezahlt: 25 €“ und kein Knopf', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.invitations = [invitation];
    services.state.shares = split;
    services.state.payments = [record('tom', 'cs_test_tom')];
    render(<MyRequestsView />);
    expect(await screen.findByText('Bezahlt: 25 €')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Jetzt bezahlen/ })).toBeNull();
  });
});

describe('F-73 AK6: Stand und „Komplett bezahlt“', () => {
  it('F-73 AK6: Lea sieht „1 von 2 bezahlt“, solange nur Tom bezahlt hat', async () => {
    services.state.shares = split;
    services.state.payments = [record('tom', 'cs_test_tom')];
    await openAsLea();
    expect(await screen.findByText('1 von 2 bezahlt')).toBeTruthy();
    expect(screen.queryByText('Komplett bezahlt')).toBeNull();
  });

  it('F-73 AK6: haben beide bezahlt, steht bei Lea „Komplett bezahlt“', async () => {
    services.state.shares = split;
    services.state.payments = [record('tom', 'cs_test_tom'), record('lea', 'cs_test_lea')];
    await openAsLea();
    expect(await screen.findByText('Komplett bezahlt')).toBeTruthy();
  });

  it('F-73 AK6: haben beide bezahlt, steht bei Tom „Komplett bezahlt“', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.invitations = [invitation];
    services.state.shares = split;
    services.state.payments = [record('tom', 'cs_test_tom'), record('lea', 'cs_test_lea')];
    render(<MyRequestsView />);
    expect(await screen.findByText('Komplett bezahlt')).toBeTruthy();
  });

  it('F-73 AK6: bei Tom steht ohne Zahlung von Lea nicht „Komplett bezahlt“', async () => {
    services.value.user = { id: 'tom', displayName: 'Tom', email: null };
    services.state.invitations = [invitation];
    services.state.shares = split;
    services.state.payments = [record('tom', 'cs_test_tom')];
    render(<MyRequestsView />);
    expect(await screen.findByText('Bezahlt: 25 €')).toBeTruthy();
    expect(screen.queryByText('Komplett bezahlt')).toBeNull();
  });
});

describe('F-73 AK7: Fehler beim Aufteilen', () => {
  it('F-73 AK7: ohne gewählten Freund erscheint „Wähle mindestens eine Person.“ und nichts wird gespeichert', async () => {
    await openAsLea();
    await startPaying();
    fireEvent.click(await screen.findByRole('radio', { name: 'Mit Freunden' }));
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Wähle mindestens eine Person.');
    expect(services.saveShares).not.toHaveBeenCalled();
  });

  it('F-73 AK7: lehnt die Prüfung beim Speichern ab, steht ihre Meldung im Bereich', async () => {
    services.state.saveError = new PaymentError('Die Anteile ergeben 20 €, die Buchung kostet 50 €. Es fehlen 30 €.');
    await openAsLea();
    await startPaying();
    fireEvent.click(await screen.findByRole('radio', { name: 'Mit Freunden' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Tom' }));
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Die Anteile ergeben 20 €, die Buchung kostet 50 €. Es fehlen 30 €.');
  });
});
