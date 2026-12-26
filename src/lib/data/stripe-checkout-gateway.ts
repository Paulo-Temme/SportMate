// Umsetzung des CheckoutGateway mit dem Paket `stripe`. Nur auf dem Server benutzen: kennt den geheimen Schlüssel (F-64, ADR-0015).
import Stripe from 'stripe';
import type { CheckoutSessionInput, CheckoutSessionResult } from '../payments/payment-model';
import type { CheckoutGateway } from './checkout-gateway';

/**
 * Legt Checkout-Sessions im Stripe-Testkonto an und prüft sie.
 * Eingaben: geheimer Testschlüssel (nur vom Server aus `STRIPE_SECRET_KEY`). Fehlerfälle: Stripe-Fehler werden als `Error` weitergereicht;
 * die Routen zeigen dem Browser nie deren Text.
 * Feature: F-64
 */
export class StripeCheckoutGateway implements CheckoutGateway {
  private readonly stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey);
  }

  /** Legt die Session an. Rückgabe: Kennung und Adresse der Zahlungsseite. Fehler: `Error`, auch wenn Stripe keine Adresse liefert. */
  async createSession(input: CheckoutSessionInput): Promise<{ id: string; url: string }> {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      allowed_payment_method_types: [input.paymentMethod],
      line_items: [
        {
          quantity: input.quantity,
          price_data: { currency: input.currency, unit_amount: input.amountCents, product_data: { name: input.description } },
        },
      ],
      metadata: input.metadata,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
    });
    if (!session.url) throw new Error('Stripe lieferte keine Adresse der Zahlungsseite.');
    return { id: session.id, url: session.url };
  }

  /** Prüft die Session. Rückgabe: Ergebnis oder `null`, wenn Stripe sie nicht kennt oder sie nicht von SportMate stammt. Fehler: `Error`. */
  async getSession(sessionId: string): Promise<CheckoutSessionResult | null> {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);
      return toSessionResult(session);
    } catch (error) {
      if (error instanceof Stripe.errors.StripeInvalidRequestError && error.code === 'resource_missing') return null;
      throw error;
    }
  }
}

function toSessionResult(session: Stripe.Checkout.Session): CheckoutSessionResult | null {
  const bookingId = session.metadata?.bookingId;
  const payerId = session.metadata?.payerId;
  if (!bookingId || !payerId) return null;
  return { sessionId: session.id, paid: session.payment_status === 'paid', amountCents: session.amount_total ?? 0, bookingId, payerId };
}
