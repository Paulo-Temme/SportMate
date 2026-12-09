'use client';
// Dialog „Kosten aufteilen“: Teilnehmende des gekoppelten Treffens laden, gleichmäßig oder mit eigenen Beträgen aufteilen (F-66, SM-R25).
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useAppServices } from '@/components/app/app-services';
import styles from '@/components/venues/final-price-dialog.module.css';
import { useDialogFocus } from '@/hooks/use-dialog-focus';
import { findShareError, splitEvenly, type ShareError } from '@/lib/payments/cost-split';
import { parseEuroInput } from '@/lib/payments/euro-input';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { PaymentShare } from '@/lib/payments/payment-model';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import { formatEuro } from '@/lib/venues/venue-presentation';

const subscribeNever = () => () => {};

type Person = { userId: string; displayName: string };
type Mode = 'even' | 'custom';
type People = { status: 'loading' } | { status: 'error' } | { status: 'ready'; people: Person[] };

type Props = {
  /** Endpreis der Buchung in Cent. */
  targetCents: number;
  eventId: string;
  plan: PaymentPlan;
  /** Speichert die Aufteilung und liefert die gespeicherten Anteile. Darf `PaymentError` werfen. */
  onSave: (shares: PaymentShare[]) => Promise<void>;
  onClose: () => void;
};

/** Cent als Eingabetext: ganze Euro ohne Nachkommastellen, sonst mit Komma. */
function toInputText(cents: number): string {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace('.', ',');
}

function usePeople(eventId: string): People {
  const { events } = useAppServices();
  const [people, setPeople] = useState<People>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    events
      .listParticipants(eventId)
      .then((entries) => active && setPeople({ status: 'ready', people: entries.map(({ userId, displayName }) => ({ userId, displayName })) }))
      .catch(() => active && setPeople({ status: 'error' }));
    return () => {
      active = false;
    };
  }, [events, eventId]);
  return people;
}

/** Liest die Eingaben der Felder; `error` nennt das erste nicht lesbare Feld. */
function readCustomShares(people: readonly Person[], texts: Readonly<Record<string, string>>): { shares: PaymentShare[]; error: ShareError | null } {
  const shares = people.map((person) => ({ ...person, amountCents: parseEuroInput((texts[person.userId] ?? '').trim()) }));
  const unreadable = shares.find((share) => share.amountCents === null);
  const readable = shares.map((share) => ({ ...share, amountCents: share.amountCents ?? 0 }));
  return { shares: readable, error: unreadable ? { message: paymentMessages.euroInputInvalid, userId: unreadable.userId } : null };
}

function ReadyForm({ people, targetCents, plan, onSave, onClose, titleId }: Props & { people: Person[]; titleId: string }) {
  const [mode, setMode] = useState<Mode>('even');
  const [texts, setTexts] = useState<Record<string, string>>(() => Object.fromEntries(splitEvenly(targetCents, people).map((share) => [share.userId, toInputText(share.amountCents)])));
  const [error, setError] = useState<ShareError | null>(null);
  const [busy, setBusy] = useState(false);
  const name = useId();
  const errorId = useId();
  const evenShares = splitEvenly(targetCents, people);
  const custom = readCustomShares(people, texts);
  const customSum = custom.shares.reduce((sum, share) => sum + share.amountCents, 0);

  const save = async () => {
    const candidate = mode === 'even' ? { shares: evenShares, error: null } : custom;
    const failure = candidate.error ?? findShareError(targetCents, candidate.shares, people.map((person) => person.userId), plan);
    setError(failure);
    if (failure) return;
    setBusy(true);
    try {
      await onSave(candidate.shares);
    } catch (thrown) {
      setError({ message: thrown instanceof PaymentError ? thrown.message : paymentMessages.unavailable });
      setBusy(false);
    }
  };

  return (
    <>
      <h2 id={titleId} className={styles.title}>
        Kosten aufteilen
      </h2>
      <p className={styles.description}>Der Endpreis von {formatEuro(targetCents)} wird auf die Teilnehmenden des Treffens verteilt.</p>
      <fieldset>
        <label>
          <input type="radio" name={name} checked={mode === 'even'} onChange={() => setMode('even')} /> Gleichmäßig
        </label>
        <label>
          <input type="radio" name={name} checked={mode === 'custom'} onChange={() => setMode('custom')} /> Eigene Beträge
        </label>
      </fieldset>
      {mode === 'even' ? (
        <p>{evenShares.map((share) => `${share.displayName} ${formatEuro(share.amountCents)}`).join(' · ')}</p>
      ) : (
        <>
          {people.map((person) => (
            <label key={person.userId} className={styles.label}>
              {person.displayName}
              <input
                className={styles.input}
                type="text"
                inputMode="decimal"
                value={texts[person.userId] ?? ''}
                onChange={(event) => setTexts((current) => ({ ...current, [person.userId]: event.target.value }))}
                aria-invalid={error?.userId === person.userId}
                aria-describedby={error?.userId === person.userId ? errorId : undefined}
              />
            </label>
          ))}
          <p>{`Summe ${formatEuro(customSum)} von ${formatEuro(targetCents)}`}</p>
        </>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error.message}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onClose} disabled={busy}>
          Abbrechen
        </button>
        <button type="button" className={styles.confirm} onClick={save} disabled={busy} aria-busy={busy}>
          Speichern
        </button>
      </div>
    </>
  );
}

/**
 * Modaler Dialog „Kosten aufteilen“ mit Fokusfalle; Escape schließt ohne Speichern.
 * Eingaben: Endpreis, Kennung des gekoppelten Treffens, Zahlungsart, Speicher- und Schließfunktion.
 * Fehlerfälle: Laden der Teilnehmenden schlägt fehl → feste Meldung; ungültige Eingaben zeigen die Meldung (am Feld per
 * `aria-describedby` oder allgemein mit `role="alert"`) und rufen `onSave` nicht auf.
 * Feature: F-66 AK17
 */
export function CostSplitDialog(props: Props) {
  const people = usePeople(props.eventId);
  const container = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  useDialogFocus({ open: inBrowser, container, onEscape: props.onClose });

  if (!inBrowser) return null;
  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} onClick={props.onClose} />
      <div ref={container} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        {people.status === 'ready' ? (
          <ReadyForm {...props} people={people.people} titleId={titleId} />
        ) : (
          <>
            <h2 id={titleId} className={styles.title}>
              Kosten aufteilen
            </h2>
            {people.status === 'loading' ? (
              <p aria-busy="true">Teilnehmende werden geladen …</p>
            ) : (
              <p role="alert">{paymentMessages.participantsLoadFailed}</p>
            )}
            <div className={styles.actions}>
              <button type="button" className={styles.cancel} onClick={props.onClose}>
                Schließen
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
