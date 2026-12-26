'use client';
// Rückfrage „Anfragen und Zahlungen wirklich löschen?“ mit Fokusfalle und Escape für „Demo zurücksetzen“ (F-81).
import { useId, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import styles from '@/components/venues/final-price-dialog.module.css';

const subscribeNever = () => () => {};

type ResetDemoDialogProps = {
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Modaler Dialog zum Zurücksetzen der Demo. Nur einbauen, solange er offen ist.
 * Eingaben: Callbacks für Bestätigen und Abbrechen. Rückgabe: Dialog im Portal.
 * Fehlerfälle: keine; Escape, Klick auf den Hintergrund und Abbrechen rufen `onCancel`.
 * Feature: F-81 AK6
 */
export function ResetDemoDialog({ onConfirm, onCancel }: ResetDemoDialogProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  useDialogFocus({ open: inBrowser, container: dialog, initialFocus: cancelButton, onEscape: onCancel });

  if (!inBrowser) return null;
  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} onClick={onCancel} />
      <div ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <h2 id={titleId} className={styles.title}>
          Anfragen und Zahlungen wirklich löschen?
        </h2>
        <p className={styles.description}>Alle Hallenanfragen und Zahlungen in diesem Browser werden gelöscht. Konto und Anmeldung bleiben. Das lässt sich nicht rückgängig machen.</p>
        <div className={styles.actions}>
          <button ref={cancelButton} type="button" className={styles.cancel} onClick={onCancel}>
            Abbrechen
          </button>
          <button type="button" className={styles.confirm} onClick={onConfirm}>
            Löschen
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
