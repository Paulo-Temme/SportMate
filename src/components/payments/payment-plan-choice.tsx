'use client';
// Auswahl der Zahlungsart einer Buchung: „Voller Betrag“ oder „Anzahlung“ mit Prozent (F-65).
import { useId, useState } from 'react';
import styles from '@/components/venues/venues.module.css';
import payStyles from '@/components/payments/payments.module.css';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { findPaymentPlanError, type PaymentPlan } from '@/lib/payments/payment-plan';

type Props = {
  /** Gespeicherte Zahlungsart, mit der die Auswahl startet. */
  plan: PaymentPlan;
  /** Anteil in Cent, gegen den die Anzahlung geprüft wird (Stripe-Mindestbetrag). */
  shareCents: number;
  /** Speichert die Zahlungsart. Darf `PaymentError` werfen. */
  onSave: (plan: PaymentPlan) => Promise<void>;
};

function buildPlan(mode: PaymentPlan['mode'], percentText: string): PaymentPlan {
  if (mode === 'full') return { mode: 'full' };
  return { mode: 'deposit', depositPercent: percentText.trim() === '' ? Number.NaN : Number(percentText) };
}

/**
 * Auswahl „Voller Betrag“ oder „Anzahlung“ mit Zahlenfeld „Prozent“ und Knopf „Speichern“.
 * Eingaben: gespeicherte Zahlungsart, Anteil, Speicherfunktion. Fehlerfälle: Meldungen zum Prozentwert erscheinen am Feld
 * (`aria-describedby`), Fehler beim Speichern mit `role="alert"`; bei Fehlern wird nichts gespeichert.
 * Feature: F-65 AK10
 */
export function PaymentPlanChoice({ plan, shareCents, onSave }: Props) {
  const [mode, setMode] = useState<PaymentPlan['mode']>(plan.mode);
  const [percentText, setPercentText] = useState(plan.mode === 'deposit' ? String(plan.depositPercent) : '');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const name = useId();
  const errorId = `${name}-error`;

  const save = async () => {
    const chosen = buildPlan(mode, percentText);
    const message = findPaymentPlanError(chosen, [shareCents]);
    setFieldError(message);
    setSaveError(null);
    if (message !== null) return;
    setBusy(true);
    try {
      await onSave(chosen);
    } catch (failure) {
      setSaveError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
    } finally {
      setBusy(false);
    }
  };

  return (
    <fieldset className={payStyles.step}>
      <legend className={payStyles.stepTitle}>Zahlungsart</legend>
      <div className={payStyles.choices}>
        <label className={payStyles.choice}>
          <input type="radio" name={name} checked={mode === 'full'} onChange={() => setMode('full')} /> Voller Betrag
        </label>
        <label className={payStyles.choice}>
          <input type="radio" name={name} checked={mode === 'deposit'} onChange={() => setMode('deposit')} /> Anzahlung
        </label>
      </div>
      <label className={payStyles.field}>
        Prozent
        <input
          type="number"
          inputMode="numeric"
          value={percentText}
          disabled={mode !== 'deposit'}
          onChange={(event) => setPercentText(event.target.value)}
          aria-invalid={fieldError !== null}
          aria-describedby={fieldError === null ? undefined : errorId}
        />
      </label>
      {fieldError && (
        <p id={errorId} role="alert">
          {fieldError}
        </p>
      )}
      <button type="button" className={`${styles.secondary} ${payStyles.side}`} onClick={save} disabled={busy} aria-busy={busy}>
        Speichern
      </button>
      {saveError && <p role="alert">{saveError}</p>}
    </fieldset>
  );
}
