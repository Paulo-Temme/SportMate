'use client';
// Auswahl der Freunde beim „Verbindlich buchen“: Häkchen, Vorschau je Person und Speichern der gleichmäßigen Aufteilung (F-73).
import { useState } from 'react';
import styles from '@/components/venues/venues.module.css';
import payStyles from '@/components/payments/payments.module.css';
import { buildFriendShares, listFriendCandidates } from '@/lib/payments/friend-split';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { PaymentShare } from '@/lib/payments/payment-model';
import { formatEuro } from '@/lib/venues/venue-presentation';

type FriendSplitFormProps = { targetCents: number; organizerId: string; onSave: (shares: PaymentShare[]) => Promise<void> };

/**
 * Häkchen für die wählbaren Demo-Personen, Vorschau „Name: Betrag“ und Knopf „Speichern“. Gespeichert wird in Auswahlreihenfolge.
 * Eingaben: Endpreis in Cent, Kennung der organisierenden Person, Speicherfunktion. Rückgabe: Formular.
 * Fehlerfälle: Meldung der Auswahl (z. B. keine Person gewählt) oder der Speicherprüfung erscheint mit `role="alert"`; dann wird nichts gespeichert.
 * Feature: F-73 AK4, AK7
 */
export function FriendSplitForm({ targetCents, organizerId, onSave }: FriendSplitFormProps) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const preview = buildFriendShares(targetCents, organizerId, chosen);

  const toggle = (userId: string) => {
    setError(null);
    setChosen((current) => (current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]));
  };

  const save = async () => {
    if (!preview.ok) {
      setError(preview.message);
      return;
    }
    setBusy(true);
    try {
      await onSave(preview.shares);
    } catch (failure) {
      setError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
      setBusy(false);
    }
  };

  return (
    <fieldset className={payStyles.step}>
      <legend className={payStyles.stepTitle}>Wer zahlt mit?</legend>
      <div className={payStyles.list}>
        {listFriendCandidates(organizerId).map((person) => (
          <label key={person.userId} className={payStyles.choice}>
            <input type="checkbox" checked={chosen.includes(person.userId)} onChange={() => toggle(person.userId)} />
            {person.displayName}
          </label>
        ))}
      </div>
      {preview.ok && (
        <ul className={payStyles.shareList}>
          {preview.shares.map((share) => (
            <li key={share.userId} className={payStyles.shareRow}>{`${share.displayName}: ${formatEuro(share.amountCents)}`}</li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="button" className={`${styles.secondary} ${payStyles.side}`} onClick={save} disabled={busy}>
        Speichern
      </button>
    </fieldset>
  );
}
