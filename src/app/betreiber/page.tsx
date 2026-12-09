// Route "/betreiber": Betreiberbereich mit Übersichtskacheln, eigenen Hallen und Anfragen (F-42, F-35, F-55).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { OperatorDashboard } from '@/components/venues/operator-dashboard';

export const metadata: Metadata = { title: 'Betreiberbereich' };

export default function OperatorPage() {
  return (
    <PageFrame>
      <OperatorDashboard />
    </PageFrame>
  );
}
