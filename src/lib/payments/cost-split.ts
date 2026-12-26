// Aufteilung des Hallenbetrags auf die Teilnehmenden: gleichmäßig, Prüfung eigener Beträge, Änderung der Teilnehmerliste (F-66).
import { formatEuro } from '../venues/venue-presentation';
import { paymentMessageBuilders, paymentMessages } from './payment-messages';
import { paymentLimits, type PaymentShare } from './payment-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';

/** Ein Prüffehler der Aufteilung, optional mit der Person, an deren Feld er erscheint. */
export type ShareError = { message: string; userId?: string };

/**
 * Teilt einen Betrag gleichmäßig auf. Der Rest (kleiner als die Personenzahl) geht als je 1 Cent an die ersten Personen.
 * Rechnet ganzzahlig: `Rest = Ziel % Anzahl`, `Grundanteil = (Ziel − Rest) / Anzahl`, ohne Gleitkomma-Division mit Rest.
 * Eingaben: Zielbetrag in Cent (ganze Zahl ≥ 0), Personen in der gewünschten Reihenfolge.
 * Rückgabe: ein Anteil je Person in Eingabereihenfolge; die Summe ist genau der Zielbetrag.
 * Fehlerfälle: `RangeError` bei leerer Liste oder einem Zielbetrag, der keine ganze Zahl ≥ 0 ist.
 * Feature: F-66 AK1 bis AK3a
 */
export function splitEvenly(targetCents: number, people: readonly { userId: string; displayName: string }[]): PaymentShare[] {
  if (people.length === 0) throw new RangeError('Es braucht mindestens eine Person.');
  if (!Number.isSafeInteger(targetCents) || targetCents < 0) throw new RangeError('Der Zielbetrag muss eine ganze Zahl von Cent ab 0 sein.');
  const remainder = targetCents % people.length;
  const baseCents = (targetCents - remainder) / people.length;
  return people.map((person, index) => ({ userId: person.userId, displayName: person.displayName, amountCents: baseCents + (index < remainder ? 1 : 0) }));
}

/** Summe der Anteile; `null`, sobald sie `Number.MAX_SAFE_INTEGER` übersteigt. */
function sumShares(shares: readonly PaymentShare[]): number | null {
  let sum = 0;
  for (const share of shares) {
    if (share.amountCents > paymentLimits.maxSafeCents - sum) return null;
    sum += share.amountCents;
  }
  return sum;
}

function findShareFieldError(shares: readonly PaymentShare[], participantIds: readonly string[]): ShareError | null {
  const invalid = shares.find((share) => !Number.isSafeInteger(share.amountCents) || share.amountCents < 0);
  if (invalid) return { message: paymentMessages.shareInvalid, userId: invalid.userId };
  const stranger = shares.find((share) => !participantIds.includes(share.userId));
  return stranger ? { message: paymentMessageBuilders.notParticipant(stranger.displayName), userId: stranger.userId } : null;
}

function findSumError(targetCents: number, shares: readonly PaymentShare[]): ShareError | null {
  const sum = sumShares(shares);
  if (sum === null) return { message: paymentMessages.amountTooLarge };
  if (sum === targetCents) return null;
  const isMissing = sum < targetCents;
  const difference = isMissing ? targetCents - sum : sum - targetCents;
  return { message: paymentMessageBuilders.sumMismatch(formatEuro(sum), formatEuro(targetCents), formatEuro(difference), isMissing) };
}

/**
 * Prüft eine Aufteilung gegen den Zielbetrag, die Teilnehmenden und die Zahlungsart.
 * Eingaben: Zielbetrag (Endpreis) in Cent, Anteile, Kennungen der Teilnehmenden, Zahlungsart.
 * Rückgabe: erster Fehler (bei Betrag oder Person mit `userId`) oder `null`. Fehlerfälle: wirft nie.
 * Reihenfolge: ungültiger Betrag, Person nimmt nicht teil, Summe (zu groß, fehlt, zu viel), Anzahlung unter 0,50 €.
 * Feature: F-66 AK3b bis AK6, AK8, AK9, AK14
 */
export function findShareError(targetCents: number, shares: readonly PaymentShare[], participantIds: readonly string[], plan: PaymentPlan): ShareError | null {
  const fieldError = findShareFieldError(shares, participantIds);
  if (fieldError) return fieldError;
  const sumError = findSumError(targetCents, shares);
  if (sumError) return sumError;
  const tooSmall = shares.find((share) => share.amountCents > 0 && calculateAppAmount(share.amountCents, plan).appCents < paymentLimits.minPayableCents);
  return tooSmall ? { message: paymentMessageBuilders.shareBelowMinimum(tooSmall.displayName), userId: tooSmall.userId } : null;
}

/**
 * Meldet, ob sich die Teilnehmerliste seit der Aufteilung geändert hat (Beitritt oder Austritt). Die Anteile bleiben unverändert.
 * Eingaben: gespeicherte Anteile, Kennungen der heutigen Teilnehmenden. Rückgabe: Hinweis oder `null` (auch ohne Aufteilung).
 * Fehlerfälle: wirft nie.
 * Feature: F-66 AK21
 */
export function describeSplitDrift(shares: readonly PaymentShare[], participantIds: readonly string[]): string | null {
  if (shares.length === 0) return null;
  const sameSize = shares.length === participantIds.length;
  const sameMembers = shares.every((share) => participantIds.includes(share.userId));
  return sameSize && sameMembers ? null : paymentMessages.splitDrift;
}
