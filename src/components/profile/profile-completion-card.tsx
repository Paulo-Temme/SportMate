'use client';
// Fortschritt „Profil zu x % ausgefüllt“ mit fehlenden Angaben als Einstieg ins Bearbeiten (F-03 AK11).
import { Plus } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { describeProfileCompletion } from '@/lib/profile/profile-completion';
import type { UserProfile } from '@/lib/profile/profile-model';
import styles from './profile-page.module.css';

/**
 * Zeigt den Fortschritt des eigenen Profils; bei 100 % erscheint nichts.
 * Eingaben: Profil. Rückgabe: Abschnitt oder nichts. Fehler: keine.
 * Feature: F-03 AK11
 */
export function ProfileCompletionCard({ profile }: { profile: UserProfile }) {
  const reduceMotion = useReducedMotion();
  const { percent, missing } = describeProfileCompletion(profile);
  if (missing.length === 0) return null;
  return (
    <section className={styles.completion} aria-labelledby="profil-fortschritt">
      <div className={styles.completionTop}>
        <h2 id="profil-fortschritt" className={styles.completionTitle}>
          Profil zu {percent} % ausgefüllt
        </h2>
        <span className={styles.completionHint}>Mit Angaben finden dich andere leichter.</span>
      </div>
      <div className={styles.progress} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Fortschritt des Profils">
        <motion.span
          className={styles.progressFill}
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <ul className={styles.missing}>
        {missing.map((item) => (
          <li key={item}>
            <Link href="/profil/bearbeiten" className={styles.missingChip}>
              <Plus size={14} aria-hidden="true" />
              {item}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
