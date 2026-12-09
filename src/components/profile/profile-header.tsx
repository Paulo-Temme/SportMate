// Kopf eines Profils: Initiale, Anzeigename, Ort und „Mitglied seit“ (F-03 AK5).
import { CalendarDays, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatMemberSince, type UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-page.module.css';

/**
 * Zeigt den Kopf eines Profils. Daneben optional eine Handlung (z. B. „Profil bearbeiten“).
 * Eingaben: Profil, optional Zusatzzeile (z. B. E-Mail nur für die Person selbst), optional Handlung.
 * Rückgabe: Kopfbereich mit Überschrift erster Ordnung.
 * Feature: F-03 AK5
 */
export function ProfileHeader({ profile, detail, action }: { profile: UserProfile; detail?: ReactNode; action?: ReactNode }) {
  const memberSince = formatMemberSince(profile.memberSince);
  return (
    <header className={styles.header}>
      <span className={styles.avatar} aria-hidden="true">
        {profile.displayName.trim().charAt(0).toUpperCase()}
      </span>
      <div className={styles.identity}>
        <h1 className={styles.name}>{profile.displayName}</h1>
        <ul className={styles.meta}>
          {profile.homeArea && (
            <li>
              <MapPin size={15} aria-hidden="true" />
              {profile.homeArea}
            </li>
          )}
          {memberSince && (
            <li>
              <CalendarDays size={15} aria-hidden="true" />
              Mitglied seit {memberSince}
            </li>
          )}
        </ul>
        {detail && <p className={styles.detail}>{detail}</p>}
      </div>
      {action && <div className={styles.headerAction}>{action}</div>}
    </header>
  );
}
