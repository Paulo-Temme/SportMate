// @vitest-environment jsdom
// Komponententests der Zahlungsart-Auswahl unter „Meine Anfragen“ (F-65 AK10, AK11). Nur Datenzugriff und Hinweise sind ersetzt.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyRequestsView } from '@/components/venues/my-requests-view';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import type { PaymentRecord } from '@/lib/payments/payment-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

// Stabile Verweise, sonst lädt die Oberfläche endlos neu.
const services = vi.hoisted(() => {
  const state = { requests: [] as unknown[], payments: [] as unknown[], plan: { mode: 'full' } as unknown };
  const savePaymentPlan = vi.fn(async (_bookingId: string, plan: unknown) => {
    state.plan = plan;
    return plan;
  });
  const value = {
    venues: { listMyRequests: () => Promise.resolve(state.requests), cancelRequest: () => Promise.resolve() },
    events: { listEvents: () => Promise.resolve([]), listParticipants: () => Promise.resolve([]) },
    payments: {
      listPayments: () => Promise.resolve(state.payments),
      listShares: () => Promise.resolve([]),
      getPaymentPlan: () => Promise.resolve(state.plan),
      savePaymentPlan,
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
  return { state, value, savePaymentPlan };
});

vi.mock('@/components/app/app-services', () => ({ useAppServices: () => services.value }));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

afterEach(() => {
  cleanup();
  services.state.requests = [];
  services.state.payments = [];
  services.state.plan = { mode: 'full' } satisfies PaymentPlan;
  services.savePaymentPlan.mockClear();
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

async function startPaying() {
  fireEvent.click(await screen.findByRole('button', { name: 'Jetzt bezahlen' }));
}

async function showMyRequests() {
  services.state.requests = [leaBooking];
  render(<MyRequestsView />);
  await screen.findByText('Halle Demo (Testdaten)');
  await act(async () => {});
}

async function chooseDeposit(percent: string) {
  fireEvent.click(await screen.findByRole('radio', { name: 'Anzahlung' }));
  fireEvent.change(screen.getByLabelText('Prozent'), { target: { value: percent } });
  fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
}

describe('F-65 AK10: Auswahl „Voller Betrag“ oder „Anzahlung“', () => {
  it('F-65 AK10: „Voller Betrag“ ist vorgewählt, daneben „Anzahlung“ mit Zahlenfeld „Prozent“', async () => {
    await showMyRequests();
    await startPaying();
    expect((await screen.findByRole('radio', { name: 'Voller Betrag' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'Anzahlung' }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByLabelText('Prozent')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeTruthy();
  });

  it('F-65 AK10: Anzahlung 20 und „Speichern“ speichert den Plan, der Knopf heißt „Anzahlung bezahlen: 10 € (Testmodus)“ mit „Rest 40 € vor Ort“', async () => {
    await showMyRequests();
    await startPaying();
    await chooseDeposit('20');
    expect(await screen.findByRole('button', { name: 'Anzahlung bezahlen: 10 € (Testmodus)' })).toBeTruthy();
    expect(screen.getByText('Rest 40 € vor Ort')).toBeTruthy();
    expect(services.savePaymentPlan).toHaveBeenCalledWith('demo-anfrage-lea', { mode: 'deposit', depositPercent: 20 });
  });

  it('F-65 AK10: Eingabe 100 zeigt die Meldung am Feld (aria-describedby) und speichert nicht', async () => {
    await showMyRequests();
    await startPaying();
    await chooseDeposit('100');
    const field = screen.getByLabelText('Prozent');
    const message = await screen.findByText('Bitte eine Anzahlung zwischen 1 und 99 % angeben.');
    expect(message.id).not.toBe('');
    expect(field.getAttribute('aria-describedby')?.split(' ')).toContain(message.id);
    expect(services.savePaymentPlan).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Anzahlung bezahlen/ })).toBeNull();
  });

  it('F-65 AK10: Eingabe 0 wird ebenfalls nicht gespeichert', async () => {
    await showMyRequests();
    await startPaying();
    await chooseDeposit('0');
    expect(await screen.findByText('Bitte eine Anzahlung zwischen 1 und 99 % angeben.')).toBeTruthy();
    expect(services.savePaymentPlan).not.toHaveBeenCalled();
  });

  it('F-65 AK10: ein gespeicherter Plan „Anzahlung 20 %“ ist beim Öffnen gewählt', async () => {
    services.state.plan = { mode: 'deposit', depositPercent: 20 } satisfies PaymentPlan;
    await showMyRequests();
    await startPaying();
    expect(await screen.findByRole('button', { name: 'Anzahlung bezahlen: 10 € (Testmodus)' })).toBeTruthy();
    expect((screen.getByRole('radio', { name: 'Anzahlung' }) as HTMLInputElement).checked).toBe(true);
  });
});

describe('F-65 AK11: nach der ersten Zahlung', () => {
  const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 1000 };

  it('F-65 AK11: die Auswahl ist nicht mehr bedienbar und zeigt „Zahlungsart: Anzahlung 20 %“', async () => {
    services.state.plan = { mode: 'deposit', depositPercent: 20 } satisfies PaymentPlan;
    services.state.payments = [payment];
    await showMyRequests();
    expect(await screen.findByText('Zahlungsart: Anzahlung 20 %')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull());
    for (const radio of screen.queryAllByRole('radio')) expect((radio as HTMLInputElement).disabled).toBe(true);
  });

  it('F-65 AK11: nach der Anzahlung steht „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“ und kein Zahlknopf', async () => {
    services.state.plan = { mode: 'deposit', depositPercent: 20 } satisfies PaymentPlan;
    services.state.payments = [payment];
    await showMyRequests();
    expect(await screen.findByText('Anzahlung bezahlt: 10 € · Rest 40 € vor Ort')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /bezahlen:/ })).toBeNull();
  });
});
