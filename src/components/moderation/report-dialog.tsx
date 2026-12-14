'use client';
// Dialog „Person melden“ mit Grund und optionalem Text (F-63 AK5).
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import dialogStyles from '@/components/event/confirm-dialog.module.css';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { reportDetailsLimit, reportReasons, validateReport, type ReportInput, type ReportReason } from '@/lib/moderation/moderation-model';
import styles from './moderation.module.css';

const subscribeNever = () => () => {};

type ReportDialogProps = {
  open: boolean;
  personName: string;
  busy: boolean;
  onSubmit: (input: ReportInput) => void;
  onCancel: () => void;
};

/**
 * Modaler Dialog zum Melden. Grund ist Pflicht, Text optional (höchstens 500 Zeichen). Escape und Hintergrund brechen ab.
 * Eingaben: offen, Name der Person, beschäftigt, Callbacks. Rückgabe: Dialog oder nichts.
 * Feature: F-63 AK5
 */
export function ReportDialog({ open, personName, busy, onSubmit, onCancel }: ReportDialogProps) {
  const reduceMotion = useReducedMotion();
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  const dialog = useRef<HTMLFormElement>(null);
  const firstOption = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  useDialogFocus({ open: open && inBrowser, container: dialog, initialFocus: firstOption, onEscape: onCancel, escapeBlocked: busy });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = { reason: reason as ReportReason, details };
    const message = validateReport(input);
    setProblem(message);
    if (!message && !busy) onSubmit(input);
  };

  if (!inBrowser) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={dialogStyles.layer}>
          <motion.div className={dialogStyles.backdrop} onClick={busy ? undefined : onCancel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.form
            ref={dialog}
            className={`${dialogStyles.dialog} ${styles.reportDialog}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            noValidate
            onSubmit={submit}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          >
            <h2 id={titleId} className={dialogStyles.title}>
              {personName} melden
            </h2>
            <p className={dialogStyles.description}>Ab drei Meldungen von verschiedenen Personen wird das Konto gesperrt. Die Person erfährt nicht, wer gemeldet hat.</p>
            <fieldset className={styles.reasons}>
              <legend className={styles.legend}>Grund</legend>
              {(Object.keys(reportReasons) as ReportReason[]).map((key, index) => (
                <label key={key} className={styles.reason} data-selected={reason === key}>
                  <input ref={index === 0 ? firstOption : undefined} type="radio" name="grund" value={key} checked={reason === key} onChange={() => setReason(key)} />
                  {reportReasons[key]}
                </label>
              ))}
            </fieldset>
            <label className={styles.legend} htmlFor={`${titleId}-text`}>
              Was ist passiert? (optional)
            </label>
            <textarea id={`${titleId}-text`} className={styles.details} maxLength={reportDetailsLimit + 50} value={details} onChange={(event) => setDetails(event.target.value)} />
            {problem && (
              <p className={styles.problem} role="alert">
                {problem}
              </p>
            )}
            <div className={dialogStyles.actions}>
              <button type="button" className={dialogStyles.cancel} onClick={onCancel}>
                Abbrechen
              </button>
              <button type="submit" className={dialogStyles.confirm} data-tone="danger" disabled={busy}>
                Melden
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
