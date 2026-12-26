'use client';
// Handlungen auf dem öffentlichen Profil einer anderen Person: Melden, Blockieren, Freigeben (F-63 AK1, AK2, AK5).
import { Ban, Flag } from 'lucide-react';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { ConfirmDialog } from '@/components/event/confirm-dialog';
import { useBlockedUsers } from '@/hooks/use-blocked-users';
import { describeActionFailure } from '@/lib/events/failure-message';
import { moderationMessages, type ReportInput } from '@/lib/moderation/moderation-model';
import { ReportDialog } from './report-dialog';
import styles from './moderation.module.css';

type OpenDialog = 'none' | 'block' | 'report';

/**
 * Zeigt „Melden“ und „Blockieren“ (bzw. „Freigeben“) für eine andere Person. Gäste sehen nichts.
 * Eingaben: Kennung und Anzeigename der Person. Rückgabe: Abschnitt mit zwei Knöpfen und Dialogen.
 * Feature: F-63 AK1, AK2, AK5
 */
export function ModerationActions({ userId, displayName }: { userId: string; displayName: string }) {
  const { moderation, user, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const blocked = useBlockedUsers();
  const [dialog, setDialog] = useState<OpenDialog>('none');
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const isBlocked = blocked.status === 'ready' && blocked.people.some((person) => person.userId === userId);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showToast(success);
      setDialog('none');
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={styles.actions} aria-label="Melden und blockieren">
      <button type="button" className={styles.action} onClick={() => setDialog('report')}>
        <Flag size={16} aria-hidden="true" />
        Melden
      </button>
      {isBlocked ? (
        <button type="button" className={styles.action} disabled={busy} onClick={() => run(() => moderation.unblockUser(userId), moderationMessages.unblocked)}>
          Freigeben
        </button>
      ) : (
        <button type="button" className={styles.action} data-tone="danger" onClick={() => setDialog('block')}>
          <Ban size={16} aria-hidden="true" />
          Blockieren
        </button>
      )}
      {isBlocked && <p className={styles.hint}>Du hast {displayName} blockiert. Diese Person kann deinen Treffen nicht beitreten.</p>}
      <ConfirmDialog
        open={dialog === 'block'}
        title={`${displayName} blockieren?`}
        description="Die Person kann deinen Treffen nicht mehr beitreten und wird aus deinen kommenden Treffen entfernt. Du kannst sie im Profil wieder freigeben."
        confirmLabel="Blockieren"
        busy={busy}
        onConfirm={() => run(() => moderation.blockUser(userId), moderationMessages.blocked)}
        onCancel={() => setDialog('none')}
      />
      <ReportDialog
        key={dialog === 'report' ? 'offen' : 'zu'}
        open={dialog === 'report'}
        personName={displayName}
        busy={busy}
        onSubmit={(input: ReportInput) => run(() => moderation.reportUser(userId, input), moderationMessages.reported)}
        onCancel={() => setDialog('none')}
      />
    </section>
  );
}
