// Zählt, wie viele Anteile einer Aufteilung bezahlt sind, und findet den Anteil einer Person (F-67).
import type { PaymentRecord, PaymentShare } from './payment-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';

/** Stand der Aufteilung: bezahlte Anteile und Anteile mit Betrag über 0. */
export type ShareProgress = { paidCount: number; totalCount: number };

/**
 * Zählt die bezahlten Anteile. Es zählen nur Anteile über 0 Cent; „bezahlt“ heißt: Summe der Zahlungen der Person
 * zu dieser Aufteilung ist mindestens der App-Betrag (bei Anzahlung nur die Anzahlung).
 * Eingaben: Anteile, verbuchte Zahlungen der Buchung, Zahlungsart. Rückgabe: Zähler. Fehlerfälle: wirft nie.
 * Feature: F-67 AK1 bis AK4
 */
export function summarizeShareProgress(shares: readonly PaymentShare[], payments: readonly PaymentRecord[], plan: PaymentPlan): ShareProgress {
  const due = shares.filter((share) => share.amountCents > 0);
  const paid = due.filter((share) => {
    const paidCents = payments.filter((payment) => payment.payerId === share.userId).reduce((sum, payment) => sum + payment.amountCents, 0);
    return paidCents >= calculateAppAmount(share.amountCents, plan).appCents;
  });
  return { paidCount: paid.length, totalCount: due.length };
}

/**
 * Beschreibt den Stand als Text „1 von 2 bezahlt“.
 * Eingaben: Zähler. Rückgabe: Text. Fehlerfälle: wirft nie.
 * Feature: F-67 AK1
 */
export function describeShareProgress(progress: ShareProgress): string {
  return `${progress.paidCount} von ${progress.totalCount} bezahlt`;
}

/**
 * Findet den Anteil einer Person.
 * Eingaben: Anteile, Konto der betrachtenden Person. Rückgabe: Anteil oder `null`. Fehlerfälle: wirft nie.
 * Feature: F-67 AK5, AK7
 */
export function findViewerShare(shares: readonly PaymentShare[], viewerId: string): PaymentShare | null {
  return shares.find((share) => share.userId === viewerId) ?? null;
}

/**
 * Meldet, ob alle bezahlt haben. Wahr genau dann, wenn es Anteile über 0 gibt und jede dieser Personen ihren App-Betrag erreicht hat.
 * Eingaben: Anteile, verbuchte Zahlungen der Buchung, Zahlungsart. Rückgabe: Wahrheitswert. Fehlerfälle: wirft nie.
 * Feature: F-73 AK1
 */
export function isFullyPaid(shares: readonly PaymentShare[], payments: readonly PaymentRecord[], plan: PaymentPlan): boolean {
  const progress = summarizeShareProgress(shares, payments, plan);
  return progress.totalCount > 0 && progress.paidCount === progress.totalCount;
}
