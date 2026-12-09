'use client';
// Startet eine Stripe-Zahlung über den CheckoutClient und leitet im selben Tab weiter; hält Lade- und Fehlerzustand (F-64, F-67).
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { CheckoutRequest } from '@/lib/payments/payment-model';

/**
 * Liefert `start`, `busy` und `error` für einen Zahlknopf.
 * `start(request)` ruft `POST /api/stripe/checkout` auf und öffnet die Stripe-Seite im selben Tab.
 * Fehlerfälle: `PaymentError` (Meldung der Route) oder die feste Meldung „Bezahlen ist gerade nicht möglich …“ erscheint in `error`, der Knopf ist wieder bedienbar.
 * Feature: F-64, F-67
 */
export function useStartPayment(): { busy: boolean; error: string | null; start: (request: CheckoutRequest) => Promise<void> } {
  const { checkout } = useAppServices();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async (request: CheckoutRequest) => {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await checkout.startCheckout(request));
    } catch (failure) {
      setError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
      setBusy(false);
    }
  };
  return { busy, error, start };
}
