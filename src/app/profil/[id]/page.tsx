// Route "/profil/[id]": öffentliches Profil einer Person (F-03 AK8).
// Die Kennung liest die Ansicht im Browser (useParams), wie bei "/hallen/[id]".
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { PublicProfileRoute } from '@/components/profile/public-profile-view';

export const metadata: Metadata = { title: 'Profil' };

export default function PublicProfilePage() {
  return (
    <PageFrame narrow>
      <PublicProfileRoute />
    </PageFrame>
  );
}
