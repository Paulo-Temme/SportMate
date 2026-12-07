// Route "/hallen/[id]": Seite einer Halle mit Fakten, Belegung und Anfrage (F-36, F-33, F-37).
// Die Kennung liest die Ansicht im Browser (useParams), damit die Seite ohne Laufzeitdaten vorab gerendert werden kann.
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { VenueDetailRoute } from '@/components/venues/venue-detail-view';

export const metadata: Metadata = { title: 'Halle' };

export default function VenuePage() {
  return (
    <PageFrame narrow>
      <VenueDetailRoute />
    </PageFrame>
  );
}
