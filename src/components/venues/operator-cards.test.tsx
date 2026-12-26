// @vitest-environment jsdom
// Komponententests des Betreiberbereichs: Kacheln, Hallen- und Anfragekarten (F-55).
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRequestView, Venue } from '@/lib/venues/venue-model';
import { OperatorOverviewTiles } from './operator-overview-tiles';
import { BookingRequestRow } from './my-requests-view';
import { OperatorRequestCard } from './operator-request-card';
import { OperatorRequests } from './operator-requests';
import { OperatorVenueCard } from './operator-venue-card';

// Nur Datenzugriff und Hinweisanzeige werden ersetzt; Karten und Dialog laufen echt (F-71).
const services = vi.hoisted(() => ({
  decideRequest: vi.fn(),
  showToast: vi.fn(),
  notifyDataChanged: vi.fn(),
  mode: 'local' as 'local' | 'supabase',
  stripeEnabled: true,
  listPaymentStates: vi.fn(),
}));
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { decideRequest: services.decideRequest },
    mode: services.mode,
    checkout: { isEnabled: () => Promise.resolve(services.stripeEnabled) },
    payments: services.mode === 'local' ? { listPaymentStatesForVenue: services.listPaymentStates } : null,
    notifyDataChanged: services.notifyDataChanged,
    dataVersion: 0,
    authReady: true,
    user: { id: 'nora', displayName: 'Nora', email: null },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => services.showToast }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.decideRequest.mockReset();
  services.showToast.mockReset();
  services.notifyDataChanged.mockReset();
  services.listPaymentStates.mockReset();
  services.mode = 'local';
  services.stripeEnabled = true;
});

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
    finalPriceCents: null,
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
    expect(within(card).getByTestId('hourly-price').textContent).toBe('12 € pro Stunde');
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

  it.each([
    [2500, '25 € pro Stunde'],
    [2750, '27,50 € pro Stunde'],
    [50000, '500 € pro Stunde'],
    [0, 'Kostenlos'],
  ])('F-55 AK3 (geändert 26.12.2026): %i Cent je Stunde erscheinen als „%s“', (pricePerHourCents, expected) => {
    render(<OperatorVenueCard venue={buildVenue({ pricePerHourCents })} openRequests={0} />);
    expect(screen.getByTestId('hourly-price').textContent).toBe(expected);
  });

  it('F-61 AK8 (geändert 26.12.2026): die Karte hat keinen Link „Bilder“, „Bearbeiten“ führt zur Bildpflege', () => {
    render(<OperatorVenueCard venue={buildVenue()} openRequests={0} />);
    expect(screen.queryByRole('link', { name: /Bilder/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'Siss bearbeiten' }).getAttribute('href')).toBe('/betreiber/halle?id=siss');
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
    expect(screen.getAllByText('Bestätigt').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('F-35 AK6: eine stornierte Anfrage steht als "Storniert" da und hat keine Schaltflächen zum Entscheiden', () => {
    render(<OperatorRequestCard request={buildRequest({ status: 'cancelled' })} busy={false} onDecide={vi.fn()} />);
    const card = screen.getByTestId('operator-request');
    expect(within(card).getAllByText('Storniert').length).toBeGreaterThan(0);
    expect(within(card).queryByText('Offen')).toBeNull();
    expect(within(card).queryByRole('button', { name: /Bestätigen/ })).toBeNull();
    expect(within(card).queryByRole('button', { name: /Ablehnen/ })).toBeNull();
  });

  it('F-55 AK4: ohne Sportart steht nur die Gruppengröße (NFR-7, keine erfundenen Angaben)', () => {
    render(<OperatorRequestCard request={buildRequest({ sport: null })} busy={false} onDecide={vi.fn()} />);
    expect(screen.getByText('8 Personen')).toBeTruthy();
  });
});

const tomRequest = buildRequest({ id: 'demo-anfrage-tom', guidePriceCents: 5000 });
const invalidMessage = 'Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.';

/** Rendert die Anfragen der Betreiberin und wartet, bis feststeht, ob Bezahlen angeboten wird. */
async function renderOperatorRequests(requests: OperatorRequestView[] = [tomRequest]) {
  render(<OperatorRequests requests={requests} />);
  await act(async () => {});
}

describe('F-71: Bestätigen-Dialog mit Endpreis', () => {
  it('F-71 AK11: „Bestätigen“ öffnet einen Dialog mit Feld „Endpreis (€)“, vorbelegt mit 50', async () => {
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    const field = (await screen.findByLabelText('Endpreis (€)')) as HTMLInputElement;
    expect(field.value).toBe('50');
    expect(services.decideRequest).not.toHaveBeenCalled();
  });

  it('F-71 AK11: Eingabe „45“ und „Bestätigen“ ruft decideRequest(…, "confirm", 4500) auf', async () => {
    services.decideRequest.mockResolvedValue({ ...tomRequest, status: 'confirmed', finalPriceCents: 4500 });
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    const field = await screen.findByLabelText('Endpreis (€)');
    fireEvent.change(field, { target: { value: '45' } });
    const dialog = field.closest('[role="dialog"], [role="alertdialog"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bestätigen' }));
    await waitFor(() => expect(services.decideRequest).toHaveBeenCalledWith('demo-anfrage-tom', 'confirm', 4500));
    expect(services.decideRequest).toHaveBeenCalledTimes(1);
  });

  it('F-71 AK11: Eingabe „-5“ zeigt die Meldung am Feld (aria-describedby) und bestätigt nicht', async () => {
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    const field = await screen.findByLabelText('Endpreis (€)');
    fireEvent.change(field, { target: { value: '-5' } });
    const dialog = field.closest('[role="dialog"], [role="alertdialog"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bestätigen' }));
    const message = await within(dialog).findByText(invalidMessage);
    expect(field.getAttribute('aria-describedby')?.split(' ')).toContain(message.id);
    expect(message.id).not.toBe('');
    expect(services.decideRequest).not.toHaveBeenCalled();
  });

  it('F-71 AK11: Eingabe „2500000“ wird angenommen (Endpreis 2 500 000 €)', async () => {
    services.decideRequest.mockResolvedValue({ ...tomRequest, status: 'confirmed', finalPriceCents: 250_000_000 });
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    const field = await screen.findByLabelText('Endpreis (€)');
    fireEvent.change(field, { target: { value: '2500000' } });
    const dialog = field.closest('[role="dialog"], [role="alertdialog"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bestätigen' }));
    await waitFor(() => expect(services.decideRequest).toHaveBeenCalledWith('demo-anfrage-tom', 'confirm', 250_000_000));
  });

  it('F-71 AK11: nicht lesbare Eingabe „abc“ bestätigt nicht und zeigt die Meldung', async () => {
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    const field = await screen.findByLabelText('Endpreis (€)');
    fireEvent.change(field, { target: { value: 'abc' } });
    const dialog = field.closest('[role="dialog"], [role="alertdialog"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bestätigen' }));
    expect(await within(dialog).findByText(invalidMessage)).toBeTruthy();
    expect(services.decideRequest).not.toHaveBeenCalled();
  });

  it('F-71 AK11: „Ablehnen“ fragt keinen Endpreis ab', async () => {
    services.decideRequest.mockResolvedValue({ ...tomRequest, status: 'declined' });
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Ablehnen/ }));
    await waitFor(() => expect(services.decideRequest).toHaveBeenCalled());
    expect(services.decideRequest.mock.calls[0][1]).toBe('decline');
    expect(services.decideRequest.mock.calls[0][2]).toBeUndefined();
    expect(screen.queryByLabelText('Endpreis (€)')).toBeNull();
  });

  it('F-71 AK12: Stripe aus – „Bestätigen“ bestätigt sofort ohne Feld Endpreis', async () => {
    services.stripeEnabled = false;
    services.decideRequest.mockResolvedValue({ ...tomRequest, status: 'confirmed' });
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    await waitFor(() => expect(services.decideRequest).toHaveBeenCalled());
    expect(services.decideRequest.mock.calls[0][0]).toBe('demo-anfrage-tom');
    expect(services.decideRequest.mock.calls[0][1]).toBe('confirm');
    expect(services.decideRequest.mock.calls[0][2]).toBeUndefined();
    expect(screen.queryByLabelText('Endpreis (€)')).toBeNull();
  });

  it('F-71 AK12: Supabase-Modus – auch bei aktivem Stripe-Status kein Feld Endpreis', async () => {
    services.mode = 'supabase';
    services.stripeEnabled = true;
    services.decideRequest.mockResolvedValue({ ...tomRequest, status: 'confirmed' });
    await renderOperatorRequests();
    fireEvent.click(screen.getByRole('button', { name: /Bestätigen/ }));
    await waitFor(() => expect(services.decideRequest).toHaveBeenCalled());
    expect(services.decideRequest.mock.calls[0][2]).toBeUndefined();
    expect(screen.queryByLabelText('Endpreis (€)')).toBeNull();
  });
});

describe('F-71: Anzeige des Endpreises', () => {
  const confirmedTom = buildRequest({ status: 'confirmed', guidePriceCents: 5000, finalPriceCents: 4500 });

  it('F-71 AK13: „Meine Anfragen“ zeigt „Richtpreis 50 € · Endpreis 45 €“', () => {
    render(
      <ul>
        <BookingRequestRow request={{ ...confirmedTom, requesterId: 'tom' }} index={0} />
      </ul>,
    );
    expect(screen.getByTestId('booking-request').textContent).toContain('Richtpreis 50 € · Endpreis 45 €');
  });

  it('F-71 AK13: ohne Endpreis steht in „Meine Anfragen“ kein „Endpreis“', () => {
    render(
      <ul>
        <BookingRequestRow request={{ ...confirmedTom, requesterId: 'tom', finalPriceCents: null }} index={0} />
      </ul>,
    );
    const text = screen.getByTestId('booking-request').textContent ?? '';
    expect(text).toContain('Richtpreis 50 €');
    expect(text).not.toContain('Endpreis');
  });

  it('F-71 AK13: die Anfragekarte der Betreiberin zeigt „Endpreis 45 €“', () => {
    render(<OperatorRequestCard request={confirmedTom} busy={false} onDecide={vi.fn()} />);
    expect(screen.getByTestId('operator-request').textContent).toContain('Endpreis 45 €');
  });

  it('F-71 AK13: die Karte einer offenen Anfrage zeigt keinen Endpreis', () => {
    render(<OperatorRequestCard request={buildRequest()} busy={false} onDecide={vi.fn()} />);
    expect(screen.getByTestId('operator-request').textContent).not.toContain('Endpreis');
  });
});

describe('F-70 AK7, AK8: Zahlungsstand auf der Anfragekarte', () => {
  const confirmedLea = buildRequest({ id: 'demo-anfrage-lea', status: 'confirmed', finalPriceCents: 5000, responsibleName: 'Lea' });
  const others = [
    buildRequest({ id: 'a-angefragt', status: 'requested' }),
    buildRequest({ id: 'a-abgelehnt', status: 'declined' }),
    buildRequest({ id: 'a-storniert', status: 'cancelled' }),
  ];

  it('F-70 AK7: die bestätigte Buchung zeigt „Zahlung: teilweise“, die anderen Anfragen keinen Zahlungsstand', async () => {
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'demo-anfrage-lea', targetCents: 5000, paidCents: 2500 }]);
    render(<OperatorRequests requests={[confirmedLea, ...others]} />);
    await waitFor(() => expect(screen.getByText('Zahlung: teilweise')).toBeTruthy());
    expect(screen.getAllByText(/Zahlung:/)).toHaveLength(1);
  });

  it('F-70 AK8: ohne angebotenes Bezahlen (Stripe aus) steht kein Zahlungsstand auf den Karten', async () => {
    services.stripeEnabled = false;
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'demo-anfrage-lea', targetCents: 5000, paidCents: 2500 }]);
    render(<OperatorRequests requests={[confirmedLea]} />);
    await act(async () => {});
    expect(screen.queryByText(/Zahlung:/)).toBeNull();
    expect(services.listPaymentStates).not.toHaveBeenCalled();
  });

  it('F-70 AK8: im Supabase-Modus steht kein Zahlungsstand auf den Karten', async () => {
    services.mode = 'supabase';
    render(<OperatorRequests requests={[confirmedLea]} />);
    await act(async () => {});
    expect(screen.queryByText(/Zahlung:/)).toBeNull();
    expect(services.listPaymentStates).not.toHaveBeenCalled();
  });

  it('F-70 Oberfläche: schlägt das Laden fehl, steht „Zahlung: unbekannt“ und die Karte bleibt bedienbar', async () => {
    services.listPaymentStates.mockRejectedValue(new Error('kaputt'));
    render(<OperatorRequests requests={[confirmedLea]} />);
    await waitFor(() => expect(screen.getByText('Zahlung: unbekannt')).toBeTruthy());
  });

  it('F-70 Oberfläche: Zielbetrag 0 ergibt kein Schild', async () => {
    services.listPaymentStates.mockResolvedValue([{ bookingId: 'demo-anfrage-lea', targetCents: 0, paidCents: 0 }]);
    render(<OperatorRequests requests={[confirmedLea]} />);
    await waitFor(() => expect(services.listPaymentStates).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.queryByText(/Zahlung:/)).toBeNull();
  });
});
