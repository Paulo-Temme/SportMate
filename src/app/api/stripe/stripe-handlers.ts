// Stub, F-64: testbare Handler der Stripe-Routen.
import type { CheckoutGateway } from '@/lib/data/checkout-gateway';
import type { StripeSettings } from '@/lib/payments/stripe-settings';

type Dependencies = { settings: StripeSettings; gateway: CheckoutGateway | null };
type Handler = (request: Request) => Promise<Response>;

function createStub(dependencies: Dependencies): Handler {
  void dependencies;
  return async () => new Response(null, { status: 501 });
}

/** Stub, F-64. */
export const createStatusHandler = createStub;
/** Stub, F-64. */
export const createCheckoutHandler = createStub;
/** Stub, F-64. */
export const createSessionHandler = createStub;
