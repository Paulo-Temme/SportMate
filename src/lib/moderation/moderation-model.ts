// Melden und Blockieren: Gründe, Grenzen, Meldungen und reine Regeln ohne Oberfläche und Datenbank (F-63).
import { isMember, type StoredEvent } from '../events/stored-event';

/** Gründe einer Meldung mit Anzeigetext; der Schlüssel wird gespeichert. Feature: F-63 AK5 */
export const reportReasons = {
  no_show: 'Nicht erschienen',
  behavior: 'Unangemessenes Verhalten',
  spam: 'Spam oder Fake',
  other: 'Sonstiges',
} as const;

/** Schlüssel eines Meldegrunds. Feature: F-63 */
export type ReportReason = keyof typeof reportReasons;

/** Eingaben einer Meldung. Feature: F-63 AK5 */
export type ReportInput = { reason: ReportReason; details: string };

/** Blockierte Person in der eigenen Liste. `blockedAt` ist ein ISO-Zeitpunkt. Feature: F-63 AK3 */
export type BlockedPerson = { userId: string; displayName: string; blockedAt: string };

/** Ab so vielen Meldungen verschiedener Personen wird ein Konto gesperrt. Feature: F-63 AK8 */
export const banThreshold = 3;

/** Höchstlänge des freien Texts einer Meldung. Feature: F-63 AK5 */
export const reportDetailsLimit = 500;

/** Meldungen zu Melden, Blockieren und Sperre. Einzige Stelle für diese Texte. Feature: F-63 */
export const moderationMessages = {
  authRequired: 'Bitte zuerst anmelden.',
  cannotBlockSelf: 'Du kannst dich nicht selbst blockieren.',
  cannotReportSelf: 'Du kannst dich nicht selbst melden.',
  personNotFound: 'Diese Person gibt es nicht.',
  invalidReason: 'Bitte einen Grund wählen.',
  detailsTooLong: 'Höchstens 500 Zeichen',
  noSharedEvent: 'Melden geht nur, wenn ihr gemeinsam in einem Treffen wart.',
  alreadyReported: 'Du hast diese Person bereits gemeldet.',
  reported: 'Danke, deine Meldung ist eingegangen.',
  blocked: 'Person blockiert',
  unblocked: 'Person freigegeben',
  joinBlocked: 'Beitritt zu diesem Treffen nicht möglich.',
  accountBanned: 'Dein Konto ist wegen mehrerer Meldungen gesperrt.',
} as const;

/**
 * Prüft, ob ein Wert ein bekannter Meldegrund ist.
 * Eingaben: beliebiger Wert. Rückgabe: `true` bei bekanntem Grund. Fehler: keine.
 * Feature: F-63 AK5
 */
export function isReportReason(value: unknown): value is ReportReason {
  return typeof value === 'string' && Object.hasOwn(reportReasons, value);
}

/**
 * Prüft eine Meldung.
 * Eingaben: Meldung. Rückgabe: Meldetext des ersten Fehlers oder `null`, wenn sie gültig ist. Fehler: keine.
 * Feature: F-63 AK5
 */
export function validateReport(input: ReportInput): string | null {
  if (!isReportReason(input.reason)) return moderationMessages.invalidReason;
  if (input.details.trim().length > reportDetailsLimit) return moderationMessages.detailsTooLong;
  return null;
}

/**
 * Entscheidet, ob ein Konto gesperrt wird.
 * Eingaben: Kennungen der meldenden Personen (Wiederholungen zählen einmal). Rückgabe: `true` ab `banThreshold` verschiedenen. Fehler: keine.
 * Feature: F-63 AK8
 */
export function shouldBan(reporterIds: readonly string[]): boolean {
  return new Set(reporterIds).size >= banThreshold;
}

/**
 * Prüft, ob zwei Personen gemeinsam in einem Treffen waren oder sind (Organisator zählt als Mitglied).
 * Eingaben: gespeicherte Treffen, zwei Kennungen. Rückgabe: `true` bei gemeinsamem Treffen. Fehler: keine.
 * Feature: F-63 AK6
 */
export function haveSharedEvent(events: readonly StoredEvent[], firstId: string, secondId: string): boolean {
  return events.some((event) => isMember(event, firstId) && isMember(event, secondId));
}

/**
 * Entfernt eine blockierte Person aus den kommenden, nicht abgesagten Treffen der blockierenden Person.
 * Eingaben: gespeicherte Treffen, Kennung der blockierenden und der blockierten Person, Zeitpunkt.
 * Rückgabe: neue Liste; unveränderte Treffen bleiben dieselben Objekte. Fehler: keine.
 * Feature: F-63 AK2
 */
export function removeBlockedFromUpcoming(events: readonly StoredEvent[], blockerId: string, blockedId: string, now: Date): StoredEvent[] {
  return events.map((event) => {
    const upcoming = event.organizerId === blockerId && event.status !== 'cancelled' && new Date(event.startsAt) > now;
    if (!upcoming || !isMember(event, blockedId)) return event;
    return { ...event, participants: event.participants.filter((member) => member.id !== blockedId) };
  });
}
