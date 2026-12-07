// Route "/betreiber/halle": Halle anlegen, mit "?id=" eine eigene Halle bearbeiten (F-36).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { VenueFormPage } from '@/components/venues/venue-form';

export const metadata: Metadata = { title: 'Halle anlegen' };

export default function VenueFormRoute() {
  return (
    <PageFrame narrow>
      <VenueFormPage />
    </PageFrame>
  );
}
