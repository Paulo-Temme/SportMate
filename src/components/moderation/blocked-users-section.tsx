'use client';
// Eigene Liste blockierter Personen mit „Freigeben“ im Profil (F-63 AK3).
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { SettingsGroup } from '@/components/settings/settings-group';
import settingsStyles from '@/components/settings/settings-group.module.css';
import { useBlockedUsers } from '@/hooks/use-blocked-users';
import { describeActionFailure } from '@/lib/events/failure-message';
import { moderationMessages } from '@/lib/moderation/moderation-model';
import styles from './moderation.module.css';

/**
 * Zeigt die blockierten Personen; ohne Einträge erscheint der Abschnitt nicht.
 * Rückgabe: Abschnitt oder nichts.
 * Feature: F-63 AK3
 */
export function BlockedUsersSection() {
  const { moderation, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const state = useBlockedUsers();
  const [busyId, setBusyId] = useState<string | null>(null);
  if (state.status !== 'ready' || state.people.length === 0) return null;

  const unblock = async (userId: string) => {
    setBusyId(userId);
    try {
      await moderation.unblockUser(userId);
      showToast(moderationMessages.unblocked);
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SettingsGroup id="blockierte-personen" title="Blockierte Personen">
      <ul className={settingsStyles.list}>
        {state.people.map((person) => (
          <li key={person.userId} className={styles.blockedRow}>
            <Link href={`/profil/${encodeURIComponent(person.userId)}`} className={styles.blockedName}>
              {person.displayName}
            </Link>
            <button type="button" className={styles.action} disabled={busyId === person.userId} onClick={() => unblock(person.userId)}>
              Freigeben
            </button>
          </li>
        ))}
      </ul>
    </SettingsGroup>
  );
}

/**
 * Hinweis für gesperrte Konten oben im Profil.
 * Rückgabe: Hinweis mit role="status" oder nichts.
 * Feature: F-63 AK8
 */
export function BannedNotice() {
  const { moderation, user, dataVersion } = useAppServices();
  const key = `${user?.id ?? ''}|${dataVersion}`;
  const [banned, setBanned] = useState<{ key: string; value: boolean }>({ key: '', value: false });

  useEffect(() => {
    let active = true;
    moderation
      .isOwnAccountBanned()
      .then((value) => active && setBanned({ key, value }))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [moderation, key]);

  if (banned.key !== key || !banned.value) return null;
  return (
    <p className={styles.banned} role="status">
      {moderationMessages.accountBanned} Du kannst keinen Treffen beitreten und keine erstellen. Wende dich bei Fragen an das Projektteam.
    </p>
  );
}
