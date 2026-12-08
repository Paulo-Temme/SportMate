# Review F-53 (keine Teilnahme an zeitlich überschneidenden Treffen)

Datum: 08.12.2026 · Geprüft: `git diff fb326ac..HEAD` (129cb6f Stub, b4daca0 Tests rot, 97232b2 Tests nach Spec-Nachtrag AK5,
6b1adc8 Arrange AK3, 022e096 Umsetzung, 0429541 E2E-Helfer) auf Branch `feature/F-53-keine-ueberschneidung`, Stand
`0ecef0c` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/events/time-overlap.ts`, `participation.ts`, `demo-events.ts`, `src/lib/data/local-event-repository.ts`,
`supabase-error-translation.ts`, `src/components/event/{join-action.ts,detail-action.tsx,event-detail.tsx}`,
`src/components/create-event/create-wizard.{tsx,module.css}`, Tests und E2E dazu. Migration 0006 nur grob auf
Übereinstimmung mit dem lokalen Verhalten (Sicherheit: `specs/F-53/sicherheit.md`, security-reviewer).
Ergebnis: **Freigabe mit Auflagen** (Agenten-Review; nichts blockierend, 1 × wichtig, 8 × Hinweis; menschliches Review der
Migration offen). Auflage: REV-01 vor dem Merge beheben oder als technische Schuld eintragen.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja, alle 6 Zeitraumfälle der Spec plus „Ziel innen“, erstes Treffen, leer, abgesagt, gleiche Kennung, 5 ungültige Zeiten, Eingabe unverändert | ja | Halb offen über `eventStart < end && start < eventEnd` (`time-overlap.ts:18`). Zeitzonen: Vergleich über `Date.parse` von ISO-Zeitpunkten mit Versatz, Tests mischen `+01:00` und `Z`. Ungültiges **Ziel** liefert `null` (`:32`), ungetestet (REV-05) |
| AK2 | ja (Sperre mit Titel, anschließend erlaubt, abgesagt/selbst, ohne `ownEvents`, Vorrang der 6 Gründe) | ja | Vorrang durch frühes `return` (`participation.ts:56`). Fall `unknown-date` prüft den Vorrang nicht wirklich (REV-05) |
| AK3 | ja (Organisatorin, beigetreten, 19–21, abgesagt, Demo-Treffen; Zahl bleibt gleich) | ja | Wiederbeitritt (idempotent) und „ausgebucht vor Überschneidung“ im Repository ungetestet (REV-01); per Sonde geprüft: Verhalten richtig |
| AK4 | ja (Repository: abgelehnt und nichts gespeichert, gegen beigetretenes Treffen, 19–21 gespeichert; Komponente `role="alert"`; E2E) | ja | Meldung zusätzlich als Toast (REV-06). Kein „Treffen bearbeiten“ im Code (`EventRepository` hat keine Änderungsmethode), die Regel wird beim Erstellen also nicht umgangen; Erstellen mit Hallenbuchung läuft durch dieselbe Prüfung |
| AK5 | ja (Unit Demo-Zeit an 6 Zeitpunkten inkl. Zeitumstellung, keine Demo-Person doppelt; E2E 3 Fälle) | ja | E2E nicht selbst ausgeführt (Orchestrator) |
| AK6 | ja (Text, `EventError`, kein Feld) | ja | Text doppelt (REV-04) |
| AK7 | manuell (M1, M2), offen | – | Grob: SQL entspricht dem lokalen Verhalten (siehe unten). **Mensch muss diesen Code selbst lesen.** |
| Q1 | E2E (`getByText` im Detail, Knopf fehlt) | ja | Meldung als `<p>` an der Stelle des Knopfs, im Lesefluss; Stil wie „hat begonnen“, nicht wie „Ausgebucht“ (REV-07) |
| Q2 | manuell (M1) | – | Sache der Migration (security-reviewer SEC-01 bis SEC-03) |

Übereinstimmung lokal ↔ SQL (0006): beide halb offen (`starts_at < Ende and Beginn < ends_at`), beide ohne abgesagte
Treffen und ohne das Ziel selbst, beide Reihenfolge abgesagt → begonnen → bereits dabei (unverändert zurück) → ausgebucht →
Überschneidung (`0006:45–73` ↔ `addParticipant` vor `requireNoOverlap`, `local-event-repository.ts:86–87`). Lokal zählt
`isMember` (Teilnehmerliste; die Organisatorin steht dort durch `event-creation.ts:28`), SQL zählt `participations` –
gleichwertig. Abweichung nur bei ungültigem Zeitraum beim Erstellen: lokal validiert `buildEvent` vorher, SQL prüft die
Überschneidung vor den Constraints (SEC-04 des security-reviewers).

Nicht in der Spec, aber gebaut: nichts. Tests vor Code: ja (Stub 129cb6f → Tests b4daca0/97232b2/6b1adc8 → Umsetzung
022e096 ändert keine Testdatei). 0429541 ändert nach der Umsetzung den E2E-Helfer (Warten auf Überschrift, eindeutiger
Locator), Orakel unverändert. Alle Commits beginnen mit `F-53`, keine Co-Author-Zeilen. Issue #17 im Backlog eingetragen.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff
nicht vorhanden). Keine Tests gelöscht; Anpassungen bestehender Tests wegen der Volleyball-Zeit: keine (Begründung in der Spec).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S: security-reviewer). Regel einmal geschrieben in `src/lib/events/time-overlap.ts`, genutzt
von `checkJoinAvailability`, lokalem Repository (Beitreten und Erstellen) und über `resolveJoinAction` von der Detailansicht.
Abhängigkeitsrichtung stimmt: `time-overlap.ts` importiert nur `event-model` (Typ), `participation.ts` nur aus
`src/lib/events`; das Repository (Datenzugriff) nutzt Kernlogik; die Oberfläche lädt die eigenen Treffen über
`useEventList` → `EventRepository`. Kein `@supabase/*` außerhalb `src/lib/data`. Zeit wird übergeben (E5).
Kommentare: Datei- und Funktionskommentare mit Zweck, Eingaben, Rückgabe, Fehlerfällen, Feature-ID vorhanden; `addParticipant`
nennt, dass der Aufrufer die Überschneidung prüft (gut). Namen nach Standard (`findOverlappingEvent`, `describeOverlap`,
`requireNoOverlap`, `OverlapTarget`, `OverlapCandidate`). Komplexität aller neuen Funktionen geschätzt ≤ 3.
Gast ohne Konto: `listEvents({ mine: true })` liefert lokal `[]` (kein Mitglied), in Supabase kehrt `readViewer` ohne
Abfrage zurück (`supabase-event-repository.ts:109`, `:40`) – keine Fehlermeldung, keine zusätzliche Abfrage; der Knopf führt
wie bisher zur Anmeldung. `mineFilters` ist eine Modulkonstante, die Liste lädt also nicht in Schleife.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/lib/data/local-event-repository.ts:86–87`, `src/lib/data/local-event-repository.test.ts:112–208` | A2, A3, C9 | wichtig | Zwei Entscheidungen der Umsetzung sind ungetestet: (a) Wiederbeitritt bleibt idempotent, auch wenn schon eine Überschneidung gespeichert ist (`if (joined !== event)`); (b) ein volles Treffen meldet „Leider gerade ausgebucht.“ statt der Überschneidung (Reihenfolge `addParticipant` vor `requireNoOverlap`). Fall (a) ist real: eigene Treffen im Browser-Speicher überleben den Tageswechsel (`readState`, `:148`) und können aus der Zeit vor F-53 stammen; in Supabase bleiben Altfälle laut AK7 bestehen. Mutanten `if (true)` oder vertauschte Reihenfolge überleben alle Tests. Sonde (tsx, danach gelöscht): Wiederbeitritt bei vorhandener Überschneidung → unverändert, `participantCount` 2; volles Treffen mit Überschneidung → „Leider gerade ausgebucht.“ – das Verhalten stimmt also. | tester: zwei Tests unter `F-53 AK3` (Wiederbeitritt mit gespeicherter Überschneidung wirft nicht und ändert nichts; volles überschneidendes Treffen → Ausgebucht-Meldung). | offen |
| REV-02 | `src/components/event/event-detail.tsx:160`, `:188` | U1 | Hinweis | `own.status` wird nicht ausgewertet. Während die eigenen Treffen laden, steht „Jetzt teilnehmen“ und wird danach durch die Meldung ersetzt (kurzes Springen; hat der Knopf den Fokus, geht er verloren). Bei Ladefehler fehlt der Hinweis still; der Klick scheitert dann mit Toast. Kein Fehlverhalten, weil Repository bzw. `join_event` die Regel durchsetzen. | Während `own.status === 'loading'` den Knopf deaktiviert lassen (wie `busy`) oder den Aktionsbereich erst nach dem Laden zeigen; Fehler bewusst ignorieren und das kommentieren. | offen |
| REV-03 | `src/components/event/event-detail.tsx:160`, `src/lib/data/supabase-event-repository.ts:37–51` | E5, Leistung | Hinweis | Angemeldet kostet jede Detailseite in Supabase zwei zusätzliche Abfragen (`participations`, dann `events in (…)`), nach jeder Datenänderung (`dataVersion`) erneut. Geladen werden alle eigenen Treffen inklusive vergangener und abgesagter, die Liste wächst mit der Nutzungsdauer; `orderEventCards` sortiert unnötig. Bei der heutigen Datenmenge unkritisch. | Akzeptieren; später eine schlanke Abfrage „eigene kommende, nicht abgesagte Treffen“ im Repository oder `useEventList` mit Reihenfolge `chronological` (spart die Sortierung). In `docs/tech-debt.md` notieren. | offen |
| REV-04 | `src/lib/events/participation.ts:25`, `src/lib/data/supabase-error-translation.ts:29`, `src/lib/events/time-overlap.ts:43–44` | E6, C5, C8 | Hinweis | Der Text „Zur selben Zeit bist du schon bei einem anderen Treffen dabei.“ steht zweimal; der Eintrag in `blockMessages` ist unerreichbar (bei `overlap` kommt die Meldung immer aus `describeOverlap`), existiert nur wegen des `Record`-Typs. `describeOverlap` hat einen dritten, abweichenden Rückfall („bei „einem anderen Treffen“ dabei“ mit Anführungszeichen), unerreichbar, weil `SportEvent`/`StoredEvent` immer einen Titel haben, und ungetestet (Coverage Zeile 44). Der Parametertyp verlangt `startsAt`/`endsAt`, die nicht gelesen werden. | Eine Konstante `overlapWithoutTitleMessage` in `time-overlap.ts` exportieren und in `participation.ts` und `supabase-error-translation.ts` nutzen; `describeOverlap(event: { title: string })` ohne Rückfall. | offen |
| REV-05 | `src/lib/events/participation.test.ts:112`, `:118`; `src/lib/events/time-overlap.ts:32` | A2, A3 | Hinweis | Vorrangtest `unknown-date`: Ziel und `clash` haben `startsAt: ''`; `findOverlappingEvent` liefert dann ohnehin `null`, der Test bliebe grün, wenn die Überschneidung Vorrang hätte. Der Zweig „Ziel ohne gültigen Zeitraum → null“ (`time-overlap.ts:32`) ist ungetestet (Coverage). | Für `unknown-date` ein `clash` mit gültigem Zeitraum verwenden, der das Ende des Ziels überschneidet; AK1-Test „ungültiges Ziel → null“ ergänzen. | offen |
| REV-06 | `src/components/create-event/create-wizard.tsx:116–118` | U2 | Hinweis | Die Meldung erscheint als `role="alert"` **und** als Toast (`role="status"`, `toast-provider.tsx:37`); Screenreader lesen sie zweimal. Fehler, die kein `EventError` sind (Netz), zeigen weiter nur den Toast – gewollt, aber nicht kommentiert. | Bei gesetztem `formError` keinen Toast zeigen, oder die Doppelung im Kommentar begründen. | offen |
| REV-07 | `src/components/event/detail-action.tsx:74`, `specs/F-53/spec.md` (Oberfläche) | A4, D1 | Hinweis | Spec: „gleicher Platz und Stil wie ‚Ausgebucht‘“. Umgesetzt als `<p class="closed">` (Stil wie „hat bereits begonnen“), „Ausgebucht“ ist ein deaktivierter Knopf. Für Q1 ist der Text die bessere Lösung (lesbar, kein deaktivierter Knopf mit langer Beschriftung). | Akzeptieren, Spec-Satz auf „Platz und Stil wie ‚hat bereits begonnen‘“ anpassen (planner). | offen |
| REV-08 | `src/lib/events/time-overlap.ts:15–19` ↔ `supabase/migrations/0006_no_overlapping_participation.sql:62–73`, `:139–149`; `docs/architecture.md` | E6, E7 | Hinweis | Die Regel steht bewusst in TS und SQL (wie Plätze nach ADR-0006); E6 verlangt dafür eine ADR-Grundlage. `docs/architecture.md` nennt F-53 noch nicht (auch SEC-05). Inhaltlich gleich (siehe Stufe 1). | ADR-0006 um „Überschneidung eigener Treffen“ ergänzen oder Verweis in der Architektur; Abgleich (`sync`) nach dem Merge. | offen |
| REV-09 | `src/lib/data/local-event-repository.ts:87` | E4 | Hinweis | `joinEvent` liest den Speicher im Callback ein zweites Mal (`this.readState()`), obwohl `updateEvent` den Stand schon hat (`:116`). Ergebnis gleich, aber doppeltes JSON-Parsen und eine versteckte Annahme, dass sich der Stand dazwischen nicht ändert. | Den Stand an den Callback übergeben (`change(current, viewer, state.events)`) oder kommentieren. | offen |

## Prüfläufe (08.12.2026, Stand 0ecef0c)
`source ~/.nvm/nvm.sh && make check`: ESLint 0 Befunde, `tsc --noEmit` 0 Fehler, Vitest 62 Dateien bestanden / 1
übersprungen, **654 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
Coverage (`vitest run --coverage`, Anweisungen/Zweige): `time-overlap.ts` 90,9/87,5 (Zeilen 100; offen `:32`, `:44`),
`participation.ts` 100, `local-event-repository.ts` 98,7/93,9, `supabase-error-translation.ts` 97,6/90,6,
`join-action.ts` 70/63,6, `create-wizard.tsx` 77/70,5, `detail-action.tsx` und `event-detail.tsx` 0 (nur E2E).
Sonde (tsx-Skript gegen `LocalEventRepository`, danach gelöscht): siehe REV-01.
Playwright: nicht selbst gelaufen (Orchestrator). Migration: nicht ausgeführt (keine Datenbank).

## Bug-Tickets (Entwürfe)
Keine. Kein Verhaltensfehler gefunden; REV-01 ist eine Testlücke, das Verhalten ist per Sonde bestätigt.

## Technische Schulden
- REV-03: schlanke Abfrage der eigenen kommenden Treffen für die Detailseite (Leistung, wächst mit Nutzungsdauer).
- REV-02, REV-04 bis REV-07, REV-09 können aufgeschoben werden (Darstellung, Lesbarkeit, Testschärfe; keine Fehlfunktion).
- REV-01 nur, falls nicht vor dem Merge behoben.

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/architecture.md`: Baustein `time-overlap.ts`, RPC-Tabelle (`join_event`/`create_event` mit Profilsperre und
  `EVENT_OVERLAP`, SEC-05), ADR-0006 bzw. Verweis (REV-08).
- `docs/traceability.md` per `make trace`, `docs/backlog.md` Status nach Merge.

## Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen: `supabase/migrations/0006_no_overlapping_participation.sql` (Datenbankschema,
`security definer`-Funktionen `join_event` und `create_event`); Prüfung im Detail in `specs/F-53/sicherheit.md`.

Freigabe mit Auflagen

Freigabe

## Nachtrag (Orchestrator, 08.12.2026)
- REV-01: zwei Schutztests ergänzt (b46fed7), Verhalten war richtig. REV-05: Vorrangtest mit gültigem Zeitraum und Test für ungültiges Ziel ergänzt.
- REV-02, REV-04, REV-06, REV-09 behoben (56ba17a); REV-06 durch Test belegt; REV-02 ohne Komponententest (Begründung im Log des testers), Verhalten per E2E-Lauf ohne Regression.
- REV-07: Spec an die bessere Lösung angepasst (9a3bcfd). REV-03 als technische Schuld, REV-08 im Doku-Abgleich.
- Prüfläufe nach den Korrekturen: `make check` grün (Vitest 662 bestanden, 2 übersprungen); Playwright komplett 252 bestanden, 2 übersprungen.
- Kein erneutes Review: nur ein „wichtig“-Befund, mit Tests belegt (Vorgehen wie F-39/F-43).
