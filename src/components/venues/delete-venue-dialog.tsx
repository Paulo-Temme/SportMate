'use client';
// Rückfrage „Halle wirklich löschen?“ mit Fokusfalle und Escape; Fehlermeldung im Dialog (F-77).
import { useId, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import styles from './final-price-dialog.module.css';

const subscribeNever = () => () => {};

type DeleteVenueDialogProps = {
  venueName: string;
  busy: boolean;
  /** Meldung eines gescheiterten Löschens, sonst `null`. */
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Modaler Dialog zum Löschen einer Halle. Nur einbauen, solange er offen ist.
 * Eingaben: Hallenname, ob das Löschen läuft, Fehlermeldung, Callbacks. Rückgabe: Dialog im Portal.
 * Fehlerfälle: keine; die Meldung kommt von außen und erscheint mit `role="alert"`. Escape und Abbrechen rufen `onCancel`.
 * Feature: F-77
 */
export function DeleteVenueDialog({ venueName, busy, error, onConfirm, onCancel }: DeleteVenueDialogProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  useDialogFocus({ open: inBrowser, container: dialog, initialFocus: cancelButton, onEscape: onCancel, escapeBlocked: busy });

  if (!inBrowser) return null;
  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} onClick={busy ? undefined : onCancel} />
      <div ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-busy={busy} tabIndex={-1}>
        <h2 id={titleId} className={styles.title}>
          Halle wirklich löschen?
        </h2>
        <p className={styles.description}>
          „{venueName}“ wird gelöscht. Offene und bestätigte Anfragen werden storniert. Das lässt sich nicht rückgängig machen.
        </p>
        {error !== null && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button ref={cancelButton} type="button" className={styles.cancel} onClick={onCancel} disabled={busy}>
            Abbrechen
          </button>
          <button type="button" className={styles.confirm} onClick={onConfirm} disabled={busy}>
            Löschen
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
