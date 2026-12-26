'use client';
// Inhalt des öffentlichen Profils: Sportarten als Kacheln mit Niveau-Balken, Über mich (Altersgruppe steht im Kopf); Hinweise statt leerer Flächen (F-03 AK3, AK10).
import { motion, useReducedMotion } from 'motion/react';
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
 * Zeigt Sportarten und Über mich; die Altersgruppe steht im Kopf (`ProfileHero`). Fehlt etwas, steht dort „Noch keine Angaben.“.
 * Eingaben: Profil. Rückgabe: Abschnitte. Fehler: keine.
 * Feature: F-03 AK3, AK10, AK12
 */
export function ProfileDetails({ profile }: { profile: UserProfile }) {
  return (
    <>
      <section className={styles.section} aria-labelledby="sportarten">
        <h2 id="sportarten" className={styles.sectionTitle}>
          Sportarten
        </h2>
        {profile.sports.length === 0 && <p className={styles.empty}>Noch keine Angaben.</p>}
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
        </ul>
      </section>
      <section className={styles.section} aria-labelledby="ueber-mich">
        <h2 id="ueber-mich" className={styles.sectionTitle}>
          Über mich
        </h2>
        {profile.bio ? <p className={styles.bio}>{profile.bio}</p> : <p className={styles.empty}>Noch keine Angaben.</p>}
      </section>
    </>
  );
}
