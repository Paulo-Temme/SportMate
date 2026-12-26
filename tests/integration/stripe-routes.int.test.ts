// Integrationstests der Stripe-Routen als Handler-Funktionen mit Fake-Gateway: kein Netz, kein echter Stripe-Aufruf (F-64).
import { describe, expect, it, vi } from 'vitest';
import { createCheckoutHandler, createSessionHandler, createStatusHandler } from '@/app/api/stripe/stripe-handlers';
import type { CheckoutGateway } from '@/lib/data/checkout-gateway';
import { readStripeSettings } from '@/lib/payments/stripe-settings';

const origin = 'http://localhost:3000';
const enabledSettings = readStripeSettings({ STRIPE_SECRET_KEY: 'sk_test_abc' });
const disabledSettings = readStripeSettings({});
const invalidMessage = { message: 'Die Zahlungsangaben sind ungültig.' };
const unavailableMessage = { message: 'Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen.' };
const notFoundMessage = { message: 'Zahlung nicht gefunden.' };

/** Fake-Gateway: kennt nur cs_test_a1 (bezahlt, 5000 Cent, Lea); alles andere ist unbekannt. */
function createFakeGateway(): CheckoutGateway & { createSession: ReturnType<typeof vi.fn>; getSession: ReturnType<typeof vi.fn> } {
  return {
    createSession: vi.fn(async () => ({ id: 'cs_test_neu', url: 'https://checkout.stripe.test/c/pay/cs_test_neu' })),
    getSession: vi.fn(async (sessionId: string) =>
      sessionId === 'cs_test_a1' ? { sessionId: 'cs_test_a1', paid: true, amountCents: 5000, bookingId: 'demo-anfrage-lea', payerId: 'lea' } : null,
    ),
  };
}

const validBody = { bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000, description: 'Halle Demo (Testdaten), Fr 11.12., 18:00–20:00' };

function postCheckout(body: unknown, raw = false): Request {
  return new Request(`${origin}/api/stripe/checkout`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw ? String(body) : JSON.stringify(body) });
}

function getSession(query: string): Request {
  return new Request(`${origin}/api/stripe/session${query}`);
}

describe('F-64 AK2: GET /api/stripe/status', () => {
  it('F-64 AK2: ausgeschaltet liefert 200 { enabled: false }', async () => {
    const response = await createStatusHandler({ settings: disabledSettings, gateway: null })(new Request(`${origin}/api/stripe/status`));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ enabled: false });
  });

  it('F-64 AK2: mit sk_test_abc liefert 200 { enabled: true } ohne Schlüssel im Text', async () => {
    const response = await createStatusHandler({ settings: enabledSettings, gateway: createFakeGateway() })(new Request(`${origin}/api/stripe/status`));
    const text = await response.text();
    expect(response.status).toBe(200);
    expect(JSON.parse(text)).toEqual({ enabled: true });
    expect(text).not.toContain('sk_test');
  });
});

describe('F-64 AK12: POST /api/stripe/checkout', () => {
  it('F-64 AK12: ruft den Gateway genau einmal mit den festen Werten auf und liefert die Adresse', async () => {
    const gateway = createFakeGateway();
    const response = await createCheckoutHandler({ settings: enabledSettings, gateway })(postCheckout(validBody));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ url: 'https://checkout.stripe.test/c/pay/cs_test_neu' });
    expect(gateway.createSession).toHaveBeenCalledTimes(1);
    expect(gateway.createSession).toHaveBeenCalledWith({
      currency: 'eur',
      amountCents: 5000,
      quantity: 1,
      paymentMethod: 'card',
      description: 'Halle Demo (Testdaten), Fr 11.12., 18:00–20:00',
      metadata: { bookingId: 'demo-anfrage-lea', payerId: 'lea' },
      successUrl: 'http://localhost:3000/zahlung/rueckkehr?session_id={CHECKOUT_SESSION_ID}',
      cancelUrl: 'http://localhost:3000/meine-anfragen?zahlung=abgebrochen',
    });
  });

  it.each([50, 99_999_999])('F-64 AK12: die Grenzbeträge %i Cent werden angenommen', async (amountCents) => {
    const gateway = createFakeGateway();
    const response = await createCheckoutHandler({ settings: enabledSettings, gateway })(postCheckout({ ...validBody, amountCents }));
    expect(response.status).toBe(200);
    expect(gateway.createSession).toHaveBeenCalledTimes(1);
  });
});

describe('F-64 AK13: ungültige Zahlungsangaben', () => {
  const { bookingId: _bookingId, ...withoutBookingId } = validBody;
  it.each([
    ['ohne bookingId', withoutBookingId],
    ['amountCents als Text', { ...validBody, amountCents: '5000' }],
    ['amountCents -1', { ...validBody, amountCents: -1 }],
    ['amountCents 0', { ...validBody, amountCents: 0 }],
    ['amountCents 49', { ...validBody, amountCents: 49 }],
    ['amountCents 100000000', { ...validBody, amountCents: 100_000_000 }],
    ['amountCents 9007199254740992', { ...validBody, amountCents: 9_007_199_254_740_992 }],
    ['amountCents 5000.5', { ...validBody, amountCents: 5000.5 }],
    ['Body ist null', null],
  ])('F-64 AK13: %s ergibt 400 und keinen Gateway-Aufruf', async (_label, body) => {
    const gateway = createFakeGateway();
    const response = await createCheckoutHandler({ settings: enabledSettings, gateway })(postCheckout(body));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual(invalidMessage);
    expect(gateway.createSession).not.toHaveBeenCalled();
  });

  it('F-64 AK13: kein JSON ergibt 400 und keinen Gateway-Aufruf', async () => {
    const gateway = createFakeGateway();
    const response = await createCheckoutHandler({ settings: enabledSettings, gateway })(postCheckout('kein json', true));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual(invalidMessage);
    expect(gateway.createSession).not.toHaveBeenCalled();
  });
});

describe('F-64 AK14: Zahlung aus und Stripe-Fehler', () => {
  it('F-64 AK14: ausgeschaltet ergibt 503 mit fester Meldung', async () => {
    const response = await createCheckoutHandler({ settings: disabledSettings, gateway: null })(postCheckout(validBody));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual(unavailableMessage);
  });

  it('F-64 AK14: Gateway-Fehler „sk_test_geheim invalid“ ergibt 502 ohne Schlüssel im Text', async () => {
    const gateway = createFakeGateway();
    gateway.createSession.mockRejectedValue(new Error('sk_test_geheim invalid'));
    const response = await createCheckoutHandler({ settings: enabledSettings, gateway })(postCheckout(validBody));
    const text = await response.text();
    expect(response.status).toBe(502);
    expect(JSON.parse(text)).toEqual(unavailableMessage);
    expect(text).not.toContain('sk_test');
  });
});

describe('F-64 AK15 und AK16: GET /api/stripe/session', () => {
  it('F-64 AK15: bezahlte Session cs_test_a1 liefert 200 mit allen Feldern', async () => {
    const response = await createSessionHandler({ settings: enabledSettings, gateway: createFakeGateway() })(getSession('?session_id=cs_test_a1'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sessionId: 'cs_test_a1', paid: true, amountCents: 5000, bookingId: 'demo-anfrage-lea', payerId: 'lea' });
  });

  it.each([
    ['fehlt', ''],
    ['abc', '?session_id=abc'],
    ['cs_live_a1', '?session_id=cs_live_a1'],
    ['länger als 255 Zeichen', `?session_id=cs_test_${'a'.repeat(250)}`],
  ])('F-64 AK16: session_id %s ergibt 400 und keinen Gateway-Aufruf', async (_label, query) => {
    const gateway = createFakeGateway();
    const response = await createSessionHandler({ settings: enabledSettings, gateway })(getSession(query));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual(notFoundMessage);
    expect(gateway.getSession).not.toHaveBeenCalled();
  });

  it('F-64 AK16: unbekannte Session cs_test_unbekannt ergibt 404', async () => {
    const gateway = createFakeGateway();
    const response = await createSessionHandler({ settings: enabledSettings, gateway })(getSession('?session_id=cs_test_unbekannt'));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual(notFoundMessage);
    expect(gateway.getSession).toHaveBeenCalledWith('cs_test_unbekannt');
  });

  it('F-64 AK16: genau 255 Zeichen sind noch gültig und werden an den Gateway gereicht', async () => {
    const gateway = createFakeGateway();
    const id = `cs_test_${'a'.repeat(247)}`;
    const response = await createSessionHandler({ settings: enabledSettings, gateway })(getSession(`?session_id=${id}`));
    expect(response.status).toBe(404);
    expect(gateway.getSession).toHaveBeenCalledWith(id);
  });

  it('F-64 AK14: ausgeschaltet ergibt auch hier 503, Gateway-Fehler ergeben 502 ohne rohen Text', async () => {
    const off = await createSessionHandler({ settings: disabledSettings, gateway: null })(getSession('?session_id=cs_test_a1'));
    expect(off.status).toBe(503);
    expect(await off.json()).toEqual(unavailableMessage);
    const gateway = createFakeGateway();
    gateway.getSession.mockRejectedValue(new Error('sk_test_geheim invalid'));
    const failed = await createSessionHandler({ settings: enabledSettings, gateway })(getSession('?session_id=cs_test_a1'));
    const text = await failed.text();
    expect(failed.status).toBe(502);
    expect(text).not.toContain('sk_test');
  });
});
