// Route "/hallen/[id]": Seite einer Halle mit Fakten, Belegung und Anfrage (F-36, F-33, F-37).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { VenueDetailView } from '@/components/venues/venue-detail-view';

export const metadata: Metadata = { title: 'Halle' };

export default async function VenuePage({ params }: PageProps<'/hallen/[id]'>) {
  const { id } = await params;
  return (
    <PageFrame narrow>
      <VenueDetailView venueId={decodeURIComponent(id)} />
    </PageFrame>
  );
}
