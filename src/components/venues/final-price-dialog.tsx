'use client';
// Dialog, in dem die Betreiberin beim Bestätigen den Endpreis festlegt; Feld mit Label, Meldung per aria-describedby (F-71, SM-R25).
import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { findFinalPriceError } from '@/lib/payments/final-price';
import { parseEuroInput } from '@/lib/payments/euro-input';
import styles from './final-price-dialog.module.css';

const subscribeNever = () => () => {};

type FinalPriceDialogProps = {
  /** Richtpreis in Cent, Vorbelegung des Feldes. */
  guidePriceCents: number;
  busy: boolean;
  /** Wird mit dem geprüften Endpreis in Cent aufgerufen. */
  onConfirm: (finalPriceCents: number) => void;
  onCancel: () => void;
};

/** Richtpreis als Eingabetext: ganze Euro ohne Nachkommastellen, sonst mit Komma. */
function toInputText(cents: number): string {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace('.', ',');
}

/**
 * Modaler Dialog „Endpreis (€)“. Der Dialog ist nur eingebaut, solange er offen ist (die Eingabe startet so immer neu).
 * Eingaben: Richtpreis für die Vorbelegung, ob eine Entscheidung läuft, Callbacks. Rückgabe: Dialog im Portal.
 * Fehlerfälle: ungültige Eingabe zeigt die Meldung am Feld und ruft `onConfirm` nicht auf.
 * Feature: F-71
 */
export function FinalPriceDialog({ guidePriceCents, busy, onConfirm, onCancel }: FinalPriceDialogProps) {
  const [text, setText] = useState(() => toInputText(guidePriceCents));
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const errorId = useId();
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  useDialogFocus({ open: inBrowser, container: dialog, initialFocus: field, onEscape: onCancel, escapeBlocked: busy });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cents = parseEuroInput(text.trim());
    const message = findFinalPriceError(cents);
    setError(message);
    if (message === null && cents !== null) onConfirm(cents);
  };

  if (!inBrowser) return null;
  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} onClick={busy ? undefined : onCancel} />
      <form ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-busy={busy} onSubmit={submit} noValidate>
        <h2 id={titleId} className={styles.title}>
          Anfrage bestätigen
        </h2>
        <p className={styles.description}>Der Endpreis ist der Gesamtbetrag der Buchung, den die Gruppe bezahlt. Der Richtpreis ist vorbelegt.</p>
        <label className={styles.label}>
          Endpreis (€)
          <input
            ref={field}
            className={styles.input}
            type="text"
            inputMode="decimal"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error === null ? undefined : errorId}
          />
        </label>
        {error !== null && (
          <p id={errorId} className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onCancel} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" className={styles.confirm} disabled={busy}>
            Bestätigen
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
