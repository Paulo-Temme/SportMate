// Teilt die eigenen Hallenanfragen in kommende und frühere (F-40).
import type { BookingRequest } from './venue-model';

/** Gruppen der Seite „Meine Anfragen“. Feature: F-40 AK6 */
export type RequestGroups = { upcoming: BookingRequest[]; earlier: BookingRequest[] };

/**
 * Teilt Anfragen auf: „kommend“ sind offene und bestätigte, deren Ende noch bevorsteht (nächster Termin zuerst); alle
 * anderen (vorbei, abgelehnt, storniert) sind „früher“ (neuester Termin zuerst).
 * Eingaben: Anfragen, aktueller Zeitpunkt. Rückgabe: beide Gruppen, die Eingabe bleibt unverändert. Fehler: keine.
 * Feature: F-40 AK6
 */
export function groupRequests(requests: readonly BookingRequest[], now: Date): RequestGroups {
  const isUpcoming = (request: BookingRequest) =>
    (request.status === 'requested' || request.status === 'confirmed') && Date.parse(request.endsAt) > now.getTime();
  const byStart = (first: BookingRequest, second: BookingRequest) => Date.parse(first.startsAt) - Date.parse(second.startsAt);
  return {
    upcoming: requests.filter(isUpcoming).sort(byStart),
    earlier: requests.filter((request) => !isUpcoming(request)).sort((first, second) => byStart(second, first)),
  };
}
