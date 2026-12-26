// Kopf eines Profils als dunkle Kachel: Initiale, Name, Ort, Altersgruppe, „Mitglied seit“, optional eigene Angaben, Kennzahlen und Handlung (F-03 AK5, AK7, AK12).
import { CalendarDays, MapPin, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatMemberSince, type UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-hero.module.css';

// Spielfeldlinien als ruhige Linienzeichnung („Die Stadt ist das Spielfeld“), rein dekorativ.
function CourtLines() {
  return (
    <svg className={styles.court} viewBox="0 0 240 160" fill="none" aria-hidden="true" focusable="false">
      <rect x="8" y="8" width="224" height="144" rx="6" />
      <line x1="120" y1="8" x2="120" y2="152" />
      <circle cx="120" cy="80" r="26" />
      <rect x="8" y="46" width="34" height="68" />
      <rect x="198" y="46" width="34" height="68" />
    </svg>
  );
}

type ProfileHeroProps = { profile: UserProfile; detail?: ReactNode; action?: ReactNode; about?: ReactNode; stats?: ReactNode };

/**
 * Zeigt den Kopf eines Profils.
 * Eingaben: Profil, optional Zusatzzeile (z. B. E-Mail nur für die Person selbst), Handlung, Angaben unter dem Namen und Kennzahlen.
 * Rückgabe: Kopfbereich mit Überschrift erster Ordnung.
 * Feature: F-03 AK5, AK7
 */
export function ProfileHero({ profile, detail, action, about, stats }: ProfileHeroProps) {
  const memberSince = formatMemberSince(profile.memberSince);
  return (
    <header className={styles.hero}>
      <CourtLines />
      <div className={styles.top}>
        <span className={styles.avatar} aria-hidden="true">
          {profile.displayName.trim().charAt(0).toUpperCase()}
        </span>
        {action && <div className={styles.action}>{action}</div>}
      </div>
      <div className={styles.identity}>
        <h1 className={styles.name}>{profile.displayName}</h1>
        <ul className={styles.meta}>
          {profile.homeArea && (
            <li>
              <MapPin size={15} aria-hidden="true" />
              {profile.homeArea}
            </li>
          )}
          {profile.ageGroup && (
            <li data-testid="profile-age-group">
              <UserRound size={15} aria-hidden="true" />
              <span>{profile.ageGroup}</span> Jahre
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
      {about}
      {stats}
    </header>
  );
}
