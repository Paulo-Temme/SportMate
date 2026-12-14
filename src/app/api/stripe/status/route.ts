// Route `GET /api/stripe/status`: meldet nur, ob Bezahlen eingeschaltet ist (F-64).
import { connection } from 'next/server';
import { buildStripeDependencies } from '../stripe-dependencies';
import { createStatusHandler } from '../stripe-handlers';

/** `connection()` macht die Route dynamisch: die Umgebung (`STRIPE_SECRET_KEY`) wird bei jeder Anfrage gelesen, nie beim Build. */
export async function GET(request: Request): Promise<Response> {
  await connection();
  return createStatusHandler(buildStripeDependencies())(request);
}
