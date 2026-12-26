'use client';
// Fragt einmal beim Server, ob Bezahlen eingeschaltet ist, und verbindet das mit dem Datenmodus (F-64).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { isPaymentOffered } from '@/lib/payments/payment-offer';

/**
 * Ob die Oberfläche Bezahlen anbietet: nur im Demo-Modus und nur, wenn `GET /api/stripe/status` `enabled: true` meldet.
 * Rückgabe: `false` bis zur Antwort, bei Fehlern und im Supabase-Modus (dort wird der Server gar nicht gefragt).
 * Feature: F-64 AK3, AK4
 */
export function usePaymentOffered(): boolean {
  const { checkout, mode } = useAppServices();
  const [stripeEnabled, setStripeEnabled] = useState(false);

  useEffect(() => {
    if (mode !== 'local') return;
    let active = true;
    checkout.isEnabled().then((enabled) => active && setStripeEnabled(enabled));
    return () => {
      active = false;
    };
  }, [checkout, mode]);

  return isPaymentOffered({ mode, stripeEnabled });
}
