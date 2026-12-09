'use client';
// Öffentliches Profil einer Person unter "/profil/<id>": ohne E-Mail (F-03 AK3, AK8).
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useProfile } from '@/hooks/use-profile';
import type { UserProfile } from '@/lib/profile/profile-model';
import { ProfileDetails } from './profile-details';
import { ProfileHeader } from './profile-header';
import styles from './profile-page.module.css';
import viewStyles from './profile-view.module.css';

function BackLink() {
  const router = useRouter();
  return (
    <button type="button" className={styles.back} onClick={() => (window.history.length > 1 ? router.back() : router.push('/entdecken'))}>
      <ArrowLeft size={18} aria-hidden="true" />
      Zurück
    </button>
  );
}

/**
 * Zeigt das öffentliche Profil zur Kennung. Unbekannte Kennung: „Profil nicht gefunden“. Das eigene Profil verweist auf „/profil“.
 * Eingaben: Kennung, optional Zusatzbereich unter dem Profil (Handlungen anderer Stories). Rückgabe: Profilansicht.
 * Feature: F-03 AK3, AK8
 */
export function PublicProfileView({ userId, extra }: { userId: string; extra?: (profile: UserProfile) => ReactNode }) {
  const { user } = useAppServices();
  const state = useProfile(userId);
  const own = user?.id === userId;

  if (state.status === 'loading') return <div className={viewStyles.skeleton} aria-busy="true" aria-label="Profil wird geladen" />;
  if (state.status === 'missing' || state.status === 'error') {
    return (
      <div className={viewStyles.view}>
        <BackLink />
        <h1 className={viewStyles.title}>{state.status === 'missing' ? 'Profil nicht gefunden' : 'Profil nicht verfügbar'}</h1>
        <p className={viewStyles.lead}>{state.status === 'missing' ? 'Diese Person gibt es nicht oder nicht mehr.' : 'Bitte später erneut versuchen.'}</p>
      </div>
    );
  }
  return (
    <div className={viewStyles.view}>
      <BackLink />
      <ProfileHeader
        profile={state.profile}
        action={
          own ? (
            <Link href="/profil" className={styles.editButton}>
              Zu meinem Profil
            </Link>
          ) : undefined
        }
      />
      <ProfileDetails profile={state.profile} own={own} />
      {!own && extra?.(state.profile)}
    </div>
  );
}

/**
 * Liest die Kennung aus der Adresse und zeigt das öffentliche Profil.
 * Rückgabe: Profilansicht. Feature: F-03 AK8
 */
export function PublicProfileRoute() {
  const params = useParams<{ id: string }>();
  const userId = decodeURIComponent(params.id ?? '');
  return <PublicProfileView userId={userId} />;
}
