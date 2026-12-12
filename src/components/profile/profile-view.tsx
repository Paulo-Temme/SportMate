'use client';
// Profil: angemeldet Name, E-Mail, eigene Treffen, Hallen (Betreiberrolle) und Abmelden; als Gast Anmelden und Registrieren (F-01, F-24, F-42).
import { LogOut, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { clearDemoState } from '@/lib/data/clear-demo-state';
import { describeActionFailure } from '@/lib/events/failure-message';
import { OperatorRoleSection } from '@/components/venues/operator-role-section';
import { ProfileSummary } from './profile-summary';
import { ResetDemoDialog } from './reset-demo-dialog';
import styles from './profile-view.module.css';

/**
 * Zeigt die angemeldete Person oder die Einstiege für Gäste.
 * Rückgabe: Profilansicht; während die Anmeldung geprüft wird, ein Skelett.
 * Feature: F-01
 */
export function ProfileView() {
  const { auth, user, authReady, mode, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const [resetting, setResetting] = useState(false);

  if (!authReady) return <div className={styles.skeleton} aria-busy="true" aria-label="Profil wird geladen" />;

  if (!user) {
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
      <h1 className={styles.title}>Profil</h1>
      <div className={styles.card}>
        <span className={styles.avatar} aria-hidden="true">
          {user.displayName.charAt(0).toUpperCase()}
        </span>
        <div className={styles.identity}>
          <p className={styles.name}>{user.displayName}</p>
          <p className={styles.email}>{user.email ?? 'Demo-Person ohne E-Mail'}</p>
        </div>
      </div>
      <ProfileSummary />
      <OperatorRoleSection />
      {mode === 'local' && <p className={styles.note}>Demo-Modus: Konto, Anmeldung, Anfragen und Zahlungen liegen nur in diesem Browser.</p>}
      {mode === 'local' && (
        <button type="button" className={styles.signOut} onClick={() => setResetting(true)}>
          <RotateCcw size={18} aria-hidden="true" />
          Demo zurücksetzen
        </button>
      )}
      {resetting && <ResetDemoDialog onConfirm={resetDemo} onCancel={() => setResetting(false)} />}
      <button type="button" className={styles.signOut} onClick={signOut}>
        <LogOut size={18} aria-hidden="true" />
        Abmelden
      </button>
    </div>
  );
}
