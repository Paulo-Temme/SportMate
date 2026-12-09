// Zahlknopf mit Hinweis zur Testzahlung und, bei Anzahlung, dem Rest vor Ort (F-64, F-65, F-67).
import styles from '@/components/venues/venues.module.css';
import { calculateAppAmount, type PaymentPlan } from '@/lib/payments/payment-plan';
import { formatEuro } from '@/lib/venues/venue-presentation';

/**
 * Beschriftung des Zahlknopfs: „Anzahlung bezahlen“ bei Anzahlung, „Anteil bezahlen“ bei Aufteilung, sonst „Halle bezahlen“.
 * Eingaben: Zahlungsart, ob die Buchung aufgeteilt ist. Rückgabe: Text. Feature: F-64, F-65, F-66
 */
export function describePayLabel(plan: PaymentPlan, isSplit: boolean): string {
  if (plan.mode === 'deposit') return 'Anzahlung bezahlen';
  return isSplit ? 'Anteil bezahlen' : 'Halle bezahlen';
}

type PayButtonProps = { label: string; plan: PaymentPlan; shareCents: number; amountCents: number; busy: boolean; onPay: () => void };

/**
 * Knopf „<Beschriftung>: 25 € (Testmodus)“ mit Hinweis; während der Weiterleitung deaktiviert („Weiter zu Stripe …“, `aria-busy`).
 * Eingaben: Beschriftung, Zahlungsart, Anteil und App-Betrag in Cent, Ladezustand, Klick-Funktion. Feature: F-64, F-65, F-67
 */
export function PayButton({ label, plan, shareCents, amountCents, busy, onPay }: PayButtonProps) {
  return (
    <>
      <button type="button" className={styles.primary} onClick={onPay} disabled={busy} aria-busy={busy}>
        {busy ? 'Weiter zu Stripe …' : `${label}: ${formatEuro(amountCents)} (Testmodus)`}
      </button>
      {plan.mode === 'deposit' && <p className={styles.meta}>{`Rest ${formatEuro(calculateAppAmount(shareCents, plan).onSiteCents)} vor Ort`}</p>}
      <p className={styles.meta}>Testzahlung über Stripe – es wird kein echtes Geld abgebucht.</p>
    </>
  );
}
