// Route "/profil/bearbeiten": eigenes Profil bearbeiten (F-03 AK6).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { ProfileEditRoute } from '@/components/profile/profile-edit-form';

export const metadata: Metadata = { title: 'Profil bearbeiten' };

export default function ProfileEditPage() {
  return (
    <PageFrame narrow>
      <ProfileEditRoute />
    </PageFrame>
  );
}
