// @vitest-environment jsdom
// Integrationstests der Rückkehrseite mit echtem lokalem Zahlungsspeicher: Verbuchen mit Merkzettel nach dem Neuladen (F-79 AK4, AK5).
// Ersetzt sind nur Stripe-Abfrage, Anfragen, Navigation und Anmeldung.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CheckoutReturnView } from '@/components/payments/checkout-return-view';
import { createMemoryStorage } from '@/lib/data/key-value-storage';
import { LocalPaymentRepository } from '@/lib/data/local-payment-repository';
import type { CheckoutIntent } from '@/lib/payments/checkout-intent';
import type { CheckoutSessionResult } from '@/lib/payments/payment-model';

const services = vi.hoisted(() => {
  const state = { session: null as unknown, query: 'session_id=cs_test_neu' };
  const value = {
    venues: { listMyRequests: () => Promise.resolve([]) },
    payments: null as unknown,
    checkout: { fetchSession: () => Promise.resolve(state.session) },
    mode: 'local' as const,
    notifyDataChanged: () => {},
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  };
  return { state, value };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(services.state.query) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

const intent: CheckoutIntent = {
  sessionId: 'cs_test_neu',
  bookingId: 'demo-anfrage-lea',
  payerId: 'lea',
  amountCents: 2500,
  venueName: 'Halle Demo (Testdaten)',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  createdAt: new Date().toISOString(),
};
const paidSession: CheckoutSessionResult = { sessionId: 'cs_test_neu', paid: true, amountCents: 2500, bookingId: 'demo-anfrage-lea', payerId: 'lea' };
let repository: LocalPaymentRepository;

beforeEach(() => {
  repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
  services.value.payments = repository;
  services.state.session = paidSession;
  services.state.query = 'session_id=cs_test_neu';
});

afterEach(cleanup);

describe('F-79 AK4: Rückkehr mit Merkzettel, aber ohne Buchung im Speicher', () => {
  it('F-79 AK4: verbucht Betrag und Person aus dem Merkzettel, löscht ihn und zeigt „Bezahlt: 25 €“', async () => {
    await repository.saveIntent(intent);
    render(<CheckoutReturnView />);
    expect(await screen.findByText('Bezahlt: 25 €')).toBeTruthy();
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([expect.objectContaining({ checkoutSessionId: 'cs_test_neu', payerId: 'lea', amountCents: 2500 })]);
    expect(await repository.listIntents()).toEqual([]);
  });

  it('F-79 AK4: die zweite Rückkehr derselben Session verbucht nicht doppelt und zeigt weiter „Bezahlt: 25 €“', async () => {
    await repository.saveIntent(intent);
    render(<CheckoutReturnView />);
    await screen.findByText('Bezahlt: 25 €');
    cleanup();
    render(<CheckoutReturnView />);
    expect(await screen.findByText('Bezahlt: 25 €')).toBeTruthy();
    expect(await repository.listPayments('demo-anfrage-lea')).toHaveLength(1);
  });

  it('F-79 AK4: ein zweiter Aufruf mit erneut gespeichertem Merkzettel bucht ebenfalls nur einmal', async () => {
    await repository.saveIntent(intent);
    render(<CheckoutReturnView />);
    await screen.findByText('Bezahlt: 25 €');
    cleanup();
    await repository.saveIntent(intent);
    render(<CheckoutReturnView />);
    await screen.findByText('Bezahlt: 25 €');
    expect(await repository.listPayments('demo-anfrage-lea')).toHaveLength(1);
  });

  it('F-67 AK13: Tom bezahlt seinen Anteil mit Merkzettel und kommt über „Zu meinen Treffen“ zurück', async () => {
    const tom = { id: 'tom', displayName: 'Tom', email: null };
    const lea = services.value.user;
    services.value.user = tom;
    try {
      vi.spyOn(repository, 'listShares').mockResolvedValue([
        { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
        { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
      ]);
      await repository.saveIntent({ ...intent, payerId: 'tom' });
      services.state.session = { ...paidSession, payerId: 'tom' };
      render(<CheckoutReturnView />);
      await screen.findByText('Bezahlt: 25 €');
      expect(screen.getByRole('link', { name: 'Zu meinen Treffen' }).getAttribute('href')).toBe('/meine-treffen');
    } finally {
      services.value.user = lea;
    }
  });
});

describe('F-79 AK5: Abweichungen werden abgelehnt, nichts wird verbucht', () => {
  it.each([
    ['Betrag weicht ab', { amountCents: 5000 }, 'Der gezahlte Betrag passt nicht zu deinem Anteil.'],
    ['Buchung weicht ab', { bookingId: 'andere-buchung' }, 'Diese Zahlung gehört zu einem anderen Konto.'],
    ['Person weicht ab', { payerId: 'tom' }, 'Diese Zahlung gehört zu einem anderen Konto.'],
    ['Session nicht bezahlt', { paid: false }, 'Die Zahlung ist noch nicht abgeschlossen.'],
  ])('F-79 AK5: %s', async (_name, change, message) => {
    await repository.saveIntent(intent);
    services.state.session = { ...paidSession, ...change };
    render(<CheckoutReturnView />);
    expect(await screen.findByText(message)).toBeTruthy();
    await waitFor(async () => expect(await repository.listPayments('demo-anfrage-lea')).toEqual([]));
    expect(await repository.listPayments('andere-buchung')).toEqual([]);
  });

  it('F-79 AK5: fremde Session ohne Merkzettel wird abgelehnt', async () => {
    render(<CheckoutReturnView />);
    expect(await screen.findByText('Zahlung nicht gefunden.')).toBeTruthy();
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([]);
  });

  it('F-79 AK5: Merkzettel einer anderen Session erlaubt keine Verbuchung dieser Session', async () => {
    await repository.saveIntent({ ...intent, sessionId: 'cs_test_andere' });
    render(<CheckoutReturnView />);
    expect(await screen.findByText('Zahlung nicht gefunden.')).toBeTruthy();
    expect(await repository.listPayments('demo-anfrage-lea')).toEqual([]);
  });
});
