// Zugang des Browsers zu den Stripe-Routen des Servers: Status, Zahlung starten, Zahlung prüfen (F-64, F-71).
import { paymentMessages } from '../payments/payment-messages';
import { PaymentError } from '../payments/payment-error';
import type { CheckoutRequest, CheckoutSessionResult } from '../payments/payment-model';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSessionResult(value: unknown): value is CheckoutSessionResult {
  return (
    isRecord(value) &&
    typeof value.sessionId === 'string' &&
    typeof value.paid === 'boolean' &&
    typeof value.amountCents === 'number' &&
    typeof value.bookingId === 'string' &&
    typeof value.payerId === 'string'
  );
}

async function readJsonBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Ruft eine eigene Route auf und liefert den Body; jeder Fehler wird zu `PaymentError` mit der Meldung der Route. */
async function callRoute(url: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new PaymentError(paymentMessages.unavailable);
  }
  const body = await readJsonBody(response);
  if (!response.ok) {
    throw new PaymentError(isRecord(body) && typeof body.message === 'string' ? body.message : paymentMessages.unavailable);
  }
  return body;
}

/**
 * Fragt die eigenen Server-Routen unter `/api/stripe`. Der Browser sieht nie einen Schlüssel.
 * Feature: F-64, F-71
 */
export class CheckoutClient {
  /**
   * Ob Bezahlen angeboten wird (`GET /api/stripe/status` liefert `{ enabled: true }`).
   * Rückgabe: `true` nur bei eindeutiger Antwort. Fehlerfälle: Netzfehler, Fehlerstatus oder unlesbare Antwort ergeben `false`.
   * Feature: F-71
   */
  async isEnabled(): Promise<boolean> {
    try {
      const body = await callRoute('/api/stripe/status');
      return isRecord(body) && body.enabled === true;
    } catch {
      return false;
    }
  }

  /**
   * Legt über `POST /api/stripe/checkout` eine Zahlung an.
   * Eingaben: Buchung, Konto, Betrag in Cent, Beschreibung. Rückgabe: Adresse der Stripe-Zahlungsseite.
   * Fehlerfälle: `PaymentError` mit der Meldung der Route oder „Bezahlen ist gerade nicht möglich …“ bei Netzfehler und unlesbarer Antwort.
   * Feature: F-64
   */
  async startCheckout(request: CheckoutRequest): Promise<string> {
    const body = await callRoute('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!isRecord(body) || typeof body.url !== 'string') throw new PaymentError(paymentMessages.unavailable);
    return body.url;
  }

  /**
   * Prüft über `GET /api/stripe/session` eine Zahlung bei Stripe.
   * Eingaben: Session-Kennung. Rückgabe: Ergebnis der Prüfung.
   * Fehlerfälle: `PaymentError` („Zahlung nicht gefunden.“, „Bezahlen ist gerade nicht möglich …“).
   * Feature: F-64
   */
  async fetchSession(sessionId: string): Promise<CheckoutSessionResult> {
    const body = await callRoute(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`);
    if (!isSessionResult(body)) throw new PaymentError(paymentMessages.unavailable);
    return body;
  }
}
