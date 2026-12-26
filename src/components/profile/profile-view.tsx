'use client';
// Eigenes Profil: Kopf mit Angaben und Kennzahlen, darunter Einstellungsgruppen (Hallen, blockierte Personen, Konto) und Sperrhinweis; als Gast Anmelden und Registrieren (F-01, F-03, F-24, F-42, F-63).
import { LogOut, Pencil, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { clearDemoState } from '@/lib/data/clear-demo-state';
import { BannedNotice, BlockedUsersSection } from '@/components/moderation/blocked-users-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import settingsStyles from '@/components/settings/settings-group.module.css';
import { OperatorRoleSection } from '@/components/venues/operator-role-section';
import { useProfile } from '@/hooks/use-profile';
import { describeActionFailure } from '@/lib/events/failure-message';
import { createEmptyProfile } from '@/lib/profile/profile-model';
import { ProfileHero } from './profile-hero';
import { ProfileHeroAbout } from './profile-hero-about';
import { ProfileStats } from './profile-summary';
import { ResetDemoDialog } from './reset-demo-dialog';
import styles from './profile-view.module.css';
import pageStyles from './profile-page.module.css';

function GuestProfile() {
  return (
    <div className={styles.view}>
      <h1 className={styles.title}>Profil</h1>
      <p className={styles.lead}>Treffen ansehen geht ohne Konto. Zum Mitmachen und Erstellen meldest du dich an.</p>
      <div className={styles.actions}>
        <Link href="/anmelden" className={styles.primary}>
          Anmelden
        </Link>
        <Link href="/anmelden?modus=registrieren" className={styles.secondary}>
          Registrieren
        </Link>
      </div>
    </div>
  );
}

/**
 * Zeigt das eigene Profil oder die Einstiege für Gäste. Lädt das Profil nicht, zeigt es Name und leere Angaben.
 * Rückgabe: Profilansicht; während die Anmeldung geprüft wird, ein Skelett.
 * Feature: F-01, F-03 AK5, AK7, AK10, AK12
 */
export function ProfileView() {
  const { auth, user, authReady, mode, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const [resetting, setResetting] = useState(false);
  const state = useProfile(user?.id ?? null);

  if (!authReady) return <div className={styles.skeleton} aria-busy="true" aria-label="Profil wird geladen" />;
  if (!user) return <GuestProfile />;
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Profil wird geladen" />;

  const profile = state.status === 'ready' ? state.profile : createEmptyProfile(user.id, user.displayName, '');
  const signOut = async () => {
    try {
      await auth.signOut();
      showToast('Abgemeldet');
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    }
  };

  const resetDemo = () => {
    clearDemoState(window.localStorage);
    setResetting(false);
    notifyDataChanged();
    showToast('Demo zurückgesetzt');
  };

  return (
    <div className={styles.view}>
      <BannedNotice />
      <ProfileHero
        profile={profile}
        detail={user.email ?? 'Demo-Person ohne E-Mail'}
        action={
          <Link href="/profil/bearbeiten" className={pageStyles.heroButton}>
            <Pencil size={16} aria-hidden="true" />
            Profil bearbeiten
          </Link>
        }
        about={<ProfileHeroAbout bio={profile.bio} sports={profile.sports} />}
        stats={<ProfileStats sportsCount={profile.sports.length} />}
      />
      {state.status === 'error' && <p className={styles.note}>Die Profilangaben konnten gerade nicht geladen werden.</p>}
      <OperatorRoleSection />
      <BlockedUsersSection />
      <SettingsGroup id="konto-titel" title="Konto">
        {mode === 'local' && (
          <p className={settingsStyles.info}>Demo-Modus: Konto, Anmeldung, Anfragen und Zahlungen liegen nur in diesem Browser.</p>
        )}
        {mode === 'local' && (
          <button type="button" className={settingsStyles.row} onClick={() => setResetting(true)}>
            <RotateCcw size={18} aria-hidden="true" />
            Demo zurücksetzen
          </button>
        )}
        <button type="button" className={settingsStyles.row} data-tone="danger" onClick={signOut}>
          <LogOut size={18} aria-hidden="true" />
          Abmelden
        </button>
      </SettingsGroup>
      {resetting && <ResetDemoDialog onConfirm={resetDemo} onCancel={() => setResetting(false)} />}
    </div>
  );
}
