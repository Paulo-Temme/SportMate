// @vitest-environment jsdom
// Komponententests des Einstiegs „Jetzt bezahlen“ unter „Meine Anfragen“ (F-74 AK2 bis AK4). Nur Datenzugriff und Hinweise sind ersetzt.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import type { BookingRequest } from '@/lib/venues/venue-model';

const services = vi.hoisted(() => {
  const state = { requests: [] as unknown[], plan: { mode: 'full' } as unknown, query: '' };
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve([]),
      listShares: () => Promise.resolve([]),
      getPaymentPlan: () => Promise.resolve(state.plan),
      savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
      listSharesForViewer: () => Promise.resolve([]),
    },
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout: () => Promise.resolve('') },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  };
  return { state, value };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(services.state.query), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.requests = [];
  services.state.plan = { mode: 'full' } satisfies PaymentPlan;
  services.state.query = '';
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

async function showMyRequests() {
  services.state.requests = [leaBooking];
  render(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
}

function payEntry(): HTMLElement {
  return screen.getByRole('button', { name: 'Jetzt bezahlen' });
}

describe('F-74 AK2: Status „Bestätigt“ und nur der Knopf „Jetzt bezahlen“', () => {
  it('F-74 AK2: zeigt „Bestätigt“ und „Jetzt bezahlen“, die Optionen sind zugeklappt', async () => {
    await showMyRequests();
    expect(screen.getByText('Bestätigt')).toBeTruthy();
    expect(payEntry().getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('radio', { name: 'Voller Betrag' })).toBeNull();
    expect(screen.queryByRole('radio', { name: 'Anzahlung' })).toBeNull();
    expect(screen.queryByRole('radio', { name: 'Mit Freunden' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Halle bezahlen/ })).toBeNull();
  });
});

describe('F-74 AK3: Klick auf „Jetzt bezahlen“', () => {
  it('F-74 AK3: zeigt Optionen und „Halle bezahlen: 50 € (Testmodus)“, der Knopf bleibt stehen', async () => {
    await showMyRequests();
    fireEvent.click(payEntry());
    expect(payEntry().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('radio', { name: 'Allein zahlen' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Mit Freunden' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Voller Betrag' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Anzahlung' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeTruthy();
  });

  it('F-74 AK3: bei Anzahlung heißt der Weiterleitungsknopf „Anzahlung bezahlen: 10 € (Testmodus)“', async () => {
    services.state.plan = { mode: 'deposit', depositPercent: 20 } satisfies PaymentPlan;
    await showMyRequests();
    fireEvent.click(payEntry());
    expect(screen.getByRole('button', { name: 'Anzahlung bezahlen: 10 € (Testmodus)' })).toBeTruthy();
  });

  it('F-74 AK3: ein zweiter Klick klappt die Optionen wieder zu', async () => {
    await showMyRequests();
    fireEvent.click(payEntry());
    fireEvent.click(payEntry());
    expect(payEntry().getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('radio', { name: 'Voller Betrag' })).toBeNull();
  });
});

describe('F-74 AK4: Rückkehr nach Abbruch', () => {
  it('F-74 AK4: der Hinweis steht da, der Status bleibt „Bestätigt“, „Jetzt bezahlen“ ist nutzbar', async () => {
    services.state.query = 'zahlung=abgebrochen';
    await showMyRequests();
    expect(screen.getByText('Zahlung abgebrochen – es wurde nichts abgebucht.')).toBeTruthy();
    expect(screen.getByText('Bestätigt')).toBeTruthy();
    expect((payEntry() as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(payEntry());
    expect(screen.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeTruthy();
  });
});
