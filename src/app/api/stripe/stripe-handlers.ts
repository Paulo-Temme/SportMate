// Testbare Handler der drei Stripe-Routen: prüfen Eingaben, rufen das Gateway auf und antworten mit festen Meldungen (F-64, ADR-0015).
import type { CheckoutGateway } from '@/lib/data/checkout-gateway';
import { isCheckoutSessionId, parseCheckoutRequest } from '@/lib/payments/checkout-request';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { StripeSettings } from '@/lib/payments/stripe-settings';

/** Abhängigkeiten der Handler: Einstellungen und Gateway (`null`, solange Bezahlen ausgeschaltet ist). */
export type StripeDependencies = { settings: StripeSettings; gateway: CheckoutGateway | null };

type RouteHandler = (request: Request) => Promise<Response>;

function replyMessage(status: number, message: string): Response {
  return Response.json({ message }, { status });
}

/** Das Gateway, wenn Bezahlen eingeschaltet ist, sonst `null`. */
function findGateway({ settings, gateway }: StripeDependencies): CheckoutGateway | null {
  return settings.enabled ? gateway : null;
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/**
 * Handler für `GET /api/stripe/status`.
 * Eingaben: Einstellungen und Gateway. Rückgabe: Handler, der `200 { enabled }` liefert, nie den Schlüssel. Fehlerfälle: keine.
 * Feature: F-64 AK2
 */
export function createStatusHandler(dependencies: StripeDependencies): RouteHandler {
  return async () => Response.json({ enabled: dependencies.settings.enabled });
}

/**
 * Handler für `POST /api/stripe/checkout`.
 * Eingaben: Einstellungen und Gateway. Rückgabe: Handler, der `200 { url }` liefert.
 * Fehlerfälle: `503` bei ausgeschalteter Zahlung, `400` bei ungültigem Body, `502` bei Gateway-Fehler; immer mit fester Meldung,
 * nie mit dem Text des Gateways.
 * Feature: F-64 AK12 bis AK14
 */
export function createCheckoutHandler(dependencies: StripeDependencies): RouteHandler {
  return async (request) => {
    const gateway = findGateway(dependencies);
    if (!gateway) return replyMessage(503, paymentMessages.unavailable);
    const checkout = parseCheckoutRequest(await readBody(request));
    if (!checkout) return replyMessage(400, paymentMessages.invalidRequest);
    const { origin } = new URL(request.url);
    try {
      const session = await gateway.createSession({
        currency: 'eur',
        amountCents: checkout.amountCents,
        quantity: 1,
        paymentMethod: 'card',
        description: checkout.description,
        metadata: { bookingId: checkout.bookingId, payerId: checkout.payerId },
        successUrl: `${origin}/zahlung/rueckkehr?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/meine-anfragen?zahlung=abgebrochen`,
      });
      return Response.json({ url: session.url });
    } catch {
      return replyMessage(502, paymentMessages.unavailable);
    }
  };
}

/**
 * Handler für `GET /api/stripe/session?session_id=…`.
 * Eingaben: Einstellungen und Gateway. Rückgabe: Handler, der `200` mit `sessionId`, `paid`, `amountCents`, `bookingId`, `payerId` liefert.
 * Fehlerfälle: `503` bei ausgeschalteter Zahlung, `400` bei ungültiger Kennung, `404` bei unbekannter Session, `502` bei Gateway-Fehler.
 * Feature: F-64 AK15, AK16
 */
export function createSessionHandler(dependencies: StripeDependencies): RouteHandler {
  return async (request) => {
    const gateway = findGateway(dependencies);
    if (!gateway) return replyMessage(503, paymentMessages.unavailable);
    const sessionId = new URL(request.url).searchParams.get('session_id');
    if (!isCheckoutSessionId(sessionId)) return replyMessage(400, paymentMessages.sessionNotFound);
    try {
      const result = await gateway.getSession(sessionId);
      return result ? Response.json(result) : replyMessage(404, paymentMessages.sessionNotFound);
    } catch {
      return replyMessage(502, paymentMessages.unavailable);
    }
  };
}
