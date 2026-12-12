// Aufteilung der Hallenkosten auf die organisierende Person und ausgewählte Freunde (F-73).
import type { PaymentShare } from './payment-model';

/** Ergebnis der Aufteilung: Anteile oder die Meldung, warum die Auswahl nicht geht. */
export type FriendSplitResult = { ok: true; shares: PaymentShare[] } | { ok: false; message: string };

/**
 * Teilt den Betrag gleichmäßig auf die organisierende Person (zuerst) und die gewählten Freunde (in Auswahlreihenfolge).
 * Eingaben: Zielbetrag in Cent, Kennung der organisierenden Person, gewählte Kennungen. Rückgabe: Anteile oder Meldung.
 * Fehlerfälle: keine Auswahl, doppelte Kennung, organisierende Person selbst, unbekannte Kennung ergeben `ok: false`.
 * Feature: F-73 AK2
 */
export function buildFriendShares(targetCents: number, organizerId: string, friendIds: readonly string[]): FriendSplitResult {
  void targetCents;
  void organizerId;
  void friendIds;
  return { ok: false, message: '' };
}

/**
 * Kennungen und Namen der Personen, die als Freunde wählbar sind: alle Demo-Personen außer der organisierenden und dem Hallenkonto.
 * Eingaben: Kennung der organisierenden Person. Rückgabe: Liste in Reihenfolge der Demo-Personen. Fehlerfälle: wirft nie.
 * Feature: F-73 AK4
 */
export function listFriendCandidates(organizerId: string): { userId: string; displayName: string }[] {
  void organizerId;
  return [];
}
