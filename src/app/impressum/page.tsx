// Route "/impressum": Impressum, ohne Anmeldung lesbar (F-44).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { ImprintView } from '@/components/legal/imprint-view';

export const metadata: Metadata = { title: 'Impressum' };

export default function ImprintPage() {
  return (
    <PageFrame>
      <ImprintView />
    </PageFrame>
  );
}
