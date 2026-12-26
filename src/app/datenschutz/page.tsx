// Route "/datenschutz": Datenschutzerklärung, ohne Anmeldung lesbar (F-45).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { PrivacyView } from '@/components/legal/privacy-view';

export const metadata: Metadata = { title: 'Datenschutzerklärung' };

export default function PrivacyPage() {
  return (
    <PageFrame>
      <PrivacyView />
    </PageFrame>
  );
}
