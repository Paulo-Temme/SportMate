// Eigene Angaben kompakt im Profilkopf: Kurztext als Zeile, Sportarten als Chips mit Symbol und Niveau (F-03 AK1, AK5, AK12).
import { SportIcon } from '@/components/event/sport-icon';
import type { UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-hero.module.css';

/**
 * Zeigt nur, was ausgefüllt ist; ein leeres Profil ergibt nichts.
 * Eingaben: Kurztext und Sportarten. Rückgabe: Block für den dunklen Kopf oder nichts. Fehler: keine.
 * Feature: F-03 AK1, AK5, AK10, AK12
 */
export function ProfileHeroAbout({ bio, sports }: Pick<UserProfile, 'bio' | 'sports'>) {
  if (!bio && sports.length === 0) return null;
  return (
    <div className={styles.about}>
      {bio && <p className={styles.bio}>{bio}</p>}
      {sports.length > 0 && (
        <ul className={styles.chips} aria-label="Sportarten">
          {sports.map((skill) => (
            <li key={skill.sport} className={styles.chip}>
              <SportIcon sport={skill.sport} size={16} />
              <span className={styles.chipName}>{skill.sport}</span>
              <span className={styles.chipLevel}>{skill.level}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
