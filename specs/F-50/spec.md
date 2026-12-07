# F-50: Treffen an bestätigte Hallenbuchung koppeln

Epic: E-7 Hallen finden und anfragen, Teilziel 7.4 (bis 07.12.2026 als F-38 im Epic „E-8 Sportstätten-Buchungspilot“, ID-Abgleich ADR-0013) · Priorität: niedrig (Could) · Größe: M
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen)

## Story
Als Organisatorin möchte ich beim Erstellen eines Treffens meine bestätigte Hallenbuchung als Ort wählen, damit Ort und Zeit
stimmen und Teilnehmende sehen, dass die Halle gebucht ist.

## Herkunft
Quelle: Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03); SM-R20 (Event mit Buchung verknüpfen).
Annahme des Teams, nicht validiert; Prüfung in P6/P7.
Stakeholder: Organisierende, Teilnehmende.
Begründung: Verbindet den Buchungspilot mit dem Kern der App (Treffen) und zeigt Teilnehmenden, dass der Ort sicher ist.

## Szenario
Lea hat für morgen 18:00–20:00 eine bestätigte Buchung in „Halle Demo (Testdaten)“. Im Erstellen-Assistenten wählt sie in
Schritt 2 „Gebuchte Halle verwenden“; Ort, Kartenpunkt, Datum und Zeiten werden übernommen. Das veröffentlichte Treffen zeigt
„Halle gebucht“.

## Akzeptanzkriterien (funktional)
„Jetzt“ in Unit- und Integrationstests: 2026-12-07 10:00 (Berlin).
- AK1 (Unit): Gegeben Buchungen von Lea: bestätigt 2026-12-08 18:00–20:00, angefragt 2026-12-09, abgelehnt, storniert, bestätigt aber 2026-12-06 (vergangen). Wenn `selectLinkableBookings` aufgerufen wird, dann bleibt genau die bestätigte vom 2026-12-08; mehrere passende sind nach Beginn sortiert.
- AK2 (Unit + E2E): Gegeben die bestätigte Buchung in „Halle Demo (Testdaten)“ (Adresse „Teststraße 1, 24937 Flensburg (Testdaten)“). Wenn sie gewählt wird, dann übernimmt das Formular Ortsname „Halle Demo (Testdaten)“, Treffpunkt = Adresse, Kartenpunkt der Halle, Datum, Beginn 18:00 und Ende 20:00, und `buildEventLocationFromBooking` liefert diese Werte samt `bookingId`.
- AK3 (Unit + Integration): Gegeben ein Treffen mit `bookingId`. Dann wird beim Erstellen abgelehnt (Feld `startsAt`): unbekannte Buchung „Diese Hallenbuchung gibt es nicht.“; Buchung einer anderen Person „Nur eigene Hallenbuchungen können verknüpft werden.“; Buchung `requested` „Nur bestätigte Hallenbuchungen können verknüpft werden.“; Treffen 17:30–20:00 oder 18:00–20:30 „Das Treffen muss im Zeitraum der Hallenbuchung liegen.“ (18:00–20:00 und 18:30–19:30 werden angenommen).
- AK4 (Integration + E2E): Gegeben Lea erstellt mit ihrer bestätigten Buchung ein Treffen. Dann hat das Treffen `bookingId` und die Detailansicht zeigt „Halle gebucht“ und den Ort „Halle Demo (Testdaten)“; Treffen ohne Buchung zeigen „Halle gebucht“ nicht.
- AK5 (Integration): Gegeben ein gekoppeltes Treffen. Wenn Lea die Buchung storniert, dann liefert `getEvent` das Treffen ohne `bookingId` (keine Anzeige „Halle gebucht“ mehr).
- AK6 (E2E): Gegeben Lea ohne bestätigte Buchung (z. B. Sam). Dann zeigt Schritt 2 keine Auswahl „Gebuchte Halle verwenden“.

## Qualitätsanforderungen
- keine messbaren zusätzlich

## Randbedingungen
- Prüfung der Kopplung in der Datenbank (`create_event` mit `p_booking_id`) und lokal im `LocalEventRepository`.
- `toCreateEventParams` sendet `p_booking_id` nur, wenn eine Buchung gewählt ist (alte Treffen und alte Datenbank unverändert).

## Nicht enthalten
- Nachträgliches Koppeln an ein bestehendes Treffen, Teilen der Hallenkosten unter Teilnehmenden.

## Entwurf
Neue Datei: `src/lib/venues/booking-link.ts`. Geändert: `event-model.ts` (`EventInput.bookingId?: string`), `event-row-mapping.ts`
(`booking_id` lesen, `p_booking_id` senden), `local-event-repository.ts` (Option `findBooking`), Erstellen-Assistent, Detailansicht.
Öffentliche Funktionen:
- `selectLinkableBookings(bookings: readonly BookingRequest[], now: Date): BookingRequest[]`.
- `buildEventLocationFromBooking(booking: BookingRequest, venue: Venue): EventLocationFromBooking`.
- `findBookingLinkError(times: { startsAt: string; endsAt: string }, booking: BookingRequest | undefined, userId: string): string | null`.
- `isBookingLinkActive(booking: BookingRequest | undefined): boolean`.
- `describeBookingOption(booking: BookingRequest): string` – „Halle Demo (Testdaten) · Di, 08.12., 18:00–20:00 Uhr · 2 Std.“.
Änderungen am Datenmodell: `events.booking_id`, `create_event` mit `p_booking_id`, `cancel_booking_request` setzt `booking_id` zurück.
**Besondere Vorsicht: Schema/Rechte – menschliches Review nötig.**

## Oberfläche
Erstellen, Schritt 2: über der Karte Abschnitt „Gebuchte Halle verwenden“ (nur wenn passende Buchungen) als Auswahl-Chips; gewählt: Hinweis „Ort und Zeit aus der Buchung übernommen“, Knopf „Ohne Halle“ setzt zurück. Detail: Merkmal „Halle gebucht“ (Ok-Ton) beim Treffpunkt.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK3, AK4 | Supabase-Modus, Migration 0003, bestätigte eigene Buchung | Treffen mit Buchung erstellen; zweites Konto: `create_event` mit fremder `p_booking_id` | erstes: `events.booking_id` gesetzt; zweites: `BOOKING_NOT_OWN` | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit | `F-50 AK1: zur Auswahl stehen nur bestätigte …` | `src/lib/venues/booking-link.test.ts` |
| AK2 | Unit, E2E | `F-50 AK2: die Wahl übernimmt …`, `beschreibt eine Buchung`, E2E „gebuchte Halle übernimmt Ort und Zeit“ | `booking-link.test.ts`, `e2e/f-50-treffen-mit-halle.spec.ts` |
| AK3 | Unit, Integration | `F-50 AK3: lehnt … ab`, `übersetzt … am Feld Beginn`, Demo-Modus | `booking-link.test.ts`, `src/lib/data/event-booking-mapping.test.ts`, `tests/integration/event-booking-link.int.test.ts` |
| AK4 | Unit, Integration, E2E | `F-50 AK4: …` | `event-booking-mapping.test.ts`, `tests/integration/event-booking-link.int.test.ts`, `e2e/f-50-treffen-mit-halle.spec.ts` |
| AK5 | Unit, Integration | `F-50 AK5: …` | `booking-link.test.ts`, `tests/integration/event-booking-link.int.test.ts` |
| AK6 | E2E | `F-50 AK6: ohne bestätigte Buchung …` | `e2e/f-50-treffen-mit-halle.spec.ts` |

## Änderungen
- 07.12.2026 (ID-Abgleich, ADR-0013): Story-ID F-38 → F-50, Ordner und Testnamen umbenannt; AKs unverändert.
