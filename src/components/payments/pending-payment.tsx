// Anzeige „Zahlung läuft noch.“ mit Knopf „Zahlung prüfen“ an Stelle des Zahlknopfs (F-79).
import styles from '@/components/venues/venues.module.css';
import payStyles from '@/components/payments/payments.module.css';
import { paymentMessages } from '@/lib/payments/payment-messages';

/**
 * Zeigt, dass eine Zahlung läuft, und bietet „Zahlung prüfen“ an; während der Prüfung ist der Knopf gesperrt.
 * Eingaben: Prüfen-Funktion, Ladezustand. Rückgabe: Block mit Hinweis (`role="status"`) und Knopf. Fehlerfälle: keine, Meldungen zeigt der Aufrufer.
 * Feature: F-79 AK6, AK7
 */
export function PendingPayment({ busy, onVerify }: { busy: boolean; onVerify: () => void }) {
  return (
    <div className={payStyles.payBlock}>
      <p role="status" className={styles.meta}>
        {paymentMessages.checkoutPending}
      </p>
      <button type="button" className={`${styles.secondary} ${payStyles.main}`} onClick={onVerify} disabled={busy} aria-busy={busy}>
        Zahlung prüfen
      </button>
    </div>
  );
}
