// Stub, F-67: zählt, wie viele Anteile bezahlt sind.
import type { PaymentRecord, PaymentShare } from './payment-model';
import type { PaymentPlan } from './payment-plan';

/** Stand der Aufteilung. Stub, F-67. */
export type ShareProgress = { paidCount: number; totalCount: number };

/** Stub, F-67. */
export function summarizeShareProgress(shares: readonly PaymentShare[], payments: readonly PaymentRecord[], plan: PaymentPlan): ShareProgress {
  void shares;
  void payments;
  void plan;
  return { paidCount: 0, totalCount: 0 };
}

/** Stub, F-67. */
export function describeShareProgress(progress: ShareProgress): string {
  void progress;
  return '';
}

/** Stub, F-67. */
export function findViewerShare(shares: readonly PaymentShare[], viewerId: string): PaymentShare | null {
  void shares;
  void viewerId;
  return null;
}
