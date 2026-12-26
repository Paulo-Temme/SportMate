// Route "/meine-anfragen": eigene Hallenanfragen mit Status (F-33, F-35).
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageFrame } from '@/components/app/page-frame';
import { MyRequestsView } from '@/components/venues/my-requests-view';

export const metadata: Metadata = { title: 'Meine Anfragen' };

export default function MyRequestsPage() {
  return (
    <PageFrame narrow>
      <Suspense fallback={null}>
        <MyRequestsView />
      </Suspense>
    </PageFrame>
  );
}
