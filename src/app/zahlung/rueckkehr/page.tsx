// Route "/zahlung/rueckkehr": Rückkehr von der Stripe-Zahlungsseite (F-64).
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageFrame } from '@/components/app/page-frame';
import { CheckoutReturnView } from '@/components/payments/checkout-return-view';

export const metadata: Metadata = { title: 'Zahlung' };

export default function CheckoutReturnPage() {
  return (
    <PageFrame narrow>
      <Suspense fallback={null}>
        <CheckoutReturnView />
      </Suspense>
    </PageFrame>
  );
}
