// @vitest-environment jsdom
// Komponententests von „Meine Anfragen“ mit Zahlbereich (F-64 AK3, AK4, AK23, AK24). Nur Datenzugriff und Hinweise sind ersetzt.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentRecord } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

// Der Ersatz liefert bei jedem Aufruf dieselben Objekte (stabile Verweise), sonst lädt die Oberfläche endlos neu.
const services = vi.hoisted(() => {
  const state = { requests: [] as unknown[], payments: [] as unknown[], mode: 'local' as 'local' | 'supabase', stripeEnabled: true };
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      listShares: () => Promise.resolve([]),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
    },
    checkout: { isEnabled: () => Promise.resolve(state.stripeEnabled), startCheckout: () => Promise.resolve('') },
    mode: 'local' as 'local' | 'supabase',
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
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
  services.state.payments = [];
  services.state.stripeEnabled = true;
  services.value.mode = 'local';
});

// Beginn weit in der Zukunft, damit die Echtzeituhr der Oberfläche das Bezahlen nicht sperrt.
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

async function startPaying() {
  fireEvent.click(await screen.findByRole('button', { name: 'Jetzt bezahlen' }));
}

async function showMyRequests(requests: BookingRequest[]) {
  services.state.requests = requests;
  render(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
}

describe('F-64 AK3 und AK4: Zahlbereich nur, wenn Bezahlen angeboten wird', () => {
  it('F-64 AK3: Stripe aus – die Seite enthält weder „bezahlen“ noch „Testmodus“ noch „Bezahlt“', async () => {
    services.state.stripeEnabled = false;
    await showMyRequests([leaBooking]);
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/bezahlen/i);
    expect(text).not.toContain('Testmodus');
    expect(text).not.toContain('Bezahlt');
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });

  it('F-64 AK4: Supabase-Modus mit enabled: true – kein Zahlbereich', async () => {
    services.value.mode = 'supabase';
    services.state.stripeEnabled = true;
    await showMyRequests([leaBooking]);
    expect(document.body.textContent ?? '').not.toMatch(/bezahlen|Testmodus|Bezahlt/i);
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });
});

describe('F-64 AK23 und AK24: Zahlbereich in der Zeile', () => {
  it('F-64 AK23: bestätigte Buchung zeigt „Halle bezahlen: 50 € (Testmodus)“ und den Hinweis', async () => {
    await showMyRequests([leaBooking]);
    await startPaying();
    expect(await screen.findByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeTruthy();
    expect(screen.getByText('Testzahlung über Stripe – es wird kein echtes Geld abgebucht.')).toBeTruthy();
  });

  it('F-64 AK23: der Knopf zeigt den Endpreis 45 €, nicht den Richtpreis', async () => {
    await showMyRequests([{ ...leaBooking, finalPriceCents: 4500 }]);
    await startPaying();
    expect(await screen.findByRole('button', { name: 'Halle bezahlen: 45 € (Testmodus)' })).toBeTruthy();
  });

  it.each(['requested', 'declined', 'cancelled'] as const)('F-64 AK23: Status %s zeigt keinen Knopf', async (status) => {
    await showMyRequests([{ ...leaBooking, status }]);
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
    expect(screen.queryByText('Testzahlung über Stripe – es wird kein echtes Geld abgebucht.')).toBeNull();
  });

  it('F-64 AK24: bestätigte Buchung ohne Endpreis zeigt den Hinweis und keinen Knopf', async () => {
    await showMyRequests([{ ...leaBooking, finalPriceCents: null }]);
    expect(await screen.findByText('Der Betreiber hat noch keinen Endpreis festgelegt.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });

  it('F-64 AK25: bereits verbuchte Zahlung zeigt „Bezahlt: 50 €“ statt des Knopfs', async () => {
    const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };
    services.state.payments = [payment];
    await showMyRequests([leaBooking]);
    expect(await screen.findByText('Bezahlt: 50 €')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });
});
