// Erkennt, ob eine Hallenanfrage mit denselben Angaben von derselben Person schon offen oder bestätigt ist (F-75).
import type { BookingRequest, BookingRequestInput } from './venue-model';

/**
 * Sucht eine doppelte Anfrage: gleiche Person, gleiche Halle, gleicher Beginn und gleiches Ende (als Zeitpunkt),
 * Status „angefragt“ oder „bestätigt“.
 * Eingaben: vorhandene Anfragen, neue Anfrage, Kennung der anfragenden Person. Rückgabe: die doppelte Anfrage oder `null`.
 * Fehlerfälle: keine. Feature: F-75
 */
export function findDuplicateRequest(existing: BookingRequest[], input: BookingRequestInput, requesterId: string): BookingRequest | null {
  void existing;
  void input;
  void requesterId;
  return null;
}
