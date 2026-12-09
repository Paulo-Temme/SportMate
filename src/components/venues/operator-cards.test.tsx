// @vitest-environment jsdom
// Komponententests des Betreiberbereichs: Kacheln, Hallen- und Anfragekarten (F-55).
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRequestView, Venue } from '@/lib/venues/venue-model';
import { OperatorOverviewTiles } from './operator-overview-tiles';
import { OperatorRequestCard } from './operator-request-card';
import { OperatorVenueCard } from './operator-venue-card';

afterEach(cleanup);

function buildVenue(overrides: Partial<Venue> = {}): Venue {
  return {
    id: 'siss',
    operatorId: 'nora',
    operatorName: 'Nora',
    isDemo: false,
    isViewerOperator: true,
    name: 'Siss',
    address: 'Flensburg',
    latitude: 54.78,
    longitude: 9.43,
    sports: ['Volleyball'],
    equipment: [],
    capacity: 44,
    pricePerHourCents: 1200,
    cancellationTerms: '',
    houseRules: '',
    openingHours: [],
    ...overrides,
  };
}

function buildRequest(overrides: Partial<OperatorRequestView> = {}): OperatorRequestView {
  return {
    id: 'anfrage-1',
    venueId: 'siss',
    venueName: 'Siss',
    sport: 'Volleyball',
    startsAt: '2026-12-10T17:00:00.000Z',
    endsAt: '2026-12-10T19:00:00.000Z',
    groupSize: 8,
    responsibleName: 'Tom',
    contact: 'tom@example.org',
    guidePriceCents: 2400,
    status: 'requested',
    decidedAt: null,
    ...overrides,
  };
}

describe('OperatorOverviewTiles', () => {
  it('F-55 AK1/AK2: drei Kacheln mit Zahl, jede springt zu ihrem Abschnitt', () => {
    render(<OperatorOverviewTiles overview={{ openRequests: 2, bookingsThisWeek: 1, venues: 3 }} />);
    const open = screen.getByRole('link', { name: /Offene Anfragen/ });
    expect(open.textContent).toContain('2');
    expect(open.getAttribute('href')).toBe('#anfragen');
    expect(screen.getByRole('link', { name: /Buchungen diese Woche/ }).getAttribute('href')).toBe('#anfragen');
    expect(screen.getByRole('link', { name: /Deine Hallen/ }).getAttribute('href')).toBe('#deine-hallen');
  });

  it('F-55 AK1: offene Anfragen sind nur hervorgehoben, wenn es welche gibt', () => {
    render(<OperatorOverviewTiles overview={{ openRequests: 2, bookingsThisWeek: 0, venues: 1 }} />);
    expect(screen.getByRole('link', { name: /Offene Anfragen/ }).getAttribute('data-highlight')).toBe('true');
    cleanup();
    render(<OperatorOverviewTiles overview={{ openRequests: 0, bookingsThisWeek: 0, venues: 1 }} />);
    expect(screen.getByRole('link', { name: /Offene Anfragen/ }).getAttribute('data-highlight')).toBe('false');
  });
});

describe('OperatorVenueCard', () => {
  it('F-55 AK3: zeigt Name, Adresse, Kapazität, Richtpreis und offene Anfragen', () => {
    render(<OperatorVenueCard venue={buildVenue()} openRequests={2} />);
    const card = screen.getByRole('article');
    expect(within(card).getByRole('link', { name: 'Siss' }).getAttribute('href')).toBe('/hallen/siss');
    expect(within(card).getByText('Flensburg')).toBeTruthy();
    expect(within(card).getByText('44 Personen')).toBeTruthy();
    expect(within(card).getByText('12 € / Std.')).toBeTruthy();
    expect(within(card).getByText('2 offene Anfragen')).toBeTruthy();
  });

  it('F-55 AK3: Einzahl und keine offenen Anfragen', () => {
    render(<OperatorVenueCard venue={buildVenue()} openRequests={1} />);
    expect(screen.getByText('1 offene Anfrage')).toBeTruthy();
    cleanup();
    render(<OperatorVenueCard venue={buildVenue()} openRequests={0} />);
    expect(screen.getByText('Keine offenen Anfragen')).toBeTruthy();
  });

  it('F-55 AK3: Buttons "Bearbeiten" und "Belegung ansehen" führen zur Pflege bzw. zum Belegungsraster', () => {
    render(<OperatorVenueCard venue={buildVenue()} openRequests={0} />);
    expect(screen.getByRole('link', { name: 'Siss bearbeiten' }).getAttribute('href')).toBe('/betreiber/halle?id=siss');
    expect(screen.getByRole('link', { name: /Belegung ansehen/ }).getAttribute('href')).toBe('/hallen/siss#belegung-titel');
  });

  it('F-61 AK8: Link „Bilder“ springt direkt zum Bildabschnitt der Halle', () => {
    render(<OperatorVenueCard venue={buildVenue()} openRequests={0} />);
    expect(screen.getByRole('link', { name: 'Bilder von Siss pflegen' }).getAttribute('href')).toBe('/betreiber/halle?id=siss#bilder-titel');
  });
});

describe('OperatorRequestCard', () => {
  it('F-55 AK4: Karte mit Schild "Offen", Halle, Termin mit Dauer, Gruppe und verantwortlicher Person', () => {
    render(<OperatorRequestCard request={buildRequest()} busy={false} onDecide={vi.fn()} />);
    const card = screen.getByTestId('operator-request');
    expect(card.tagName).toBe('ARTICLE');
    expect(within(card).getByText('Offen')).toBeTruthy();
    expect(card.textContent).toContain('Angefragt – noch keine verbindliche Buchung');
    expect(within(card).getByRole('heading', { name: 'Siss' })).toBeTruthy();
    expect(within(card).getByText('Do, 10.12. | 18:00 Uhr')).toBeTruthy();
    expect(within(card).getByText('18:00–20:00 Uhr · 2 Std.')).toBeTruthy();
    expect(within(card).getByText('Volleyball · 8 Personen')).toBeTruthy();
    expect(within(card).getByText('Tom')).toBeTruthy();
    expect(within(card).getByText('tom@example.org')).toBeTruthy();
    expect(within(card).getByText('24 €')).toBeTruthy();
  });

  it('F-55 AK4: offene Anfragen tragen "Bestätigen" und "Ablehnen"', () => {
    const onDecide = vi.fn();
    render(<OperatorRequestCard request={buildRequest()} busy={false} onDecide={onDecide} />);
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    fireEvent.click(screen.getByRole('button', { name: /Ablehnen/ }));
    expect(onDecide).toHaveBeenNthCalledWith(1, 'confirm');
    expect(onDecide).toHaveBeenNthCalledWith(2, 'decline');
  });

  it('F-55 AK4: entschiedene Anfragen zeigen ihr Schild und keine Buttons', () => {
    render(<OperatorRequestCard request={buildRequest({ status: 'confirmed' })} busy={false} onDecide={vi.fn()} />);
    expect(screen.getByText('Bestätigt')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('F-55 AK4: ohne Sportart steht nur die Gruppengröße (NFR-7, keine erfundenen Angaben)', () => {
    render(<OperatorRequestCard request={buildRequest({ sport: null })} busy={false} onDecide={vi.fn()} />);
    expect(screen.getByText('8 Personen')).toBeTruthy();
  });
});
