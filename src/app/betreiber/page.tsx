// Route "/betreiber": Betreiberbereich mit eigenen Hallen und Anfragen (F-36, F-35).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { OperatorDashboard } from '@/components/venues/operator-dashboard';
import { OperatorRequests } from '@/components/venues/operator-requests';

export const metadata: Metadata = { title: 'Betreiberbereich' };

export default function OperatorPage() {
  return (
    <PageFrame narrow>
      <OperatorDashboard>
        <OperatorRequests />
      </OperatorDashboard>
    </PageFrame>
  );
}
