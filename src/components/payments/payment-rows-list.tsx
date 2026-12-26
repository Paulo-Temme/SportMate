// Liste „Zahlungen“ mit klaren Zeilen: wer hat was wann bezahlt (F-78).
import styles from '@/components/venues/venues.module.css';
import { describePaymentRow, type PaymentRow } from '@/lib/payments/payment-rows';

/**
 * Zeigt Zahlungszeilen als Liste. Eingaben: Zeilen, ob Namen erscheinen (Eingeladene sehen nur die eigene Zeile ohne Namen).
 * Rückgabe: Liste mit Namen „Zahlungen“ oder nichts ohne Zeilen. Feature: F-78 AK4, AK5
 */
export function PaymentRowsList({ rows, showNames }: { rows: readonly PaymentRow[]; showNames: boolean }) {
  if (rows.length === 0) return null;
  return (
    <ul className={styles.paymentList} aria-label="Zahlungen">
      {rows.map((row) => (
        <li key={row.name} className={styles.paymentRow}>
          {describePaymentRow(row, showNames)}
        </li>
      ))}
    </ul>
  );
}
