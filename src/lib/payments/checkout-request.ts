// Prüft die Eingaben der Stripe-Routen: Body zum Anlegen einer Zahlung und Session-Kennung (F-64).
import { findPayableAmountError } from './payment-rules';
import type { CheckoutRequest } from './payment-model';

const sessionIdPattern = /^cs_test_[A-Za-z0-9_]{1,247}$/;
const maxTextLength = 250;

function readText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' && value.length <= maxTextLength ? value : null;
}

/**
 * Prüft den Body von `POST /api/stripe/checkout`.
 * Eingaben: beliebiger Wert (geparstes JSON). Rückgabe: gültige Anfrage oder `null`, wenn `bookingId`, `payerId` oder
 * `description` kein nichtleerer Text (höchstens 250 Zeichen) sind oder `amountCents` keine zahlbare ganze Cent-Zahl ist
 * (50 bis 99 999 999). Fehlerfälle: wirft nie.
 * Feature: F-64 AK13
 */
export function parseCheckoutRequest(body: unknown): CheckoutRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const { bookingId, payerId, amountCents, description } = body as Record<string, unknown>;
  const checkedBookingId = readText(bookingId);
  const checkedPayerId = readText(payerId);
  const checkedDescription = readText(description);
  if (checkedBookingId === null || checkedPayerId === null || checkedDescription === null) return null;
  if (typeof amountCents !== 'number' || findPayableAmountError(amountCents) !== null) return null;
  return { bookingId: checkedBookingId, payerId: checkedPayerId, amountCents, description: checkedDescription };
}

/**
 * Prüft die Kennung einer Checkout-Session: nur Testsessions (`cs_test_…`), höchstens 255 Zeichen.
 * Eingaben: beliebiger Wert. Rückgabe: `true` bei gültiger Kennung. Fehlerfälle: wirft nie.
 * Feature: F-64 AK16
 */
export function isCheckoutSessionId(value: unknown): value is string {
  return typeof value === 'string' && sessionIdPattern.test(value);
}
