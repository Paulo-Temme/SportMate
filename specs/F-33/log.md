# Protokoll F-33

Freigaben in diesem Epic: Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen
(der Mensch hat autonomes Arbeiten erlaubt; Teamentscheidung „ganzer Pilot + Extras“ vom 07.12.2026).

## 2026-12-07 14:05 · orchestrator
- Geänderte Dateien: `docs/backlog.md` (E-8 hochgestuft, F-36–F-38 neu, Quelle „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“).
- Ausgeführte Befehle und Ergebnis: Ausgangslage `npm run check` auf develop @92d070d grün (Vitest 308 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Hochstufung ohne neue Nutzerevidenz (FB-28), siehe ADR-0011.

## 2026-12-07 14:07 · architect
- Geänderte Dateien: `docs/architecture.md` (Abschnitt „Erweiterung E-8“: Bausteine, Schnittstelle VenueRepository, RPCs, Sequenz Anfrage→Bestätigung, Zustandsdiagramm, Klassen- und ER-Erweiterung, Sicherheit), `docs/decisions/0011-hochstufung-buchungspilot.md`, `docs/decisions/0012-doppelbestaetigung-und-betreiberrolle.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün; Commit 4a84b89.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Datenmodell, Sicherheitskonzept E-8).

## 2026-12-07 14:20 · planner
- Geänderte Dateien: `specs/F-33/spec.md`, `specs/F-33/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 16:00 · tester
- Gemeinsamer Test-Commit für F-33 und F-34 (Formular, Häkchen und Richtpreis hängen zusammen; die E2E-Tests von F-33 setzen das Häkchen aus F-34).
- Geänderte Dateien: `src/lib/venues/booking-validation.test.ts`, `booking-price.test.ts`, `booking-request.test.ts`, `src/lib/data/local-booking-requests.test.ts`, `booking-row-mapping.test.ts`, `supabase-venue-repository.test.ts` (Abschnitt F-33), `e2e/f-33-hallenanfrage.spec.ts`, Zuordnung in `spec.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün. `npx vitest run`: 4 Dateien rot (Module `booking-price`, `booking-creation`, `booking-validation`, `booking-row-mapping` fehlen), 15 Tests rot (`requestBooking`/`listMyRequests` fehlen); alle anderen grün. `tsc` erwartungsgemäß rot.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: E2E navigieren nach dem Anmelden nur innerhalb der App (Demo-Modus im Arbeitsspeicher, Erfahrung aus F-36).

## 2026-12-07 16:40 · coder
- Gemeinsamer Umsetzungs-Commit F-33/F-34 (Formular, Häkchen und Richtpreis in einer Komponente).
- Geänderte Dateien: `src/lib/venues/` (booking-validation, booking-price, booking-creation, booking-status (Anzeigetexte), operator-view, venue-presentation: `availabilityNotice`), `src/lib/data/` (booking-row-mapping, venue-repository: `requestBooking`/`listMyRequests`, local-venue-repository, supabase-venue-repository, supabase-error-translation), `src/components/venues/` (booking-draft, booking-request-form, my-requests-view, venue-detail-view: Belegungshinweis + Anfrage, `VenueDetailRoute`, operator-role-section: Link „Meine Anfragen“), Route `/meine-anfragen`, `/hallen/[id]` liest die Kennung jetzt im Browser (Next meldete Laufzeitdaten beim Vorab-Rendern); `supabase/migrations/0003_venue_booking_pilot.sql` (Teil F-33/F-34: `booking_requests`, RLS `booking_requests_select_involved`, `private.fits_opening_hours`, `request_booking` mit serverseitigem Richtpreis und `rules_accepted_at`).
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0, tsc 0, Vitest 427 bestanden/2 übersprungen). `npx playwright test e2e/f-33-hallenanfrage.spec.ts e2e/f-36-halle-anbieten.spec.ts`: 26 bestanden.
- Versuche: 2 (Fehler „runtime data during prerendering“ auf `/hallen/[id]` behoben)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (RLS und RPC in `0003`). Die Architekturzeile zu `booking_requests` (≤ 12 h entfernt, weil ein ganzes Zeitfenster 08–22 Uhr buchbar sein soll) wurde im Test-Commit mitgenommen.

## 2026-12-07 19:45 · reviewer
- Geänderte Dateien: `specs/F-33/review.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (504/2 übersprungen), `npm run build` erfolgreich, `npx playwright test` 186 bestanden/2 übersprungen, `npx vitest run --coverage` (src/lib/venues 100 % Zeilen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Migration 0003, Seed). Ergebnis: Freigabe durch Agent; Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.

## 2026-12-08 · planner (Fassung 2)
- Geänderte Dateien: `specs/F-33/spec.md` (AK7–AK10, angepasste Tests, Besondere Vorsicht), `docs/backlog.md` (in Arbeit, #8).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Wortlaut im Auftrag festgelegt (Renat arbeitet vom Handy).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema und Personendaten – menschliches Review nötig** (Migration 0005).

## 2026-12-08 · coder (Fassung 2, Schnittstelle ohne Logik)
- Geänderte Dateien: `src/lib/venues/venue-model.ts` (`BookingRequestInput.sport: Sport | null`), `src/lib/venues/booking-validation.ts` (einzige Folgeänderung des Compilers: `findDetailError` prüft das Angebot der Halle nur noch bei `sport !== null`; für Sportarten ungleich `null` unverändert; `null` wird angenommen, wie AK8 es verlangt), neu `src/lib/venues/responsible-person.ts` (`demoContactText`, `resolveResponsiblePerson`, Rumpf wirft „noch nicht umgesetzt“), `specs/F-33/log.md`.
- Keine Änderungen an Oberfläche, Repository-Verhalten, Migration. Das Sportart-Feld im Formular bleibt.
- Ausgeführte Befehle und Ergebnis: `tsc --noEmit` ohne Fehler, `eslint .` ohne Meldungen, `npx vitest run` 566 bestanden/2 übersprungen.
- Versuche: 1 (erster Compilerlauf zeigte genau einen Fehler in `booking-validation.ts`)
- Auffälligkeiten / Mensch muss selbst lesen: keine Schema- oder Rechteänderung.

## 2026-12-08 · tester (Fassung 2)
- Geänderte Dateien: neu `src/lib/venues/responsible-person.test.ts`; ergänzt bzw. angepasst `src/lib/venues/booking-validation.test.ts`, `booking-request.test.ts`, `src/lib/data/local-booking-requests.test.ts`, `booking-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `e2e/f-33-hallenanfrage.spec.ts`; `specs/F-33/spec.md` (Absatz „angepasst“ mit allen angepassten Tests, Zuordnung AK7–AK10, manueller Testfall M3).
- Ausgeführte Befehle und Ergebnis: `tsc --noEmit` und `eslint .` ohne Meldungen. `npx vitest run`: 11 neue bzw. angepasste Tests rot (AK8 `resolveResponsiblePerson` wirft „noch nicht umgesetzt“; AK9 lokal: Name/Kontakt aus dem Konto fehlt; AK9 Parameter: `p_responsible_name`, `p_contact`, `p_sport` noch im Aufruf), 570 grün. Bereits grün nach dem Rumpf (sichern ab): `sport: null` wird angenommen, Tischtennis abgelehnt, Zeile mit `sport: null`, Betreibersicht mit `sport: null`. E2E im Scratch-Ordner (Port 3071) für f-33, f-35, f-37, f-49, f-50: 62 bestanden, 6 rot (`F-33 AK1`, `F-33 AK7`, `F-34 AK2`, je mobil und Desktop): Formular hat noch Sportart-Feld und Eingabefelder für Name/Kontakt. Der Ablauf Lea → Abmelden → Nora → Betreiberbereich im AK7-Test wurde mit einem Wegwerf-Test gegen die alte Oberfläche geprüft (grün, Datei gelöscht).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Typ `BookingRequestInput` verlangt `responsibleName`/`contact` noch; die Tests übergeben sie (als „andere Werte“). `BookingRow.sport` ist noch `Sport`, der Test mit `sport: null` nutzt `as unknown as BookingRow`. Die Locators im AK7-E2E nehmen an: Beschriftungen „Verantwortliche Person“/„Kontakt“ als Text, dessen Elternelement auch den Wert enthält; „Kommt aus deinem Konto“ im Formular.

## 2026-12-08 · tester (Fassung 2, Locator-Korrektur)
- Geänderte Dateien: `e2e/f-33-hallenanfrage.spec.ts`, `specs/F-33/spec.md` (Eintrag unter „Änderungen“), `specs/F-33/log.md`.
- Grund: Leas Demo-Buchung `demo-anfrage-lea` liegt morgen 18:00–20:00; der Filter `18:00–20:00` traf ohne den früheren Filter „Volleyball“ zwei Einträge (Strict-Mode-Verstoß in AK1 und AK7). Jetzt filtert `newRequestIn` zusätzlich nach dem angezeigten Tag („TT.MM., 18:00–20:00“), berechnet aus `berlinDayInDays(3)`, und prüft `toHaveCount(1)`. Der Nora-Teil von AK7 filtert nach „Demo-Konto ohne E-Mail“ und prüft `toHaveCount(1)`; die Demo-Anfragen haben E-Mail-Kontakte, dort besteht keine Mehrdeutigkeit.
- Ausgeführte Befehle und Ergebnis: `tsc --noEmit`, `eslint .` ohne Meldungen. `f-33-hallenanfrage.spec.ts` im Scratch-Ordner (Port 3071) mit dem unversionierten Code des Coders: 16 bestanden (mobil und Desktop).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine.

## 2026-12-08 · coder (Fassung 2, Umsetzung)
- Geänderte Dateien: `src/lib/venues/responsible-person.ts` (`resolveResponsiblePerson`), `venue-model.ts` (Doku: `responsibleName`/`contact` bleiben im Typ, Repositories übernehmen übergebene Werte nicht), `booking-validation.ts`, `operator-view.ts`; `src/lib/data/` (`local-venue-repository.ts` setzt Name/Kontakt aus der angemeldeten Person, `booking-row-mapping.ts`: `BookingRow.sport: Sport | null`, `p_responsible_name`/`p_contact` entfallen, `p_sport` nur wenn gesetzt, `supabase-error-translation.ts`: `CONTACT_MISSING`); `src/components/venues/` (`booking-draft.ts`, `booking-request-form.tsx`: kein Sportart-Feld, Person und Kontakt als Text mit „Kommt aus deinem Konto“; `my-requests-view.tsx`, `operator-requests.tsx`: keine Sportart-Zeile bei `null`); neu `supabase/migrations/0005_booking_without_sport.sql`.
- Entscheidung Kontakt-Prüfung: `isValidContact` akzeptiert zusätzlich genau den Text „Demo-Konto ohne E-Mail“, sonst scheiterte jede Demo-Anfrage an der Kontaktprüfung. Alle AK5-Fälle bleiben unverändert.
- Migration 0005: `booking_requests.sport` nullable, Check `sport is null or sport in (...)`; `request_booking` neu ohne `p_responsible_name`/`p_contact`, `p_sport` Standard NULL, Name aus `profiles.display_name`, Kontakt aus `auth.users.email`, sonst Fehler `CONTACT_MISSING`; security definer, `search_path=''`, `require_profile`, Fehlercodes und Rechte wie in 0003. `create_event` und Seed brauchen keine Änderung. Nicht gegen eine Datenbank ausgeführt (M3 offen).
- Ausgeführte Befehle und Ergebnis: `tsc --noEmit` und `eslint .` ohne Meldungen; `npx vitest run` 581 bestanden/2 übersprungen; vollständige Playwright-Suite im Scratch-Ordner (Port 3071): 228 bestanden, 2 übersprungen.
- Versuche: 2 (erster Lauf: Kontaktprüfung des Demo-Platzhalters; E2E-Locator-Mehrdeutigkeit vom Tester in 711470c behoben)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema und Personendaten – menschliches Review nötig** (Migration 0005, RPC `request_booking`).

## 2026-12-08 · reviewer (Fassung 2)
- Geänderte Dateien: `specs/F-33/review.md` (Abschnitt „Fassung 2“, REV-04 bis REV-12), `specs/F-33/log.md`.
- Ausgeführte Befehle und Ergebnis: `npm run lint` 0 Befunde, `npm run typecheck` 0 Fehler, `npm run test` 581 bestanden/2 übersprungen; Coverage `src/lib/venues` 100 % Zeilen/93,85 % Zweige, `src/lib/data` 89,63 %/78,33 %; Playwright im Scratch-Ordner (Port 3071) f-33, f-35 (mit F-40), f-50 mit `--repeat-each 2`: 56 bestanden. `git diff 711470c 71532b2` über Testdateien leer. Proben (390/360 px, Anzeigen ohne Sportart, Fehlerübersetzung) gelöscht.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema und Personendaten – menschliches Review nötig** (Migration 0005). Ergebnis: Freigabe durch Agent mit 2 wichtigen Befunden (REV-04 `CONTACT_MISSING` wird nicht übersetzt; REV-05 Fehler zu Name/Kontakt im Formular unsichtbar) und 7 Hinweisen.

## 2026-12-08 · security-reviewer (Fassung 2)
- Geprüft: `git diff 711470c..71532b2`; Migrationen 0001, 0003, 0005; Sicherheitskonzept E-8; Spec AK3, AK7–AK10, NFR-7. Geschrieben: `specs/F-33/sicherheit.md` (Abschnitt „Fassung 2“).
- Ergebnis: Freigabe, nichts blockierend. `request_booking` (0005) entspricht dem Sicherheitskonzept; `auth.users.email` nur für die eigene Zeile; Name und Kontakt serverseitig fest. Befunde: W1 (sollte) `CONTACT_MISSING` ohne Übersetzung im Hallenpfad; P1 Konto-E-Mail geht zwingend an die Betreiberin, Text schärfen; H1 `requester_id` per API für die Betreiberin lesbar (aus 0003); H2 Feldfehler ohne sichtbares Feld; H3 Demo-Platzhalter in `isValidContact`; H4 Architektur nennt alte Signatur.
- Ausgeführte Befehle: `git diff`, `grep` (nur lesend). Keine Datenbank verfügbar, Migration nicht ausgeführt. M3 und N1–N13 offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema und Personendaten.** `supabase/migrations/0005_booking_without_sport.sql`, `supabase-error-translation.ts`, `local-venue-repository.ts`, `booking-row-mapping.ts`, `booking-validation.ts`, `booking-request-form.tsx`.

## 2026-12-08 · planner (nach Review Fassung 2)
- Geänderte Dateien: `specs/F-33/spec.md` (AK10 ergänzt, Oberfläche Fassung 2, Abwägung FB-26).
- Versuche: 1

## 2026-12-08 · tester (nach Review und Sicherheitsprüfung, Fassung 2)
- Geänderte Dateien: `src/lib/data/supabase-error-translation.test.ts` (CONTACT_MISSING, REV-04/W1), neu `src/components/venues/booking-request-form.test.tsx` (REV-05: E-Mail mit 122 Zeichen, erwartet Meldung mit `role="alert"`, `requestBooking` nicht aufgerufen), `e2e/f-33-hallenanfrage.spec.ts` (AK7: Hinweistext genau, P1), `src/lib/venues/occupancy-calendar.test.ts` (REV-06, `describeBlockDetail` mit `sport: null`), `specs/F-33/spec.md` (Zuordnungstabelle).
- Ausgeführte Befehle und Ergebnis: lint und typecheck ohne Meldungen; vitest der drei Dateien: 2 rot (CONTACT_MISSING liefert die allgemeine Meldung; kein Element mit `role="alert"` im Formular), REV-06 grün (Zweig war korrekt, Test schließt nur die Lücke); Playwright `F-33 AK7` im Scratch-Ordner (Port 3071): 2 rot (Mobile, Desktop), Hinweistext nicht gefunden.
- Versuche: 1
- Auffälligkeiten: Komponententest für „Meine Anfragen“ gibt es nicht, deshalb kein Test dazu.

## 2026-12-08 · coder (Befunde aus Review und Sicherheitsprüfung, Fassung 2)
- Geänderte Dateien: `src/lib/data/supabase-error-translation.ts` (`CONTACT_MISSING` von `eventMessages` nach `venueMessages`, Text „… Bitte melde dich mit E-Mail und Passwort an.“; REV-04, W1), `src/components/venues/booking-request-form.tsx` (Meldung mit `role="alert"` für Fehler zu Name/Kontakt über dem Preis und dem Knopf, REV-05; Hinweistext nach P1; Kontowerte als `<dl>` mit `<dt>`/`<dd>`, REV-08; `GuidePrice` ohne `user`, Zeiten über `toBerlinIso`, REV-11), `src/components/venues/venues.module.css` (Stil der Kontowerte). Keine Testdatei geändert.
- Ausgeführte Befehle und Ergebnis: lint und typecheck ohne Meldungen; `npx vitest run`: 58 Dateien bestanden (1 übersprungen), 584 Tests bestanden (2 übersprungen); Playwright komplett im Scratch-Ordner, Port 3071: erster Lauf 227 bestanden, 1 Fehlschlag (`smoke F-05 AK5`, Zeitüberschreitung beim ersten Kompilieren der Route `/erstellen`, nicht betroffener Bereich), zweiter Lauf 228 bestanden, 2 übersprungen, 0 Fehlschläge.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Fehlerübersetzung (`supabase-error-translation.ts`) und Personendaten im Formular. Nicht umgesetzt: REV-07 und die Schuld „Eingabe ohne Person“.
