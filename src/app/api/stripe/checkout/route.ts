// Route `POST /api/stripe/checkout`: legt eine Stripe-Checkout-Session an (F-64).
import { connection } from 'next/server';
import { buildStripeDependencies } from '../stripe-dependencies';
import { createCheckoutHandler } from '../stripe-handlers';

/** `connection()` macht die Route dynamisch: die Umgebung (`STRIPE_SECRET_KEY`) wird bei jeder Anfrage gelesen, nie beim Build. */
export async function POST(request: Request): Promise<Response> {
  await connection();
  return createCheckoutHandler(buildStripeDependencies())(request);
}
