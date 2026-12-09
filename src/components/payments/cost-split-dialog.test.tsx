// @vitest-environment jsdom
// Komponententests des Dialogs „Kosten aufteilen“ unter „Meine Anfragen“ (F-66 AK17). Nur Datenzugriff und Hinweise sind ersetzt.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentRecord, PaymentShare } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

// Stabile Verweise, sonst lädt die Oberfläche endlos neu.
const services = vi.hoisted(() => {
  const state = {
    requests: [] as unknown[],
    payments: [] as unknown[],
    shares: [] as unknown[],
    events: [] as unknown[],
    participantsFail: false,
  };
  const participants = [
    { userId: 'lea', displayName: 'Lea', isOrganizer: true },
    { userId: 'tom', displayName: 'Tom', isOrganizer: false },
    { userId: 'alex', displayName: 'Alex', isOrganizer: false },
  ];
  const saveShares = vi.fn(async (_bookingId: string, shares: unknown) => {
    state.shares = shares as unknown[];
    return shares;
  });
  const showToast = vi.fn();
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: {
      listEvents: () => Promise.resolve(state.events),
      listParticipants: () => (state.participantsFail ? Promise.reject(new Error('Netz')) : Promise.resolve(participants)),
    },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      getPaymentPlan: () => Promise.resolve({ mode: 'full' }),
      savePaymentPlan: (_bookingId: string, plan: unknown) => Promise.resolve(plan),
      listShares: () => Promise.resolve(state.shares),
      saveShares,
    },
    checkout: { isEnabled: () => Promise.resolve(true), startCheckout: () => Promise.resolve('') },
    mode: 'local' as const,
    notifyDataChanged: () => {
      value.dataVersion += 1;
    },
    dataVersion: 0,
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  };
  return { state, value, saveShares, showToast };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => services.showToast }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.requests = [];
  services.state.payments = [];
  services.state.shares = [];
  services.state.events = [];
  services.state.participantsFail = false;
  services.saveShares.mockClear();
  services.showToast.mockClear();
  services.value.dataVersion = 0;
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

const linkedEvent = {
  id: 'demo-badminton-halle-testdaten',
  title: 'Badminton in der Halle (Testdaten)',
  bookingId: 'demo-anfrage-lea',
  status: 'published',
  organizerId: 'lea',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
};

async function showMyRequests(options: { linked?: boolean } = {}) {
  services.state.requests = [leaBooking];
  services.state.events = options.linked === false ? [] : [linkedEvent];
  render(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
}

async function openDialog(): Promise<HTMLElement> {
  fireEvent.click(await screen.findByRole('button', { name: 'Kosten aufteilen' }));
  const evenly = await screen.findByRole('radio', { name: 'Gleichmäßig' });
  return evenly.closest('[role="dialog"], [role="alertdialog"], dialog') as HTMLElement;
}

describe('F-66 AK17: Dialog „Kosten aufteilen“', () => {
  it('F-66 AK17: zeigt drei Zeilen mit Namen und bei „Gleichmäßig“ die Vorschau „Lea 16,67 € · Tom 16,67 € · Alex 16,66 €“', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    expect((within(dialog).getByRole('radio', { name: 'Gleichmäßig' }) as HTMLInputElement).checked).toBe(true);
    expect(within(dialog).getByText('Lea 16,67 € · Tom 16,67 € · Alex 16,66 €')).toBeTruthy();
    for (const name of ['Lea', 'Tom', 'Alex']) expect(within(dialog).getAllByText(new RegExp(name)).length).toBeGreaterThan(0);
  });

  it('F-66 AK17: „Gleichmäßig“ und „Speichern“ speichert 1667, 1667, 1666 in Beitrittsreihenfolge und meldet „Kosten aufgeteilt“', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Speichern' }));
    await waitFor(() =>
      expect(services.saveShares).toHaveBeenCalledWith('demo-anfrage-lea', [
        { userId: 'lea', displayName: 'Lea', amountCents: 1667 },
        { userId: 'tom', displayName: 'Tom', amountCents: 1667 },
        { userId: 'alex', displayName: 'Alex', amountCents: 1666 },
      ] satisfies PaymentShare[]),
    );
    await waitFor(() => expect(services.showToast).toHaveBeenCalledWith('Kosten aufgeteilt'));
    expect(await screen.findByText('Aufgeteilt auf 3 Personen')).toBeTruthy();
  });

  it('F-66 AK17: „Eigene Beträge“ zeigt je Person ein Feld und die laufende Summe „Summe 50 € von 50 €“', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Eigene Beträge' }));
    fireEvent.change(within(dialog).getByLabelText('Lea'), { target: { value: '30' } });
    fireEvent.change(within(dialog).getByLabelText('Tom'), { target: { value: '10' } });
    fireEvent.change(within(dialog).getByLabelText('Alex'), { target: { value: '10' } });
    expect(within(dialog).getByText('Summe 50 € von 50 €')).toBeTruthy();
  });

  it('F-66 AK17: bei falscher Summe zeigt „Speichern“ die Meldung aus AK5 mit role="alert" und speichert nicht', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Eigene Beträge' }));
    fireEvent.change(within(dialog).getByLabelText('Lea'), { target: { value: '30' } });
    fireEvent.change(within(dialog).getByLabelText('Tom'), { target: { value: '10' } });
    fireEvent.change(within(dialog).getByLabelText('Alex'), { target: { value: '5' } });
    expect(within(dialog).getByText('Summe 45 € von 50 €')).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Speichern' }));
    const alert = await within(dialog).findByRole('alert');
    expect(alert.textContent).toContain('Die Anteile ergeben 45 €, die Buchung kostet 50 €. Es fehlen 5 €.');
    expect(services.saveShares).not.toHaveBeenCalled();
  });

  it('F-66 AK17: eine nicht lesbare Eingabe („abc“) zeigt die Meldung am Feld (aria-describedby) und speichert nicht', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Eigene Beträge' }));
    const field = within(dialog).getByLabelText('Tom');
    fireEvent.change(field, { target: { value: 'abc' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Speichern' }));
    const message = await within(dialog).findByText('Bitte einen Betrag in Euro mit höchstens zwei Nachkommastellen angeben.');
    expect(message.id).not.toBe('');
    expect(field.getAttribute('aria-describedby')?.split(' ')).toContain(message.id);
    expect(services.saveShares).not.toHaveBeenCalled();
  });

  it('F-66 AK17: Escape schließt den Dialog ohne zu speichern', async () => {
    await showMyRequests();
    const dialog = await openDialog();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'Gleichmäßig' })).toBeNull());
    expect(services.saveShares).not.toHaveBeenCalled();
  });
});

describe('F-66: Einstieg und Sperren in der Zeile', () => {
  it('F-66 AK12: ohne gekoppeltes Treffen steht der Hinweis „Koppel zuerst …“ mit Link „Treffen erstellen“ nach /erstellen', async () => {
    await showMyRequests({ linked: false });
    expect(await screen.findByText('Koppel zuerst ein Treffen an diese Buchung, dann kannst du die Kosten aufteilen.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Treffen erstellen' }).getAttribute('href')).toBe('/erstellen');
  });

  it('F-66: schlägt das Laden der Teilnehmenden fehl, steht die Fehlermeldung', async () => {
    services.state.participantsFail = true;
    await showMyRequests();
    fireEvent.click(await screen.findByRole('button', { name: 'Kosten aufteilen' }));
    expect(await screen.findByText('Die Teilnehmenden konnten nicht geladen werden. Bitte versuche es erneut.')).toBeTruthy();
  });

  it('F-66 AK13: nach der ersten Zahlung gibt es keinen Knopf „Kosten aufteilen“', async () => {
    const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };
    services.state.payments = [payment];
    await showMyRequests();
    await screen.findByText('Bezahlt: 50 €');
    expect(screen.queryByRole('button', { name: 'Kosten aufteilen' })).toBeNull();
  });

  it('F-66 AK18: mit gespeicherter Aufteilung steht „Aufgeteilt auf 3 Personen“ und Leas Knopf „Anteil bezahlen: 16,67 € (Testmodus)“', async () => {
    services.state.shares = [
      { userId: 'lea', displayName: 'Lea', amountCents: 1667 },
      { userId: 'tom', displayName: 'Tom', amountCents: 1667 },
      { userId: 'alex', displayName: 'Alex', amountCents: 1666 },
    ];
    await showMyRequests();
    expect(await screen.findByText('Aufgeteilt auf 3 Personen')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Anteil bezahlen: 16,67 € (Testmodus)' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Kosten aufteilen' })).toBeNull();
  });

  it('F-66 AK21: hat sich die Teilnehmerliste seit der Aufteilung geändert, sieht Lea den Hinweis', async () => {
    services.state.shares = [
      { userId: 'lea', displayName: 'Lea', amountCents: 1667 },
      { userId: 'tom', displayName: 'Tom', amountCents: 1667 },
      { userId: 'kim', displayName: 'Kim', amountCents: 1666 },
    ];
    await showMyRequests();
    expect(await screen.findByText('Die Teilnehmerliste hat sich seit der Aufteilung geändert.')).toBeTruthy();
  });
});
