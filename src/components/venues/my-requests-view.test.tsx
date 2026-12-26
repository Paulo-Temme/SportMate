// @vitest-environment jsdom
// Komponententests „Meine Anfragen“: leerer Zustand, Gruppen „Kommend“ und „Frühere“, Karte mit Termin, Status und Preis (F-40).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BookingRequest } from '@/lib/venues/venue-model';
import { MyRequestsView } from './my-requests-view';

const services = vi.hoisted(() => {
  const state = { requests: [] as unknown[] };
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    checkout: { isEnabled: () => Promise.resolve(false) },
    payments: null,
    mode: 'supabase' as const,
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

function buildRequest(overrides: Partial<BookingRequest>): BookingRequest {
  return {
    id: 'a',
    venueId: 'halle',
    venueName: 'Sporthalle Sandberg',
    sport: 'Volleyball',
    startsAt: '2026-12-10T17:00:00.000Z',
    endsAt: '2026-12-10T19:00:00.000Z',
    groupSize: 8,
    responsibleName: 'Lea',
    contact: 'lea@example.org',
    guidePriceCents: 5000,
    status: 'requested',
    requesterId: 'lea',
    decidedAt: null,
    finalPriceCents: null,
    ...overrides,
  };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-08T10:00:00.000Z'));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  services.state.requests = [];
});

describe('F-40: Meine Anfragen', () => {
  it('F-40 AK5: ohne Anfragen steht „Noch keine Anfragen.“ mit Link „Hallen ansehen“ zu den Hallen', async () => {
    render(<MyRequestsView />);
    expect(await screen.findByText('Noch keine Anfragen.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Hallen ansehen' }).getAttribute('href')).toBe('/entdecken?bereich=hallen');
    expect(screen.queryByTestId('booking-request')).toBeNull();
  });

  it('F-40 AK6: die Karte nennt Termin, Halle, Status als Text, Sportart, Personen und Richtpreis', async () => {
    services.state.requests = [buildRequest({})];
    render(<MyRequestsView />);
    const card = await screen.findByTestId('booking-request');
    expect(card.textContent).toContain('Do, 10.12., 18:00–20:00 Uhr · 2 Std.');
    expect(within(card).getByRole('link', { name: 'Sporthalle Sandberg' }).getAttribute('href')).toBe('/hallen/halle');
    expect(within(card).getByText('Angefragt – noch keine verbindliche Buchung')).toBeTruthy();
    expect(within(card).getByText('Volleyball')).toBeTruthy();
    expect(within(card).getByText('8 Personen')).toBeTruthy();
    expect(card.textContent).toContain('Richtpreis 50 €');
  });

  it('F-40 AK6: „Kommend“ enthält offene und bestätigte Termine (nächster zuerst), „Frühere“ vergangene, abgelehnte und stornierte (neuester zuerst)', async () => {
    services.state.requests = [
      buildRequest({ id: 'spaet', venueName: 'Halle Spät', startsAt: '2026-12-20T17:00:00.000Z', endsAt: '2026-12-20T19:00:00.000Z' }),
      buildRequest({ id: 'bald', venueName: 'Halle Bald', status: 'confirmed' }),
      buildRequest({ id: 'vorbei', venueName: 'Halle Vorbei', status: 'confirmed', startsAt: '2026-12-01T17:00:00.000Z', endsAt: '2026-12-01T19:00:00.000Z' }),
      buildRequest({ id: 'weg', venueName: 'Halle Storniert', status: 'cancelled' }),
      buildRequest({ id: 'nein', venueName: 'Halle Abgelehnt', status: 'declined', startsAt: '2026-12-12T17:00:00.000Z', endsAt: '2026-12-12T19:00:00.000Z' }),
    ];
    render(<MyRequestsView />);
    const namesIn = (region: HTMLElement) => within(region).getAllByRole('link').map((link) => link.textContent);
    expect(namesIn(await screen.findByRole('region', { name: 'Kommend' }))).toEqual(['Halle Bald', 'Halle Spät']);
    expect(namesIn(screen.getByRole('region', { name: 'Frühere' }))).toEqual(['Halle Abgelehnt', 'Halle Storniert', 'Halle Vorbei']);
  });

  it('F-40 AK6: gibt es nur kommende Anfragen, fehlt die Gruppe „Frühere“', async () => {
    services.state.requests = [buildRequest({})];
    render(<MyRequestsView />);
    expect(await screen.findByRole('region', { name: 'Kommend' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Frühere' })).toBeNull();
  });
});
