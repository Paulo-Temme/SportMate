// Aufteilung der Hallenkosten auf die organisierende Person und ausgewählte Freunde (F-73).
import { demoPeople } from '../events/demo-people';
import { splitEvenly } from './cost-split';
import { paymentMessageBuilders, paymentMessages } from './payment-messages';
import type { PaymentShare } from './payment-model';

/** Das Konto der Hallenbetreiberin ist kein Freund. */
const venueOperatorId = 'hallenbetreiber';

function nameOf(userId: string): string {
  return Object.hasOwn(demoPeople, userId) ? demoPeople[userId] : userId;
}

function findFriendError(organizerId: string, friendIds: readonly string[]): string | null {
  if (friendIds.length === 0) return paymentMessages.chooseFriend;
  const candidates = listFriendCandidates(organizerId).map((person) => person.userId);
  for (const [index, friendId] of friendIds.entries()) {
    if (friendId === organizerId) return paymentMessageBuilders.friendIsOrganizer(nameOf(friendId));
    if (!candidates.includes(friendId)) return paymentMessageBuilders.friendUnknown(friendId);
    if (friendIds.indexOf(friendId) !== index) return paymentMessageBuilders.friendDuplicate(nameOf(friendId));
  }
  return null;
}

/** Ergebnis der Aufteilung: Anteile oder die Meldung, warum die Auswahl nicht geht. */
export type FriendSplitResult = { ok: true; shares: PaymentShare[] } | { ok: false; message: string };

/**
 * Teilt den Betrag gleichmäßig auf die organisierende Person (zuerst) und die gewählten Freunde (in Auswahlreihenfolge).
 * Eingaben: Zielbetrag in Cent, Kennung der organisierenden Person, gewählte Kennungen. Rückgabe: Anteile oder Meldung.
 * Fehlerfälle: keine Auswahl, doppelte Kennung, organisierende Person selbst, unbekannte Kennung ergeben `ok: false`.
 * Feature: F-73 AK2
 */
export function buildFriendShares(targetCents: number, organizerId: string, friendIds: readonly string[]): FriendSplitResult {
  const message = findFriendError(organizerId, friendIds);
  if (message !== null) return { ok: false, message };
  const people = [organizerId, ...friendIds].map((userId) => ({ userId, displayName: nameOf(userId) }));
  return { ok: true, shares: splitEvenly(targetCents, people) };
}

/**
 * Kennungen und Namen der Personen, die als Freunde wählbar sind: alle Demo-Personen außer der organisierenden und dem Hallenkonto.
 * Eingaben: Kennung der organisierenden Person. Rückgabe: Liste in Reihenfolge der Demo-Personen. Fehlerfälle: wirft nie.
 * Feature: F-73 AK4
 */
export function listFriendCandidates(organizerId: string): { userId: string; displayName: string }[] {
  return Object.entries(demoPeople)
    .filter(([userId]) => userId !== organizerId && userId !== venueOperatorId)
    .map(([userId, displayName]) => ({ userId, displayName }));
}
