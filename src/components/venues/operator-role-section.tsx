'use client';
// Profil-Abschnitt „Hallen“: Betreiberrolle anzeigen (im Demo-Modus per Demo-Umschalter), Links zu „Meine Anfragen“ und zum Betreiberbereich (F-42, F-40).
import { Building2, ChevronRight, ClipboardList, Eye } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { SettingsGroup } from '@/components/settings/settings-group';
import settingsStyles from '@/components/settings/settings-group.module.css';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import styles from './venues.module.css';

/**
 * Betreiberrolle der angemeldeten Person und Einstiege in den Buchungspilot. Die Rolle vergibt das Projektteam (F-42 AK4);
 * nur im Demo-Modus gibt es den gekennzeichneten Umschalter „Demo: als Betreiber ansehen“.
 * Rückgabe: Abschnitt im Profil.
 * Feature: F-42
 */
export function OperatorRoleSection() {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const reduceMotion = useReducedMotion();
  const role = useVenueQuery((repository) => repository.isOperator(), 'rolle');
  const [busy, setBusy] = useState(false);
  const enabled = role.status === 'ready' && role.value;
  const canToggleDemoRole = typeof venues.setDemoOperatorRole === 'function';

  const toggle = async () => {
    if (!venues.setDemoOperatorRole) return;
    setBusy(true);
    try {
      await venues.setDemoOperatorRole(!enabled);
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsGroup id="hallen-titel" title="Hallen">
      {canToggleDemoRole ? (
        <div className={settingsStyles.row}>
          <Eye size={18} aria-hidden="true" />
          <span id="betreiber-schalter" className={settingsStyles.label}>Demo: als Betreiber ansehen</span>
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
      ) : (
        <p className={settingsStyles.info}>
          {enabled
            ? 'Dein Konto hat die Betreiberrolle.'
            : 'Hallen anbieten können nur Konten mit Betreiberrolle; die Rolle vergibt das Projektteam.'}
        </p>
      )}
      <Link href="/meine-anfragen" className={settingsStyles.row}>
        <ClipboardList size={18} aria-hidden="true" />
        <span className={settingsStyles.label}>Meine Anfragen</span>
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
      {enabled && (
        <Link href="/betreiber" className={settingsStyles.row}>
          <Building2 size={18} aria-hidden="true" />
          <span className={settingsStyles.label}>Betreiberbereich</span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </SettingsGroup>
  );
}
