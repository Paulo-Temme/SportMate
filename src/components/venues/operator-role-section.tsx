'use client';
// Profil-Abschnitt „Hallen“: Rolle „Betreiber“ schalten, Links zu „Meine Anfragen“ und zum Betreiberbereich (F-36, F-33).
import { ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import styles from './venues.module.css';

/**
 * Schalter für die Betreiberrolle der angemeldeten Person und Einstiege in den Buchungspilot.
 * Rückgabe: Abschnitt im Profil.
 * Feature: F-36
 */
export function OperatorRoleSection() {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const reduceMotion = useReducedMotion();
  const role = useVenueQuery((repository) => repository.isOperator(), 'rolle');
  const [busy, setBusy] = useState(false);
  const enabled = role.status === 'ready' && role.value;

  const toggle = async () => {
    setBusy(true);
    try {
      await venues.setOperator(!enabled);
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={styles.section} aria-labelledby="hallen-titel">
      <h2 id="hallen-titel" className={styles.sectionTitle}>
        Hallen
      </h2>
      <div className={styles.switchRow}>
        <span id="betreiber-schalter">Ich biete Hallen an (Betreiber)</span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-labelledby="betreiber-schalter"
          className={styles.switch}
          disabled={busy || role.status !== 'ready'}
          onClick={toggle}
        >
          <motion.span
            className={styles.switchKnob}
            animate={{ x: enabled ? 20 : 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 600, damping: 32 }}
          />
        </button>
      </div>
      <Link href="/meine-anfragen" className={styles.linkRow}>
        Meine Anfragen
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
      {enabled && (
        <Link href="/betreiber" className={styles.linkRow}>
          Betreiberbereich
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}
