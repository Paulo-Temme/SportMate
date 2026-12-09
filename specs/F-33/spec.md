# F-33: Hallenanfrage mit Status „Angefragt“

Epic: E-8 Sportstätten-Buchungspilot · Priorität: mittel (Should) · Größe: L
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen) · Fassung 2 (Art: ändern, Issue #8): Inhalt freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`); Wortlaut AK7–AK10 vom Orchestrator im Auftrag festgelegt am 08.12.2026 (Renat arbeitet vom Handy und hat Detailentscheidungen übertragen).
**Besondere Vorsicht: Datenbankschema und Personendaten (Migration 0005, RPC `request_booking`) – menschliches Review nötig.**

- Fassung 2, angepasst (nicht gelöscht): E2E- und Integrationstests zu AK1, die Sportart, Name und Kontakt eingeben, wählen keine Sportart mehr und lesen Name und Kontakt aus dem Konto; AK3-Test: `sport` darf `null` sein.
  Angepasst (Tester, 08.12.2026): `e2e/f-33-hallenanfrage.spec.ts` – Hilfsschritt `fillRequest` (füllt nur noch Datum, Beginn, Ende, Personen; wirkt auf `F-33 AK1`, `F-33 AK2`, `F-34 AK1`, `F-34 AK2`, `F-34 AK3` bleibt unberührt), `F-33 AK1: gesendete Anfrage steht unter "Meine Anfragen" …` (Suche nach der Anfrage ohne Zeile „Volleyball“); `src/lib/data/local-booking-requests.test.ts` `F-33 AK1: Lea fragt Halle Demo …` (Kontakt kommt aus dem Konto: „Demo-Konto ohne E-Mail“ statt `lea@example.org`); `src/lib/data/booking-row-mapping.test.ts` `F-34 AK2: übergibt das Häkchen an request_booking` (Aufruf ohne `p_responsible_name`/`p_contact`). Unverändert und weiter grün: `booking-request.test.ts` `F-33 AK1/AK3` (reine Funktionen `createBookingRequest`/`toOperatorRequestView`, Name und Kontakt kommen dort weiter in der Eingabe an; das Setzen aus dem Konto geschieht im Repository), `booking-validation.test.ts`, `supabase-venue-repository.test.ts` (alte Fälle), `tests/integration/local-venue-flow.int.test.ts` `F-35 AK1/AK5` (speichert keine Erwartung zu Name und Kontakt). Andere E2E-Dateien (f-35, f-37, f-49, f-50) füllen die Felder nicht und blieben unverändert.

## Story
Als Gruppenverantwortliche möchte ich eine Halle mit allen nötigen Angaben anfragen und sehen, dass sie noch nicht bestätigt
ist, damit wir nicht vor einer belegten Halle stehen.

## Herkunft
Quelle: DR-5.1.1, DR-5.1.2, DR-5.2.1, SM-R16, NFR-7; FB-24 („Eine Anfrage ist noch keine Zusage“), FB-25 (keine Garantie
ohne Kalenderabgleich), FB-26 (Pflichtangaben, keine Daten aller Mitspielenden), FB-39; Annahme (SIM-05); Teamentscheidung 07.12.2026.
Stakeholder: Gruppenverantwortliche (Studierende, Freizeitgruppen), Hallenbetreiberin (INT-03).
Begründung: Gruppen sollen eine Halle mit genau den Angaben anfragen, die eine Betreiberin braucht, ohne eine Buchung vorzutäuschen.

## Szenario
Lea plant Volleyball mit zehn Leuten. Sie öffnet in Entdecken den Bereich „Hallen“, wählt „Halle Demo (Testdaten)“, sieht
die Belegung mit dem Hinweis „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“ und fragt Donnerstag 18:00–20:00 an.
Unter „Meine Anfragen“ steht danach „Angefragt – noch keine verbindliche Buchung“.

## Akzeptanzkriterien (funktional)
„Jetzt“ in Unit- und Integrationstests: 2026-12-07 10:00 (Berlin). Testhalle „Halle Demo (Testdaten)“: Sportarten Fußball,
Volleyball, Badminton, Basketball; Kapazität 30; Richtpreis 25 €/Std.; Zeitfenster täglich 08:00–22:00.
- AK1 (Integration + E2E): Gegeben die Testhalle und die angemeldete Person Lea. Wenn Datum 2026-12-10, 18:00–20:00, Volleyball, 10 Personen, verantwortlich „Lea“, Kontakt „lea@example.org“, Häkchen gesetzt, abgesendet werden, dann liefert `listMyRequests` genau diese Anfrage mit Status `requested`, und die Seite „Meine Anfragen“ zeigt „Halle Demo (Testdaten)“ mit „Angefragt – noch keine verbindliche Buchung“. (E2E mit einem Datum drei Tage nach dem echten heutigen Tag.)
- AK2 (Unit + E2E): Gegeben Beginn 18:00 und Ende 17:00 am selben Tag. Wenn abgesendet wird, dann erscheint „Das Ende muss nach dem Beginn liegen.“ am Feld Ende und `listMyRequests` bleibt unverändert.
- AK3 (Unit): Gegeben eine gesendete Anfrage mit Kennung der anfragenden Person. Wenn ihr Inhalt für den Betreiber erzeugt wird (`toOperatorRequestView`), dann enthält er genau die Schlüssel `id, venueId, venueName, sport, startsAt, endsAt, groupSize, responsibleName, contact, guidePriceCents, status, decidedAt` – keine Konto-Kennung (`requesterId`) und keine Daten weiterer Teilnehmender (NFR-7).
- AK4 (Komponente + E2E): Gegeben die Belegungsansicht einer Halle mit freien Zeiten. Wenn sie angezeigt wird, dann steht dabei „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“.
- AK5 (Unit, Fehlerfälle): Gegeben die Testhalle. Dann wird abgelehnt: Beginn 2026-12-07 09:00 (vor jetzt) mit „Der Termin muss in der Zukunft liegen.“; 2026-12-10 21:00–23:00 (nach Schluss 22:00) und 07:00–09:00 mit „Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.“; 08:00–22:00 wird angenommen; Sportart Tischtennis mit „Diese Sportart bietet die Halle nicht an.“; 31 Personen bzw. 0 Personen mit „Bitte 1 bis 30 Personen angeben.“ (30 angenommen); Name „L“ mit „Bitte den Namen der verantwortlichen Person angeben (2–60 Zeichen).“; Kontakt „lea“ mit „Bitte eine E-Mail-Adresse oder Telefonnummer angeben.“ (`0461 123456` angenommen).
- AK6 (Unit + E2E): Gegeben ein Gast. Wenn er anfragen will, dann erscheint statt des Formulars „Zum Anfragen bitte anmelden.“ mit Link zu `/anmelden?weiter=…`; `requestBooking` als Gast wirft „Bitte zuerst anmelden.“

Fassung 2 (08.12.2026): Anfrage ohne Sportart, verantwortliche Person aus dem Konto.
- AK7 (E2E): Gegeben Lea ist angemeldet und öffnet die Testhalle. Dann hat das Anfrageformular kein Feld „Sportart“; „Verantwortliche Person“ zeigt „Lea“ und „Kontakt“ den Kontakt aus ihrem Konto, beide nicht bearbeitbar (kein Eingabefeld), darunter „Kommt aus deinem Konto“. Wenn sie Datum, 18:00–20:00, 10 Personen und das Häkchen absendet, dann steht die Anfrage unter „Meine Anfragen“; Nora sieht im Betreiberbereich „Lea“ und den Kontakt, ohne Sportart-Zeile.
- AK8 (Unit): `resolveResponsiblePerson(user: AuthUser)` liefert `{ responsibleName: user.displayName, contact: user.email }`; hat das Konto keine E-Mail (Demo-Konto), ist der Kontakt „Demo-Konto ohne E-Mail“. Die Prüfung der Anfrage nimmt `sport: null` an; ist eine Sportart angegeben, muss die Halle sie anbieten (wie bisher „Diese Sportart bietet die Halle nicht an.“ bzw. der vorhandene Wortlaut).
- AK9 (Unit + Integration): `requestBooking` setzt Name und Kontakt im lokalen Modus aus der angemeldeten Person, auch wenn andere Werte übergeben werden; der Supabase-Ersatz sendet weder Name noch Kontakt und `p_sport` nur, wenn eine Sportart gewählt ist; eine gespeicherte Anfrage ohne Sportart wird mit `sport: null` gelesen; die Betreibersicht (`toOperatorRequestView`) enthält weiter dieselben Schlüssel, `sport` darf `null` sein.
- AK10 (manuell, Migration): Migration `0005_booking_without_sport.sql` macht `booking_requests.sport` freiwillig (NULL erlaubt, sonst wie bisher nur bekannte und von der Halle angebotene Sportarten) und ersetzt `request_booking`: ohne `p_responsible_name`/`p_contact`, Name aus `profiles.display_name`, Kontakt aus der E-Mail des Kontos; `p_sport` mit Standard NULL. Rechte, Fehlercodes und die Sicht der Betreiberin (nur Name und Kontakt der verantwortlichen Person, NFR-7) bleiben gleich; neu ist nur `CONTACT_MISSING` (Konto ohne E-Mail), Meldung „Zu deinem Konto fehlt eine E-Mail-Adresse. Bitte melde dich mit E-Mail und Passwort an.“. Die Prüfung des Kontakts nimmt im Demo-Modus den Wert „Demo-Konto ohne E-Mail“ an (REV-09). Abwägung zu FB-26: Die Sportart bleibt als freiwillige Angabe im Datenmodell, das Formular fragt sie auf Wunsch des Teams nicht mehr ab (Annahme, Prüfung in P7).

## Qualitätsanforderungen
- Q1 (NFR-7): Eine Anfrage speichert als Personendaten nur Name und Kontakt der verantwortlichen Person (geprüft in AK3 und durch das Schema ohne Teilnehmendenfelder).

## Randbedingungen
- Schreiben nur per RPC `request_booking` (ADR-0007); Richtpreis wird serverseitig neu berechnet.
- Zeiten in Europe/Berlin; eine Anfrage liegt innerhalb eines Zeitfensters am selben Kalendertag.

## Nicht enthalten
- E-Mail an Betreiber (DR-5.1.3 offen), Nachrichten zwischen Gruppe und Betreiber, Wiederholungsbuchungen.

## Entwurf
Betroffene Bausteine: `src/lib/venues`, `VenueRepository`, Hallen-Seite `/hallen/[id]`, Seite `/meine-anfragen`.
Neue Dateien: `src/lib/venues/booking-validation.ts`, `booking-creation.ts`, `booking-status.ts` (Anzeigetexte), `operator-view.ts`,
`occupancy-calendar.ts` (nur Hinweistext `availabilityNotice` für F-33; Kalender in F-37).
Öffentliche Funktionen:
- `findBookingInputError(input: BookingRequestInput, venue: Venue, now: Date): VenueError | null`; `validateBookingInput(...)`: void (wirft).
- `describeBookingFieldRule(field: keyof BookingRequestInput, venue?: Venue): string`.
- `createBookingRequest(input, venue, requester: { id: string }, id: string, now: Date): BookingRequest` – prüft und setzt `requested`, Richtpreis.
- `describeBookingStatus(status: BookingStatus): string`.
- `toOperatorRequestView(request: BookingRequest): OperatorRequestView`.
- `VenueRepository.requestBooking(input)`, `listMyRequests()`.
Änderungen am Datenmodell: Tabelle `booking_requests`, RPC `request_booking`. **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig.**

## Oberfläche
- Hallen-Seite: Kopf (Name, Adresse, Sportarten, Kapazität, Richtpreis je Stunde), Belegung (F-37) mit Hinweis, Formular „Halle anfragen“: Datum, Beginn, Ende, Sportart (Auswahl aus den Sportarten der Halle), Personen, verantwortliche Person (vorbelegt mit Anzeigename), Kontakt, Häkchen (F-34), Richtpreis (F-34), Knopf „Anfrage senden“. Zustände: lädt (Skelett), Halle nicht gefunden, Fehler am Feld, Erfolg → Weiterleitung zu „Meine Anfragen“ mit Meldung „Anfrage gesendet“.
- Fassung 2 (08.12.2026): Formular ohne „Sportart“; „Verantwortliche Person“ und „Kontakt“ als nicht bearbeitbare Angaben aus dem Konto mit dem Hinweis „Kommt aus deinem Konto. Der Betreiber dieser Halle sieht deinen Namen und deine E-Mail-Adresse.“; Fehler zu Name oder Kontakt erscheinen als Meldung über dem Knopf „Anfrage senden“.
- „Meine Anfragen“: leer („Noch keine Anfragen“ + Link zu Hallen), lädt, Fehler, Liste mit Halle, Termin, Personen, Richtpreis, Status.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK1 | Supabase-Modus, Migration 0003 und Seed angewendet, Testkonto | Halle Demo (Testdaten) anfragen wie AK1 (Datum in der Zukunft) | Zeile in `booking_requests` mit `status = requested`, `guide_price_cents = 5000` | offen |
| M2 | AK3, Q1 | wie M1 | Spalten von `booking_requests` ansehen | nur `responsible_name` und `contact` als Personendaten | offen |
| M3 | AK10, AK9 | Supabase-Modus, Migrationen bis `0005_booking_without_sport.sql` angewendet; zwei Testkonten: Lea (Anzeigename „Lea“, E-Mail `lea@…`), Max (Anzeigename „Max“, E-Mail `max@…`); Betreiberkonto der Testhalle | (1) In der Datenbank prüfen: `booking_requests.sport` ist NULL-fähig (`\d booking_requests`); `request_booking` hat keine Parameter `p_responsible_name`/`p_contact`, `p_sport` hat Standard NULL. (2) Als Lea anmelden, Testhalle ohne Sportart anfragen (Datum in der Zukunft, im Zeitfenster, 10 Personen, Häkchen). (3) Als Max anmelden und dieselbe Anfrage stellen. (4) Zeilen in `booking_requests` ansehen. (5) Per RPC `request_booking` als Max eine Sportart angeben, die die Halle nicht anbietet, dann eine angebotene. (6) Als Betreiberin „Anfragen“ öffnen. | (1) wie beschrieben. (2) Zeile mit `sport = NULL`, `responsible_name = 'Lea'`, `contact` = E-Mail von Lea, nicht aus dem Formular. (3) Zeile mit `responsible_name = 'Max'`, `contact` = E-Mail von Max (Name und Kontakt kommen aus dem jeweils angemeldeten Konto, auch wenn der Aufruf andere Werte mitsendet; diese werden abgelehnt oder ignoriert). (4) keine weiteren Personendaten. (5) nicht angebotene Sportart: Fehler `SPORT_NOT_OFFERED`; angebotene: gespeichert. (6) Betreiberin sieht je Anfrage nur Name und Kontakt der verantwortlichen Person, keine Konto-Kennung, bei `sport = NULL` keine Sportart-Angabe. | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, Integration, E2E | `F-33 AK1: …` (Prüfung, Erzeugung, Statustext, lokales Repository, Supabase `request_booking`, Zeilenabbildung), E2E „gesendete Anfrage steht unter Meine Anfragen“ | `src/lib/venues/booking-validation.test.ts`, `booking-request.test.ts`, `src/lib/data/local-booking-requests.test.ts`, `supabase-venue-repository.test.ts`, `booking-row-mapping.test.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK2 | Unit, E2E | `F-33 AK2: Ende 17:00 vor Beginn 18:00 …` | `booking-validation.test.ts`, `booking-request.test.ts`, `local-booking-requests.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK3 | Unit | `F-33 AK3: die Sicht der Betreiberin enthält nur Name und Kontakt …` | `src/lib/venues/booking-request.test.ts` |
| AK4 | E2E | `F-33 AK4: bei der Belegung steht …` | `e2e/f-33-hallenanfrage.spec.ts` |
| AK5 | Unit | `F-33 AK5: lehnt … ab` / `nimmt … an` (21 Fälle), Übersetzung der Codes | `booking-validation.test.ts`, `local-booking-requests.test.ts`, `supabase-venue-repository.test.ts` |
| AK6 | Unit, E2E | `F-33 AK6: …` | `booking-request.test.ts`, `local-booking-requests.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK7 (Fassung 2) | E2E | `F-33 AK7: Lea fragt ohne Sportart an, Name und Kontakt kommen aus dem Konto, Nora sieht sie ohne Sportart` | `e2e/f-33-hallenanfrage.spec.ts` |
| AK8 (Fassung 2) | Unit | `F-33 AK8: Konto mit E-Mail …`, `Demo-Konto ohne E-Mail …` (`resolveResponsiblePerson`); `nimmt eine Anfrage ohne Sportart (sport: null) an` und `Tischtennis wird weiter abgelehnt` (bereits grün nach dem Rumpf) | `src/lib/venues/responsible-person.test.ts`, `booking-validation.test.ts` |
| AK9 (Fassung 2) | Unit, Integration | `F-33 AK9: Name und Kontakt kommen aus dem Konto …`, `… ohne Sportart …` (lokal), `sendet weder Name noch Kontakt, p_sport …`, `ohne Sportart fehlt p_sport …`, `request_booking bekommt weder p_responsible_name noch p_contact`, `p_sport steht nur im Aufruf …`, `liest eine Zeile ohne Sportart als sport: null` und `Betreibersicht … sport darf null sein` (Letztere und das Lesen von `sport: null` bereits grün nach dem Rumpf), Integration `Lea fragt ohne Sportart an … Nora sieht sie ohne Sportart` | `src/lib/data/local-booking-requests.test.ts`, `booking-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `src/lib/venues/booking-request.test.ts`, `tests/integration/local-venue-flow.int.test.ts` |
| AK10 (Fassung 2) | manuell | M3 (Migration `0005`, Konto statt Formular, Sicht der Betreiberin) | Tabelle „Manuelle Testfälle“ |
| AK10 (Befund REV-04, W1) | Unit | `F-33 AK10: translateVenueError (request_booking) übersetzt CONTACT_MISSING …` | `src/lib/data/supabase-error-translation.test.ts` |
| AK7 (Befund REV-05) | Komponente | `F-33 AK7: ungültiger Kontakt aus dem Konto (E-Mail mit 121+ Zeichen) zeigt eine Meldung und sendet nichts` (Testing Library mit ersetztem `useAppServices`; das Formular läuft echt) | `src/components/venues/booking-request-form.test.tsx` |
| AK7 (Befund P1) | E2E | `F-33 AK7: …` (Hinweistext genau „Kommt aus deinem Konto. Der Betreiber dieser Halle sieht deinen Namen und deine E-Mail-Adresse.“) | `e2e/f-33-hallenanfrage.spec.ts` |
| AK7 (Befund REV-06) | Unit | `F-33 AK7: Kurzangabe einer Anfrage ohne Sportart (sport: null) …` (`describeBlockDetail`; bereits grün, prüft nur den vorhandenen Zweig; „Meine Anfragen“ hat keinen Komponententest, daher ohne Test) | `src/lib/venues/occupancy-calendar.test.ts` |

Hinweis tester: AK4 nur per E2E (Text an der Belegungsansicht), kein eigener Komponententest. `createBookingRequest` nimmt die Kennung der anfragenden Person als Text (`requesterId: string`) statt `{ id }`.

## Änderungen
- 07.12.2026 (planner): Datum in AK1 von 2026-12-05 auf 2026-12-10 verschoben, weil der 05.12. vor dem Umsetzungstag liegt; AK5 und AK6 ergänzt (Randwerte, Gast).
- 08.12.2026, Fassung 2 (Wunsch des Teams, Renat; Sammelfreigabe `/aenderung`, Issue #8): Sportart freiwillig und nicht mehr im Formular, verantwortliche Person fest aus dem Konto (AK7–AK10), Migration 0005.
- 08.12.2026, Fassung 2 (tester): Locator der neuen Anfrage in den E2E-Tests AK1 und AK7 eindeutig gemacht (zusätzlich Filter auf den angezeigten Tag), weil Leas Demo-Buchung morgen 18:00–20:00 sonst ebenfalls passt. Nur Testanpassung, Erwartung unverändert.
- 08.12.2026, nach Review und Sicherheitsprüfung (Fassung 2): AK10 um `CONTACT_MISSING` und den Demo-Kontakt ergänzt, Hinweistext geschärft, Fehleranzeige für Name/Kontakt festgelegt (REV-04, REV-05, REV-09, REV-12, W1, P1).
