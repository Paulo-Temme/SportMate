// Stub, F-66: Aufteilung des Hallenbetrags auf die Teilnehmenden.
import type { PaymentPlan } from './payment-plan';
import type { PaymentShare } from './payment-model';

/** Stub, F-66. */
export function splitEvenly(targetCents: number, people: readonly { userId: string; displayName: string }[]): PaymentShare[] {
  void targetCents;
  return people.map((person) => ({ ...person, amountCents: 0 }));
}

/** Stub, F-66. */
export function findShareError(
  targetCents: number,
  shares: readonly PaymentShare[],
  participantIds: readonly string[],
  plan: PaymentPlan,
): { message: string; userId?: string } | null {
  void targetCents;
  void shares;
  void participantIds;
  void plan;
  return null;
}

/** Stub, F-66. */
export function describeSplitDrift(shares: readonly PaymentShare[], participantIds: readonly string[]): string | null {
  void shares;
  void participantIds;
  return null;
}
