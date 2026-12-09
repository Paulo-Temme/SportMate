// Inhalt eines Profils: Über mich, Sportarten mit Niveau, Altersgruppe; Hinweise statt leerer Flächen (F-03 AK1, AK3, AK10).
import { SportIcon } from '@/components/event/sport-icon';
import { skillLevels, type SkillLevel, type UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-page.module.css';

// Niveau als drei Punkte; die Bedeutung steht zusätzlich als Text daneben.
function LevelDots({ level }: { level: SkillLevel }) {
  const filled = skillLevels.indexOf(level) + 1;
  return (
    <span className={styles.levelDots} aria-hidden="true">
      {skillLevels.map((name, index) => (
        <span key={name} className={styles.levelDot} data-filled={index < filled} />
      ))}
    </span>
  );
}

/**
 * Zeigt Über mich, Sportarten und Altersgruppe. Für die eigene Person mit Aufforderung, für andere mit „Noch keine Angaben.“.
 * Eingaben: Profil, `own` = eigenes Profil. Rückgabe: Abschnitte. Fehler: keine.
 * Feature: F-03 AK1, AK3, AK10
 */
export function ProfileDetails({ profile, own }: { profile: UserProfile; own: boolean }) {
  const emptyText = own ? 'Erzähl kurz, was du gern spielst.' : 'Noch keine Angaben.';
  return (
    <>
      <section className={styles.section} aria-labelledby="ueber-mich">
        <h2 id="ueber-mich" className={styles.sectionTitle}>
          Über mich
        </h2>
        {profile.bio ? <p className={styles.bio}>{profile.bio}</p> : <p className={styles.empty}>{emptyText}</p>}
      </section>
      <section className={styles.section} aria-labelledby="sportarten">
        <h2 id="sportarten" className={styles.sectionTitle}>
          Sportarten
        </h2>
        {profile.sports.length === 0 ? (
          <p className={styles.empty}>{own ? 'Noch keine Sportart gewählt.' : 'Noch keine Angaben.'}</p>
        ) : (
          <ul className={styles.skills}>
            {profile.sports.map((skill) => (
              <li key={skill.sport} className={styles.skill}>
                <SportIcon sport={skill.sport} size={18} />
                <span className={styles.skillName}>{skill.sport}</span>
                <span className={styles.skillLevel}>
                  <LevelDots level={skill.level} />
                  {skill.level}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>Altersgruppe</dt>
          <dd>{profile.ageGroup ?? 'keine Angabe'}</dd>
        </div>
      </dl>
    </>
  );
}
