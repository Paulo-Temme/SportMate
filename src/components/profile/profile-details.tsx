'use client';
// Inhalt eines Profils: Über mich, Sportarten als Kacheln mit Niveau-Balken, Altersgruppe; Hinweise statt leerer Flächen (F-03 AK1, AK3, AK10).
import { Plus } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { SportIcon } from '@/components/event/sport-icon';
import { skillLevels, type SkillLevel, type UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-page.module.css';

// Niveau als drei Balkenstücke, die sich beim Erscheinen nacheinander füllen; der Text daneben trägt die Bedeutung.
function LevelBar({ level, delay }: { level: SkillLevel; delay: number }) {
  const reduceMotion = useReducedMotion();
  const filled = skillLevels.indexOf(level) + 1;
  return (
    <span className={styles.levelBar} aria-hidden="true">
      {skillLevels.map((name, index) => (
        <span key={name} className={styles.levelSegment}>
          {index < filled && (
            <motion.span
              className={styles.levelFill}
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.3, delay: delay + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </span>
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
      <section className={styles.section} aria-labelledby="sportarten">
        <h2 id="sportarten" className={styles.sectionTitle}>
          Sportarten
        </h2>
        {profile.sports.length === 0 && !own && <p className={styles.empty}>Noch keine Angaben.</p>}
        <ul className={styles.skills}>
          {profile.sports.map((skill, index) => (
            <li key={skill.sport} className={styles.skill}>
              <span className={styles.skillIcon}>
                <SportIcon sport={skill.sport} size={22} />
              </span>
              <span className={styles.skillText}>
                <span className={styles.skillName}>{skill.sport}</span>
                <span className={styles.skillLevel}>{skill.level}</span>
              </span>
              <LevelBar level={skill.level} delay={index * 0.06} />
            </li>
          ))}
          {own && (
            <li>
              <Link href="/profil/bearbeiten" className={styles.addSkill}>
                <Plus size={18} aria-hidden="true" />
                {profile.sports.length === 0 ? 'Noch keine Sportart gewählt.' : 'Sportart hinzufügen'}
              </Link>
            </li>
          )}
        </ul>
      </section>
      <section className={styles.section} aria-labelledby="ueber-mich">
        <h2 id="ueber-mich" className={styles.sectionTitle}>
          Über mich
        </h2>
        {profile.bio ? <p className={styles.bio}>{profile.bio}</p> : <p className={styles.empty}>{emptyText}</p>}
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
