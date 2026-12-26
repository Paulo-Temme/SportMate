# Testfallkatalog SportMate

Stand 26.12.2026: Commit `a99f8ad` mit den Tests dieses Abgleichs, gezählt aus dem Vitest-JSON und `playwright test --list`.
Strategie und Regeln: `docs/teststrategie.md`. Ergebnisse der Läufe: `docs/testing/testbericht.md`.

Jede Zeile nennt Story/AK, Vorbedingung, Eingabe, das erwartete Ergebnis (Test-Orakel, steht so im Test) und die Fundstelle
`Datei › Testname`. Gemeinsame Vorbedingung aller Akzeptanztests: Dev-Server im lokalen Modus mit Demodaten relativ zu „jetzt“,
Offline-Karte, `de-DE`, `Europe/Berlin`; jeder Test läuft in beiden Projekten (Mobile Chrome = Pixel 7, Desktop Chrome).

## Automatische Tests je Ebene und Story

| Ebene | Tests | Dateien | davon einzeln beschrieben |
| --- | ---: | ---: | ---: |
| Unit (`src/lib`) | 1215 | 95 | 50 |
| Komponente (`src/components`) | 361 | 48 | 30 |
| Integration (`tests/integration` und `*.int.test.ts(x)` in `src`) | 92 (2 nur mit echter Datenbank) | 17 | 15 |
| **Vitest gesamt** | **1668** | **160** | |
| Akzeptanz / E2E (`e2e`), je mobil und Desktop | 184 (368 Läufe) | 35 | 80 |

Ein Test mit mehreren Story-IDs im Namen zählt bei jeder dieser Storys, die Spaltensummen sind deshalb höher als die Gesamtzahlen.

| Story | Unit | Komponente | Integration | E2E |
| --- | ---: | ---: | ---: | ---: |
| F-00 | 97 | 0 | 0 | 1 |
| F-01 | 46 | 0 | 7 | 6 |
| F-02 | 4 | 2 | 5 | 3 |
| F-03 | 48 | 24 | 0 | 2 |
| F-05 | 10 | 1 | 0 | 6 |
| F-06 | 0 | 5 | 0 | 4 |
| F-07 | 0 | 2 | 0 | 3 |
| F-08 | 15 | 1 | 0 | 6 |
| F-09 | 0 | 1 | 0 | 2 |
| F-12 | 8 | 5 | 0 | 5 |
| F-13 | 2 | 8 | 0 | 3 |
| F-14 | 1 | 0 | 0 | 1 |
| F-15 | 0 | 0 | 0 | 1 |
| F-17 | 19 | 13 | 2 | 6 |
| F-18 | 3 | 3 | 4 | 1 |
| F-20 | 3 | 0 | 0 | 0 |
| F-22 | 39 | 3 | 8 | 4 |
| F-23 | 0 | 0 | 4 | 1 |
| F-24 | 4 | 0 | 0 | 3 |
| F-25 | 4 | 1 | 0 | 1 |
| F-31 | 18 | 23 | 0 | 15 |
| F-32 | 30 | 0 | 0 | 1 |
| F-33 | 66 | 1 | 1 | 5 |
| F-34 | 10 | 0 | 0 | 3 |
| F-35 | 37 | 1 | 1 | 3 |
| F-37 | 15 | 2 | 0 | 13 |
| F-39 | 12 | 11 | 0 | 7 |
| F-40 | 8 | 4 | 1 | 2 |
| F-42 | 18 | 0 | 4 | 2 |
| F-43 | 75 | 3 | 2 | 6 |
| F-44 | 0 | 6 | 0 | 8 |
| F-45 | 0 | 8 | 0 | 9 |
| F-49 | 57 | 2 | 0 | 10 |
| F-50 | 16 | 0 | 4 | 3 |
| F-51 | 40 | 9 | 0 | 5 |
| F-52 | 80 | 25 | 0 | 8 |
| F-53 | 56 | 3 | 0 | 4 |
| F-54 | 23 | 12 | 0 | 4 |
| F-55 | 8 | 13 | 0 | 2 |
| F-56 | 9 | 7 | 0 | 1 |
| F-57 | 13 | 14 | 0 | 1 |
| F-58 | 14 | 8 | 0 | 2 |
| F-60 | 5 | 2 | 0 | 0 |
| F-61 | 40 | 18 | 0 | 8 |
| F-62 | 2 | 6 | 0 | 0 |
| F-63 | 30 | 6 | 0 | 0 |
| F-64 | 39 | 9 | 25 | 3 |
| F-65 | 42 | 7 | 0 | 1 |
| F-66 | 54 | 11 | 0 | 1 |
| F-67 | 22 | 10 | 1 | 2 |
| F-70 | 12 | 5 | 0 | 1 |
| F-71 | 45 | 12 | 0 | 1 |
| F-72 | 3 | 0 | 2 | 0 |
| F-73 | 14 | 11 | 5 | 1 |
| F-74 | 6 | 9 | 0 | 0 |
| F-75 | 5 | 1 | 1 | 0 |
| F-77 | 3 | 7 | 5 | 0 |
| F-78 | 12 | 3 | 2 | 0 |
| F-79 | 14 | 14 | 17 | 1 |
| F-80 | 9 | 0 | 5 | 0 |
| F-81 | 2 | 5 | 9 | 0 |
| F-82 | 4 | 4 | 0 | 0 |
| F-83 | 10 | 1 | 0 | 0 |
| BUG-04 | 3 | 0 | 0 | 0 |
| BUG-05 | 0 | 2 | 0 | 1 |
| BUG-06 | 0 | 3 | 0 | 1 |
| BUG-08 | 0 | 1 | 0 | 0 |
| BUG-09 | 7 | 5 | 0 | 0 |
| BUG-10 | 20 | 0 | 0 | 0 |
| BUG-11 | 0 | 0 | 3 | 0 |

## Unit-Tests (repräsentative Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-U-01 | F-00 AK1 / F-17 AK1 | gültiger `EventInput`, angemeldete Person | Treffen erstellen | Organisator zählt mit (Belegung 1), Zeit normalisiert | `event-creation.test.ts › F-00 AK1: zählt die organisierende Person automatisch mit und normalisiert die Zeit` |
| TC-U-02 | F-00 AK1 | Gast | Kennung `""` bzw. `"   "` | Fehler, kein Treffen | `event-creation.test.ts › F-00 AK1: verweigert das Erstellen für Gäste (Kennung "")` |
| TC-U-03 | F-17 AK4 | gültiger Entwurf | `capacity` 1, 51, 2.5 | Fehler mit Feld `capacity` | `event-creation.test.ts › F-00 AK1: weist ungültige Daten mit Feldangabe ab: {"capacity":51}` (u. a.) |
| TC-U-04 | F-17 AK4 | gültiger Entwurf | Randwerte `capacity` 2 und 50, Titel 3 und 80 Zeichen | akzeptiert | `event-creation.test.ts › F-00 AK1: akzeptiert Randwerte: {"capacity":50}` (u. a.) |
| TC-U-05 | F-13 | gültiger Entwurf | `costCents` −1, 5001, 1.5 | Fehler mit Feld `costCents` | `event-creation.test.ts › F-00 AK1: weist ungültige Daten mit Feldangabe ab: {"costCents":5001}` |
| TC-U-06 | F-25 AK3 | Kapazität 10 | Mindestzahl 11 | verständliche Feldmeldung „Mindestzahl darf die Plätze nicht übersteigen.“ | `event-creation.test.ts › F-25 AK3: meldet eine Mindestzahl über der Kapazität verständlich` |
| TC-U-07 | F-00 AK2 / F-22 AK2 | Treffen mit 1 freien Platz | Lea tritt bei, Lea erneut, dann Tom | Lea dabei; Wiederholung liefert dasselbe Objekt; Tom → „Leider gerade ausgebucht.“; Status „Ausgebucht“ | `participation.test.ts › F-00 AK2: verhindert Doppelteilnahme und Überbelegung, ohne die Eingabe zu ändern` |
| TC-U-08 | F-18 AK3 | Treffen von Alex | `cancelEvent` durch Lea; Alex verlässt | Fehler „Nur …“ bzw. „organisierende …“; Absage durch Alex → `cancelled`, idempotent | `participation.test.ts › F-00 AK2: prüft die Rechte der organisierenden Person unabhängig von der Oberfläche` |
| TC-U-09 | F-00 AK2 | jetzt = Beginn | beitreten, verlassen, absagen | jeweils Fehler „begonnen“ | `participation.test.ts › F-00 AK2: sperrt Änderungen ab Beginn des Treffens` |
| TC-U-10 | F-22 AK2 | 6 Treffen in je einem Sperrzustand | `checkJoinAvailability` | `{canJoin:false, reason, message}` je Fall, Eingabe unverändert | `participation.test.ts › F-22 AK2: nennt den Grund, warum Beitritt nicht geht (0)` (bis 5) |
| TC-U-11 | F-06 AK1 | 3 Treffen | Sportarten Fußball+Badminton; kombiniert mit Niveau | 2 Treffer (ODER); kombiniert nur `badminton` (UND) | `event-search.test.ts › F-00 AK3: verknüpft Sportarten per ODER und Filtergruppen per UND` |
| TC-U-12 | F-06 AK2/AK3 | jetzt fest (26.10.2026) | Zeitraum heute/morgen/Woche/Datum 2026-10-28 | 0 / 2 / 3 / `['badminton']` | `event-search.test.ts › F-00 AK3: filtert heute, morgen, Woche und konkretes Datum` |
| TC-U-13 | F-06 AK2 | Treffen Sonntag und Montag | Zeitraum „Woche“ | nur `sonntag` | `event-search.test.ts › F-00 AK3: Woche endet am Sonntag` |
| TC-U-14 | F-05 AK4 | Treffen hat begonnen | keine Filter | leere Liste | `event-search.test.ts › F-00 AK3: blendet begonnene Treffen aus` |
| TC-U-15 | F-05 | UTC-Grenzen | `2026-10-26T23:30:00Z`, `2026-07-01T22:30:00Z`, `…21:59:00Z` | `2026-10-27`, `2026-07-02`, `2026-07-01` | `event-search.test.ts › F-00 AK3: berechnet den Kalendertag in Europe/Berlin auch an UTC-Grenzen` |
| TC-U-16 | F-05 AK3 | Liste mit vollen und freien Treffen | Sortierung | nur volle ans Ende, relative Reihenfolge bleibt | `list-order.test.ts › F-00 AK5: verschiebt nur volle Treffen und lässt Quelle und relative Reihenfolge unverändert` |
| TC-U-17 | F-12 AK3 (FB-45) | Treffen ohne Altersgruppe | `describeAgeGroup('')` | „Alter: offen für alle“ | `event-presentation.test.ts › F-12 AK3 (FB-45): Treffen ohne Altersgrenze heißt "Alter: offen für alle"` |
| TC-U-18 | F-00 AK4 | unvollständige Daten, z. B. `{capacity:-1, participantCount:0}` | `summarizePlaces` | keine erfundene Verfügbarkeit | `event-presentation.test.ts › F-00 AK4: erfindet keine Verfügbarkeit für unvollständige Daten: {"capacity":-1,"participantCount":0}` (u. a.) |
| TC-U-19 | F-13 AK3 (Issue #41) | Demodaten | alle Demotreffen lesen | jedes hat einen Ortsnamen und Kosten 0 | `demo-events.test.ts › F-13 AK3 (geändert, Issue #41): jedes Demotreffen hat einen Ortsnamen und ist kostenlos (Kosten 0)` |
| TC-U-20 | F-01 AK2 | Registrierung | Passwort `kurz12` | Fehler „Mindestens 8 Zeichen“ | `credential-validation.test.ts › F-01 AK2: lehnt Passwörter unter 8 Zeichen ab` |
| TC-U-21 | F-01 | Registrierung | E-Mail `""`, `lea`, `lea@`, `@example.org`, `lea example@org.de`, `lea@example` | jeweils abgelehnt | `credential-validation.test.ts › F-01: lehnt ungültige E-Mail ab ("lea@")` (6 Fälle) |
| TC-U-22 | F-01 AK1 | leerer Speicher | Registrierung Lea | Speicher enthält E-Mail, aber nicht das Klartext-Passwort | `local-auth-gateway.test.ts › F-01 AK1: speichert das Passwort nur als Hash` |
| TC-U-23 | F-22 AK4 | DB-Fehler `EVENT_FULL` | `translateEventError` | `EventError` „Leider gerade ausgebucht.“ | `supabase-error-translation.test.ts › F-22 AK4: übersetzt EVENT_FULL` |
| TC-U-24 | F-17 AK4 | DB-Fehler `INVALID_INPUT`, detail `events_capacity_range` | `translateEventError` | Feldmeldung für `capacity` aus `event-validation` | `supabase-error-translation.test.ts › F-17 AK4: INVALID_INPUT mit events_capacity_range ergibt eine Feldmeldung` |
| TC-U-25 | F-22 | Supabase-Repository mit Mock-Client | `getEvent('demo-fussball')`, `joinEvent('kein-uuid')` | `null` bzw. „Dieses Treffen gibt es nicht.“, kein RPC-Aufruf | `supabase-gateways.test.ts › F-22: unbekannte Kennungen ohne UUID-Form gibt es nicht` |
| TC-U-26 | F-17 AK4 (BUG-04) | gültiger Entwurf | Dauer 12 h bzw. 12 h 1 min | 12 h akzeptiert; 12 h 1 min abgelehnt mit eigener Meldung zur Höchstdauer | `event-creation.test.ts › F-17 AK4: 12 Stunden sind erlaubt, 12 Stunden und 1 Minute nicht – mit eigener Meldung` |
| TC-U-27 | F-17 AK3/AK4 (BUG-04) | gültiger Entwurf | Ende vor Beginn | Meldung zur Reihenfolge, nicht zur Dauer | `event-creation.test.ts › F-17 AK4: Ende vor Beginn meldet weiterhin die Reihenfolge, nicht die Dauer` |
| TC-U-28 | F-17 AK4 (BUG-04) | DB-Fehler `INVALID_INPUT`, detail `events_max_duration` | `translateEventError` | Meldung zur Höchstdauer statt „Das Ende muss nach dem Beginn liegen.“ | `supabase-error-translation.test.ts › F-17 AK4 (BUG-04): events_max_duration ergibt die Meldung zur Höchstdauer, nicht die zur Reihenfolge` |
| TC-U-29 | F-12 AK1 | Beginn/Ende in Berliner Zeit | `formatEventSchedule` | Wochentag, Datum, Uhrzeit und Dauer, z. B. „Do, 26.11., 18:00–20:00 Uhr · 2 Std.“; Minuten, „1 Std.“, Sommerzeit, über Mitternacht; ohne Dauer, wenn Ende ≤ Beginn; Fehler bei ungültigem Datum | `event-presentation.test.ts › F-12 AK1: zeigt Wochentag, Datum, Uhrzeit und Dauer in Stunden` (+ 4 weitere) |
| TC-U-30 | F-05 AK1 (REV-04) | festes „jetzt“ | `describeDayLabel` heute/morgen/später, Herbst- und Frühjahrsumstellung | „Heute“, „Morgen“, sonst kurzes Datum; über die Zeitumstellung richtig; Fehler bei ungültigem Datum | `event-presentation.test.ts › F-05 AK1: rechnet über die Zeitumstellung im Herbst und Frühjahr richtig` (+ 2 weitere) |
| TC-U-31 | F-08 AK5 | Marker mit Bildschirmfeldern | `groupOverlappingMarkers` | weit entfernte bleiben einzeln, überlappende werden Gruppe, Feldgrenze ist keine Überlappung, Gruppe im Mittel, wachsende Gruppe nimmt Nachzügler auf, Ergebnis ohne Überlappung, leere Eingabe → keine Gruppen | `marker-grouping.test.ts › F-08 AK5: im Ergebnis überlappt keine Gruppe eine andere` (+ 6 weitere) |
| TC-U-32 | F-08 AK6 | Gruppe mit verschiedenen bzw. gleichen Orten | `canSpreadGroup`, `findMarkerBounds` | verschiedene Orte auffächerbar, gleicher Ort nicht; Ausdehnung korrekt | `marker-grouping.test.ts › F-08 AK6: Gruppe mit verschiedenen Orten lässt sich auffächern, gleicher Ort nicht` (+ 1) |
| TC-U-33 | F-08 AK3 | Offline-Karte, Fläche fester Größe | `placeOnOfflinePlane` | Ecken/Mitte auf feste Anteile, Norden oben, skaliert mit Fläche, Einzelort mittig | `marker-grouping.test.ts › F-08 AK3: legt Ecken und Mitte auf feste Anteile der Fläche (Norden oben)` (+ 2) |
| TC-U-34 | F-24 AK1/AK3 | Treffen eigener, besuchter, fremder Art | `splitViewerEvents` | organisiert / dabei getrennt, fremde ignoriert; ohne eigene beide leer | `viewer-events.test.ts › F-24 AK1: trennt organisierte von besuchten Treffen und ignoriert fremde` |
| TC-U-35 | F-18 AK1 (REV-05) | Dialog mit fokussierbaren Elementen | `findTrapTarget`: Tab am letzten / Shift+Tab am ersten, Fokus außerhalb | springt zyklisch; Fokus wird hineingeholt; ohne Ziele bleibt er im Dialog | `focus-trap.test.ts › F-18 AK1: springt vom letzten zum ersten Element und rückwärts vom ersten zum letzten` (+ 2) |
| TC-U-36 | F-01 AK5 (REV-12) | Supabase-Auth-Gateway mit Mock | Listener abbestellen, bevor der geplante Rückruf läuft | Listener wird nicht mehr aufgerufen | `supabase-gateways.test.ts › F-01 AK5: nach dem Abbestellen erreicht ein schon geplanter Rückruf den Listener nicht mehr` |
| TC-U-37 | F-22 AK4 | Fach- bzw. technischer Fehler | `describeActionFailure` | Fachfehler behalten deutsche Meldung; Netz-/unbekannte Fehler zeigen nie die Rohmeldung | `failure-message.test.ts › F-22 AK4: technische Fehler (Netz, unbekannt) zeigen nie die Rohmeldung` |

## Komponententests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-K-01 | F-05 AK2 | Treffen Kapazität 10, Belegung 5 | `EventCard` rendern | Text „5 von 10 Plätzen frei“ | `event-card.test.tsx › F-05 AK2: zeigt die freien Plätze als "5 von 10 Plätzen frei"` |
| TC-K-02 | F-12 AK2, F-58 AK3 | Altersgruppe „20–25“ | `EventCard` rendern | „Empfohlen: 20–25 Jahre“, nicht „Alter: 20–25 Jahre“ | `event-card.test.tsx › F-58 AK3 (geändert, Issue #52): Karte mit Altersgruppe „20–25“ zeigt „Empfohlen: 20–25 Jahre“, nicht „Alter: 20–25 Jahre“` |
| TC-K-03 | F-22 AK5 | freie Plätze | rendern | sichtbarer Button „Jetzt teilnehmen“ | `event-card.test.tsx › F-22 AK5: trägt bei freien Plätzen einen sichtbaren Button "Jetzt teilnehmen"` |
| TC-K-04 | F-22 AK2 | ausgebucht | rendern | „Ausgebucht“, kein Beitritt möglich | `event-card.test.tsx › F-22 AK2: ausgebuchtes Treffen zeigt "Ausgebucht" ohne Beitrittsmöglichkeit` |
| TC-K-05 | F-22 AK1 | Person nimmt teil | rendern | „Dabei“ statt Button | `event-card.test.tsx › F-22 AK1: wer schon teilnimmt, sieht "Dabei" statt des Buttons` |
| TC-K-06 | F-08 AK2 | Liste | Klick auf Karte | Auswahl-Callback mit dem Treffen | `event-card.test.tsx › F-08 AK2: Klick auf die Karte wählt das Treffen aus` |
| TC-K-07 | F-17 AK2 | Assistent Schritt 3 | Treffpunkt leer, Veröffentlichen | Feld `aria-invalid`, Meldung verknüpft | `step-fields.test.tsx › F-17 AK2: fehlender Treffpunkt markiert das Feld und verknüpft die Meldung` |
| TC-K-08 | F-17 AK4 | Schritt 3 | Kapazität 51 | Grenze am Feld „Plätze insgesamt“ | `step-fields.test.tsx › F-17 AK4: Kapazität 51 zeigt die Grenze am Feld "Plätze insgesamt"` |
| TC-K-09 | F-17 AK3 | Entwurf | Ende vor Beginn | Fehler in Schritt 2 | `event-draft.test.ts › findStepErrors F-17 AK3: Ende vor Beginn wird in Schritt 2 gemeldet` |
| TC-K-10 | F-17 AK1 | Entwurf | Datum, Uhrzeit, Zahlen als Text | korrekter `EventInput` | `event-draft.test.ts › buildEventInput F-17 AK1: wandelt Datum, Uhrzeit und Zahlen in die Eingabe der Kernlogik um` |
| TC-K-11 | F-06 AK1 | Filterleiste | Volleyball an, Laufen an, Volleyball aus | Filter `sports` entsprechend | `filter-controls.test.tsx › F-06 AK1: Sportarten lassen sich mehrfach wählen und wieder abwählen` |
| TC-K-12 | F-06 AK5 | gesetzte Filter | „Filter zurücksetzen“ | alle Filter leer | `filter-controls.test.tsx › F-06 AK5: "Filter zurücksetzen" leert alle Filter` |
| TC-K-13 | F-02 AK3 | Rücksprungziel | `weiter=/treffen/<id>` bzw. fremdes Ziel (z. B. andere Domain) | Rücksprung zu den Details bzw. Ersatzziel (kein offener Redirect) | `return-path.test.ts › F-02 AK3: lehnt fremde Ziele ab und nutzt das Ersatzziel` |
| TC-K-14 | F-05 AK1 | Sheet (jetzt `src/lib/ui`) | Tastatur Pfeil hoch/runter | ein Rastpunkt weiter | `sheet-snap.test.ts › stepSnapPoint F-05 AK1: Tastatur bewegt das Sheet um einen Rastpunkt` |
| TC-K-15 | F-08 AK1 | Positron-Stil (jetzt `src/lib/map`) | `buildMapTheme` | Wasser bläulich-grau, Grün blass, Straßen weiß (Token-Farben) | `map-theme.test.ts › F-08 AK1: Wasser bläulich-grau, Grünflächen blass, Straßen weiß` |
| TC-K-16 | F-18 AK1 (REV-05) | Bestätigungsdialog offen | Tab / Shift+Tab | Fokus bleibt im Dialog | `confirm-dialog.test.tsx › F-18 AK1 (REV-05): Tab und Shift+Tab bleiben im Dialog` |
| TC-K-17 | F-18 AK1 (REV-05) | Dialog über Auslöser geöffnet | Schließen | Fokus wieder auf dem Auslöser | `confirm-dialog.test.tsx › F-18 AK1 (REV-05): nach dem Schließen liegt der Fokus wieder auf dem Auslöser` |
| TC-K-18 | F-18 AK1 (REV-05) | Dialog, Aktion läuft bzw. nicht | Escape | bricht ab, außer während die Aktion läuft | `confirm-dialog.test.tsx › F-18 AK1 (REV-05): Escape bricht ab, außer während die Aktion läuft` |
| TC-K-19 | F-06 AK1 (REV-06) | Filterdialog offen | Tab am letzten Element | Fokus bleibt im Filterdialog | `filter-controls.test.tsx › F-06 AK1 (REV-06): Tab bleibt im Filterdialog` |
| TC-K-20 | F-12 AK3 (FB-45) | Treffen ohne Altersgruppe | `EventCard` rendern | „Alter: offen für alle“ | `event-card.test.tsx › F-12 AK3 (FB-45): ohne Altersgrenze steht "Alter: offen für alle"` |
| TC-K-21 | F-06 AK2/AK3 | Filterleiste | „Heute“, „Morgen“, „Diese Woche“; Datum wählen | Zeitraum-Filter entsprechend bzw. `date` mit diesem Tag | `filter-controls.test.tsx › F-06 AK2: Zeitraum "Heute", "Morgen" und "Diese Woche" setzen den Filter` (+ AK3) |

## Integrationstests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-I-01 | F-02 AK2, F-01, F-22 | lokale Dienste, Gast, ≥ 6 Demotreffen | Gast tritt `demo-badminton-halle` bei; dann Registrierung „Lea Neu“ und Beitritt | Gast: Fehler „anmelden“, Belegung 1; danach Belegung 2, Teilnehmende `['Alex','Lea Neu']` | `local-auth-flow.int.test.ts › F-02 AK2: Gast stöbert, wird beim Mitmachen abgewiesen und kann nach der Registrierung beitreten` |
| TC-I-02 | F-22 AK2 | angemeldet, `demo-volleyball-hafen` voll (4/4) | beitreten | „Leider gerade ausgebucht.“, Belegung bleibt 4 | `local-auth-flow.int.test.ts › F-22 AK2: lehnt Beitritt bei vollem Treffen ab` |
| TC-I-03 | F-22 AK3 | angemeldet | zweimal `demo-laufen-volkspark` beitreten | Belegung 3 bleibt 3 | `local-auth-flow.int.test.ts › F-22 AK3: erneuter Beitritt ändert die Teilnehmerzahl nicht` |
| TC-I-04 | F-23 AK3 | Lea und Tom nehmen teil | Lea zieht zurück | Belegung 3, Tom bleibt Teilnehmer | `local-auth-flow.int.test.ts › F-23 AK3: Rückzug von lea lässt tom als Teilnehmer` |
| TC-I-05 | F-18 AK1 | eigenes Treffen mit Teilnehmenden | absagen, dann Beitritt versuchen | unter „Meine Treffen“ mit Status `cancelled`; Beitritt → „abgesagt“ | `local-auth-flow.int.test.ts › F-18 AK1: abgesagtes Treffen bleibt bei Teilnehmenden unter "Meine Treffen"` |
| TC-I-06 | F-22 AK1, F-23, F-18 | lokales Repository | erstellen → finden → beitreten → verlassen → absagen | jeder Schritt liefert den erwarteten Stand | `local-event-repository.int.test.ts › F-22 AK1: erstellen, finden, beitreten, verlassen und absagen greifen ineinander` |
| TC-I-07 | F-17 AK1, F-20, F-22 AK1/AK3, F-23 AK1, F-24 AK1, F-18 AK1–AK3 | **echte Supabase-DB**, `SUPABASE_INTEGRATION=1`; zwei Wegwerf-Konten | Organisator erstellt (Kapazität 2), Mitglied tritt zweimal bei, Gast liest, Liste der Namen, Meine Treffen, Rückzug, Absage durch Fremde per RPC **und** direktem `update`, Absage durch Organisator, Beitritt danach | Belegung 1 → 2 → 2; Gast sieht „voll“; Namen `['Test orga','Test mitglied']`, Gast `[]`; Rückzug → 1; Fremde: „Nur die organisierende Person darf das Treffen absagen.“, direktes Update wirkungslos (`published`); danach `cancelled`, Beitritt „Das Treffen ist abgesagt.“ | `supabase-event-repository.int.test.ts › F-22 AK1: Beitritt, Vollstand, Rückzug und Absage mit Rechteprüfung` |
| TC-I-08 | F-22 AK2 | echte DB, volles Treffen | dritter Beitritt | Ablehnung `EVENT_FULL` → „Leider gerade ausgebucht.“ | `supabase-event-repository.int.test.ts › F-22 AK2: lehnt Beitritt bei vollem Treffen ab (EVENT_FULL)` |

## Akzeptanztests (Auswahl)

Spalte „Vorbedingung“: „Entdecken“ = Startseite geöffnet, Erstbesuch-Hinweis geschlossen; „Lea/Tom“ = als Demo-Person angemeldet.

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-A-01 | F-00 AK8 | – | `/entdecken` öffnen | Titel enthält „SportMate“, Navigation „Hauptnavigation“, Trefferzahl sichtbar | `smoke.spec.ts › F-00 AK8: Entdecken lädt mit Titel und Hauptnavigation` |
| TC-A-02 | F-01 AK1 | `/anmelden`, Reiter Registrieren | Lea, `lea@example.org`, `sportmate1` | URL `/profil`, E-Mail sichtbar, Button „Abmelden“ | `f-01-anmeldung.spec.ts › F-01 AK1: Registrierung meldet an und zeigt "Abmelden"` |
| TC-A-03 | F-01 AK2 | Registrieren | Passwort `kurz12` | „Mindestens 8 Zeichen“, URL bleibt `/anmelden` | `f-01-anmeldung.spec.ts › F-01 AK2: zu kurzes Passwort legt kein Konto an` |
| TC-A-04 | F-01 AK3 | Konto `lea@example.org` vorhanden, abgemeldet | erneut registrieren | „Diese E-Mail wird bereits verwendet.“ | `f-01-anmeldung.spec.ts › F-01 AK3: bereits verwendete E-Mail legt kein zweites Konto an` |
| TC-A-05 | F-01 AK4 | Konto vorhanden, abgemeldet | Anmeldung mit `falsch123` | „E-Mail oder Passwort falsch.“ | `f-01-anmeldung.spec.ts › F-01 AK4: falsches Passwort lässt die Person abgemeldet` |
| TC-A-06 | F-01 AK5 | registriert | „Abmelden“, dann „Treffen erstellen“ | Link „Anmelden“ sichtbar; URL `/anmelden?weiter=%2Ferstellen` | `f-01-anmeldung.spec.ts › F-01 AK5: nach dem Abmelden führt "Treffen erstellen" wieder zur Anmeldung` |
| TC-A-07 | F-02 AK1 | Gast, Entdecken | Details „Basketball auf dem Exe“ | ≥ 3 Treffer; Details offen; URL ohne `anmelden` | `f-02-gast.spec.ts › F-02 AK1: Gäste sehen Treffen und Details ohne Anmeldeaufforderung` |
| TC-A-08 | F-02 AK2/AK3 | Gast, Details „Badminton zu zweit“ | „Jetzt teilnehmen“; Anmeldung als Lea; erneut „Jetzt teilnehmen“ | URL `/anmelden?weiter=%2Ftreffen%2Fdemo-badminton-halle`; danach `/treffen/demo-badminton-halle` mit „1 von 2 Plätzen frei“ (kein Auto-Beitritt); nach Klick Status „Du bist dabei“ (BUG-02 behoben), Hinweis „Du bist dabei“ in den Details | `f-02-gast.spec.ts › F-02 AK2/AK3: "Jetzt teilnehmen" führt zur Anmeldung und danach zurück, ohne automatisch beizutreten` |
| TC-A-09 | F-02 AK4 | Gast, Entdecken | „Treffen erstellen“ | URL `/anmelden`, Überschrift „Anmelden“ | `f-02-gast.spec.ts › F-02 AK4: Gäste landen bei "Treffen erstellen" in der Anmeldung` |
| TC-A-10 | F-31 AK1 | Gast | `/` öffnen | Überschrift mit Sportzeile, Scroll-Story mit drei Schritten, Einstiege „Treffen entdecken“ und „Treffen erstellen“, keine Tab-Leiste | `f-31-landing.spec.ts › F-31 AK1: "/" zeigt Überschrift mit Sportzeile, Scroll-Story mit drei Schritten und beide Einstiege, ohne Tab-Leiste` |
| TC-A-11 | F-32 AK1 | lokaler Modus | `/entdecken` und `/profil` | „Demo-Modus – Anfragen und Zahlungen bleiben in diesem Browser, Treffen und Hallen springen beim Neuladen zurück“ auf beiden | `f-02-gast.spec.ts › F-32 AK1: im lokalen Modus steht dauerhaft der Demo-Hinweis` |
| TC-A-12 | F-05 AK1 | Entdecken | – | Karten sichtbar; abgesagtes „Beachvolleyball am Ostseebad“ fehlt | `f-05-liste.spec.ts › F-05 AK1: zeigt nur kommende, nicht abgesagte Treffen` |
| TC-A-13 | F-05 AK2 | Entdecken | Karte „Fußball am Campus“ | „5 von 10 Plätzen frei“ | `f-05-liste.spec.ts › F-05 AK2: Karte zeigt "x von y Plätzen frei"` |
| TC-A-14 | F-05 AK3 | Entdecken | letzte Karte | „Volleyball an der Hafenspitze“ mit „Ausgebucht“ | `f-05-liste.spec.ts › F-05 AK3: ausgebuchte Treffen stehen am Ende und tragen "Ausgebucht"` |
| TC-A-15 | F-06 AK1 | Entdecken | Chips Volleyball + Laufen | kein Basketball; Kartenzahl = Trefferzahl > 1; jede Karte Volleyball oder Laufen; Marker = Trefferzahl | `f-06-filter.spec.ts › F-06 AK1: Volleyball und Laufen zeigen genau diese Sportarten (Liste = Karte)` |
| TC-A-16 | F-06 AK2 | Entdecken | Filter „Morgen“ | jede Karte trägt Tag „Morgen“ | `f-06-filter.spec.ts › F-06 AK2: "Morgen" zeigt nur Treffen von morgen` |
| TC-A-17 | F-06 AK4 | Entdecken | Tischtennis + „Heute“ | „Keine Treffen gefunden“, Link „Selbst ein Treffen erstellen“, 0 Marker | `f-06-filter.spec.ts › F-06 AK4: ohne Treffer erscheint der Leerzustand mit "Selbst ein Treffen erstellen"` |
| TC-A-18 | F-06 AK5 | Filter Tischtennis + Heute | „Filter zurücksetzen“ | Trefferzahl und Marker = Ausgangszahl | `f-06-filter.spec.ts › F-06 AK5: "Filter zurücksetzen" zeigt wieder alle Treffen` |
| TC-A-19 | F-07 AK1 | Entdecken | Niveau „Anfänger“ | Basketball und Strandlauf fehlen; „Fußball am Campus“, „Lockere Laufrunde im Volkspark“ sichtbar | `f-06-filter.spec.ts › F-07 AK1: "Anfänger" zeigt Anfänger- und Alle-Niveaus-Treffen` |
| TC-A-20 | F-07 AK2 | Entdecken | Alter „20–25“ | Tischtennis fehlt; Basketball und Laufrunde (ohne Altersgruppe) sichtbar | `f-06-filter.spec.ts › F-07 AK2: "20–25" zeigt passende Treffen und solche ohne Altersgruppe` |
| TC-A-21 | F-07 AK3 | Entdecken | Tischtennis + „Fortgeschritten“ | „Keine Treffen gefunden“ | `f-06-filter.spec.ts › F-07 AK3: kein passendes Treffen ergibt den Leerzustand` |
| TC-A-22 | F-09 AK1 | Entdecken | Suche `duburg` | Trefferzahl 1, „Tischtennis in der Duburg“ | `f-06-filter.spec.ts › F-09 AK1: "duburg" findet nur das Treffen in der Duburg` |
| TC-A-23 | F-09 AK2 | Entdecken | Suche `"   "` | Trefferzahl = Ausgangszahl | `f-06-filter.spec.ts › F-09 AK2: nur Leerzeichen zeigt alle Treffen` |
| TC-A-24 | F-08 AK1 | Entdecken | Chip Fußball | Kennungen auf der Karte (Marker und Gruppen) = Kennungen der Liste = Trefferzahl; nach Filter weniger, wieder gleich | `f-08-karte.spec.ts › F-08 AK1: Karte zeigt genau die Treffen der Liste (einzeln oder gruppiert), auch nach dem Filtern` |
| TC-A-25 | F-08 AK2 | Entdecken, mobil Sheet auf „peek“ | Klick Marker `demo-tischtennis-duburg` | URL `/treffen/demo-tischtennis-duburg`, Überschrift, Marker `aria-pressed="true"` | `f-08-karte.spec.ts › F-08 AK2: Klick auf einen Marker öffnet die Details und markiert ihn` |
| TC-A-26 | F-08 AK3 | Offline-Karte | Details über die Liste öffnen | „Karte offline“, „Karte nicht verfügbar“; Liste bedienbar | `f-08-karte.spec.ts › F-08 AK3: ohne Kartenkacheln bleibt die Liste bedienbar und die Karte ist als offline gekennzeichnet` |
| TC-A-27 | F-08 AK4 | Viewport 360×740 | Entdecken, Details, `/anmelden` | `scrollWidth − clientWidth ≤ 0` auf allen drei | `f-08-karte.spec.ts › F-08 AK4: bei 360 px Breite gibt es kein seitliches Scrollen` |
| TC-A-28 | F-12 AK1 | Entdecken | Details „Fußball am Campus – Anfänger willkommen“ | „Fußball“, Termin im Format `Wt, TT.MM., 17:00–19:00 Uhr · 2 Std.` (regulärer Ausdruck), „Campus, Sportplatz, 24937 Flensburg (Beispiel)“, „Niveau: Anfänger“, „Anfänger willkommen“, „5 von 10 Plätzen frei“ | `f-12-details.spec.ts › F-12 AK1: zeigt Sportart, Zeit, Treffpunkt, Niveau und freie Plätze` |
| TC-A-29 | F-12 AK2, F-58 AK3 | Entdecken | Details „Basketball auf dem Exe“ | „Empfohlen: 20–25 Jahre“, nicht „Alter: 20–25 Jahre“ | `f-12-details.spec.ts › F-12 AK2 / F-58 AK3: Altersangabe in den Details ist als Empfehlung in Langform mit Jahren beschriftet` |
| TC-A-30 | F-12 AK4 | Entdecken | Details „Volleyball an der Hafenspitze“ | Button „Ausgebucht“ deaktiviert; kein „0 von 4 Plätzen frei“ | `f-12-details.spec.ts › F-12 AK4: ausgebuchtes Treffen zeigt "Ausgebucht" statt "0 von 4 Plätzen frei"` |
| TC-A-31 | F-12 AK5 | – | Direktlink `/treffen/demo-volleyball-ostseebad` | „Abgesagt“, kein „Jetzt teilnehmen“ | `f-12-details.spec.ts › F-12 AK5: abgesagtes Treffen per Direktlink zeigt "Abgesagt" ohne Teilnahme-Button` |
| TC-A-32 | F-13 AK2/AK3 (Issue #41) | Entdecken | Details Fußball am Campus | „Mitbringen: Sportschuhe, Getränk“, Überschrift „Was erwartet dich?“, weder „Kostenlos“ noch „pro Person“ | `f-12-details.spec.ts › F-13 AK2 (geändert, Issue #41) / AK3: Details zeigen keine Kosten, aber was mitzubringen ist` |
| TC-A-33 | F-13 AK2 (Issue #41) | Entdecken | Details „Badminton zu zweit“ | kein €-Zeichen in den Details | `f-12-details.spec.ts › F-13 AK2 (geändert, Issue #41): das Treffen in der Halle zeigt keinen Preis` |
| TC-A-34 | F-13 AK3 | Entdecken | Details Volleyball an der Hafenspitze | „Mitbringen: nichts Besonderes“ | `f-12-details.spec.ts › F-13 AK3: ohne Angabe steht "Mitbringen: nichts Besonderes"` |
| TC-A-35 | F-14 AK1 | Entdecken | Details Basketball | „Organisiert von Tom“; kein „@“ in den Details | `f-12-details.spec.ts › F-14 AK1: Details nennen den Organisator ohne Kontaktdaten` |
| TC-A-36 | F-15 AK3 | – | `/treffen/gibt-es-nicht` | Überschrift „Treffen nicht gefunden“, Link „Zur Übersicht“ | `f-12-details.spec.ts › F-15 AK3: unbekannter Link zeigt "Treffen nicht gefunden" mit Weg zur Übersicht` |
| TC-A-37 | F-25 AK1 | Entdecken | Details Fußball am Campus | „(noch 1)“ | `f-12-details.spec.ts › F-25 AK1: Mindestzahl nicht erreicht zeigt "noch 1"` |
| TC-A-38 | F-17 AK1 | Lea, Assistent | Volleyball, „Volleyball am Abend“, Treffpunkt „Halle Sandberg, Eingang Nord“, 8 Plätze, Veröffentlichen | URL `/treffen/<id>`, Überschrift, „7 von 8 Plätzen frei“, „Organisiert von dir“ | `f-17-erstellen.spec.ts › F-17 AK1: veröffentlichtes Treffen erscheint mit "7 von 8 Plätzen frei", Lea ist dabei` |
| TC-A-39 | F-17 AK1 | Lea, Schritt 1 | Titel `V`, Weiter | „Bitte einen Titel mit 3–80 Zeichen“, Titel `aria-invalid="true"` | `f-17-erstellen.spec.ts › F-17 AK1: zu kurzer Titel wird in Schritt 1 am Feld gemeldet` |
| TC-A-40 | F-17 AK2 | Lea, Schritt 3 | Treffpunkt leer, Veröffentlichen | „Bitte den Treffpunkt …“, `aria-invalid="true"`, URL bleibt `/erstellen` | `f-17-erstellen.spec.ts › F-17 AK2: ohne Treffpunkt wird nichts gespeichert und das Feld ist markiert` |
| TC-A-41 | F-17 AK3 | Lea, Schritt 2 | Beginn 18:00, Ende 17:00 | „Das Ende muss nach dem Beginn liegen.“ | `f-17-erstellen.spec.ts › F-17 AK3: Ende vor Beginn wird in Schritt 2 gemeldet` |
| TC-A-42 | F-17 AK4 | Lea, Schritt 3 | Plätze 51 | „zwischen 2 und 50“, URL bleibt `/erstellen` | `f-17-erstellen.spec.ts › F-17 AK4: 51 Plätze werden abgelehnt` |
| TC-A-43 | F-17 AK5 | 360×740 | `/` | Link „Treffen erstellen“ im sichtbaren Bereich | `f-17-erstellen.spec.ts › F-17 AK5: "Treffen erstellen" ist auf 360 px ohne Scrollen sichtbar` |
| TC-A-44 | F-22 AK5 | Gast | Karte Basketball | Button „Jetzt teilnehmen“ sichtbar | `f-22-teilnahme.spec.ts › F-22 AK5: Karten mit freien Plätzen tragen "Jetzt teilnehmen"` |
| TC-A-45 | F-22 AK1, F-24 | Lea, Details Badminton zu zweit | „Jetzt teilnehmen“, dann Meine Treffen | Status „Du bist dabei“; „Ausgebucht“; Eintrag mit „Angemeldet“ | `f-22-teilnahme.spec.ts › F-22 AK1: Beitritt zeigt "Du bist dabei", danach ausgebucht und unter Meine Treffen` |
| TC-A-46 | F-22 AK1 | Lea, Entdecken | „Jetzt teilnehmen“ auf Karte Basketball | Status „Du bist dabei“, „Dabei“, „5 von 10 Plätzen frei“ | `f-22-teilnahme.spec.ts › F-22 AK1: Beitritt direkt aus der Liste` |
| TC-A-47 | F-22 AK2 | Lea | Karte und Details Volleyball an der Hafenspitze | Button „Ausgebucht“ deaktiviert, kein „Jetzt teilnehmen“ | `f-22-teilnahme.spec.ts › F-22 AK2: ausgebuchtes Treffen bietet keinen Beitritt` |
| TC-A-48 | F-23 AK1 | Tom, Details „Strandlauf Solitüde“ (10 von 12 frei) | „Teilnahme zurückziehen“, Dialog „Zurückziehen“ | Status „Du bist nicht mehr dabei“, „11 von 12 Plätzen frei“, nicht mehr unter Meine Treffen | `f-22-teilnahme.spec.ts › F-23 AK1: Teilnahme zurückziehen gibt den Platz frei und entfernt das Treffen aus Meine Treffen` |
| TC-A-49 | F-24 AK1/AK2 | Lea | Meine Treffen › „Ich organisiere“ | Strandlauf mit „Ich organisiere“, Beachvolleyball mit „Abgesagt“ | `f-22-teilnahme.spec.ts › F-24 AK1/AK2 (Text nach F-54): zeigt organisierte Treffen mit "Ich organisiere" und abgesagte mit "Abgesagt"` |
| TC-A-50 | F-24 AK3 | Lea ohne Teilnahmen | Meine Treffen | „Noch keine Treffen“, Link „Zur Übersicht“ | `f-22-teilnahme.spec.ts › F-24 AK3: ohne Teilnahmen erscheint "Noch keine Treffen" mit Link zur Übersicht` |
| TC-A-51 | F-18 AK1 | Lea, Details Strandlauf Solitüde | „Treffen absagen“, Dialog bestätigen, „Alle Treffen“ | Status „Treffen abgesagt“, „Abgesagt“; nicht mehr in Liste, kein Marker `demo-laufen-solitude` | `f-22-teilnahme.spec.ts › F-18 AK1: Organisatorin sagt ab; Treffen ist abgesagt und verschwindet aus Liste und Karte` |
| TC-A-52 | F-12 AK3 (FB-45) | Entdecken | Details „Lockere Laufrunde im Volkspark“ | „Alter: offen für alle“ (exakt) | `f-12-details.spec.ts › F-12 AK3 (FB-45): Treffen ohne Altersgrenze zeigt "Alter: offen für alle"` |
| TC-A-53 | F-01 AK6 | Lea angemeldet | `/anmelden` erneut öffnen, „Zum Profil“ | „Du bist bereits angemeldet als Lea.“, kein E-Mail-Feld; Link führt zu `/profil` | `f-01-anmeldung.spec.ts › F-01 AK6: wer angemeldet ist und /anmelden öffnet, sieht einen Hinweis mit Link zum Profil statt des Formulars` |
| TC-A-54 | F-05 AK2 | Viewport 320×640 | Entdecken | mindestens eine Meta-Zeile bricht um; Trennpunkt am Zeilenanfang liegt im abgeschnittenen Rand (unsichtbar); kein Element bricht in sich um (< 24 px hoch) | `f-05-liste.spec.ts › F-05 AK2: Meta-Angaben brechen ohne Trennpunkt am Zeilenanfang um (320 px)` |
| TC-A-55 | F-05 AK2, F-58 AK3 | nur Mobile Chrome (Desktop: gewollt übersprungen) | Karte „Basketball auf dem Exe“ | Niveau und „Empfohlen: 20–25 Jahre“ auf gleicher Höhe | `f-05-liste.spec.ts › F-05 AK2 / F-58 AK3 (geändert, Issue #52): Niveau und Altersempfehlung mit „Jahre“ passen auf Mobilgeräten in eine Zeile` |
| TC-A-56 | F-05 AK5 (BUG-07) | Lea angemeldet, `/entdecken` | Tab-Leiste: Meine Treffen → Treffen erstellen → Profil → Entdecken (echte Klicks) | jeweils passende URL; „Entdecken“ mit `aria-current="page"`; kein Next.js-Dev-Tools-Knopf | `smoke.spec.ts › F-05 AK5: Tab-Leiste führt per Klick zu allen vier Zielen und zurück zu Entdecken` |
| TC-A-57 | F-08 AK5 | Entdecken, Karte sichtbar | – | Karte = Liste; keine zwei Marker-/Gruppen-Pillen überlappen (Bounding Boxes paarweise) | `f-08-karte.spec.ts › F-08 AK5: Marker und Gruppen überlappen sich nicht` |
| TC-A-58 | F-08 AK6 | Entdecken, Karte sichtbar | Klick auf erste Gruppe, dann „Alle Treffen auf der Karte zeigen“ | Gruppe trägt ihre Anzahl; danach jedes Mitglied als einzelner Marker sichtbar; zurück: Karte = Liste | `f-08-karte.spec.ts › F-08 AK6: Klick auf eine Gruppe mit Anzahl fächert ihre Treffen einzeln auf` |
| TC-A-59 | F-24 AK4 | Lea angemeldet | Profil; dann Beitritt Basketball; Profil; „Deine Treffen ansehen“ | Zähler „dabei“ 0 → 1, „organisiert“ 2; Link führt zu `/meine-treffen` mit 1 Eintrag | `f-22-teilnahme.spec.ts › F-24 AK4: Profil zählt Treffen "dabei" und "organisiert" wie Meine Treffen und verlinkt dorthin` |

## Neuere Stories (Auswahl)

Je Story ein bis zwei Fälle auf der Ebene, die das Kriterium am besten zeigt. Stripe ist in allen Tests ersetzt, es fließt kein Geld.

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-A-60 | F-03 AK13 | Lea angemeldet | Sportart „Padel“, Niveau „Profi“ speichern | eigenes und öffentliches Profil zeigen „Padel“ mit „Profi“ | `f-03-profil.spec.ts › F-03 AK13: Lea trägt „Padel“ mit Niveau ein, der Profilkopf und das öffentliche Profil zeigen es` |
| TC-U-38 | F-03 AK6 | gültiges Profil | Kurztext mit 201 bzw. 200 Zeichen | „Höchstens 200 Zeichen“ bzw. kein Fehler | `profile-model.test.ts › F-03 AK6: Über mich mit 201 Zeichen ergibt „Höchstens 200 Zeichen“, 200 sind erlaubt` |
| TC-A-61 | F-33 AK1 | Lea, Halle Demo, Häkchen gesetzt | 18:00–20:00 Uhr, „Anfrage senden“ | `/meine-anfragen`, „Angefragt – noch keine verbindliche Buchung“ | `f-33-hallenanfrage.spec.ts › F-33 AK1: gesendete Anfrage steht unter "Meine Anfragen" mit "Angefragt – noch keine verbindliche Buchung"` |
| TC-U-39 | F-33 AK5 | Halle nur montags 17–22 Uhr | Anfrage am Donnerstag bzw. Montag | Fehler am Feld `startsAt` bzw. kein Fehler | `booking-validation.test.ts › F-33 AK5: Zeitfenster gelten je Wochentag (Halle nur montags 17–22, Anfrage am Donnerstag)` |
| TC-U-40 | F-34 AK1 | Halle mit 25 € je Stunde | 18:00–20:00 Uhr | 5000 Cent, „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“ | `booking-price.test.ts › F-34 AK1: 25 € pro Stunde für 18:00–20:00 ergibt „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“` |
| TC-A-62 | F-35 AK4, AK2 | Lea bestätigt 18–20 Uhr, Kim angefragt 19–21 Uhr | Nora wählt „Bestätigen“, dann „Ablehnen“ | „In dieser Zeit ist die Halle bereits bestätigt vergeben.“, danach „Abgelehnt“ | `f-35-betreiber-entscheidet.spec.ts › F-35 AK4: Kims überlappende Anfrage meldet den Konflikt und bleibt angefragt; AK2: Ablehnen` |
| TC-A-63 | F-35 AK6, F-40 AK2 | Lea hat eine offene Anfrage | Lea storniert, Nora öffnet den Betreiberbereich | „Storniert“, weder „Bestätigen“ noch „Ablehnen“, „Keine offenen Anfragen.“ | `f-35-betreiber-entscheidet.spec.ts › F-35 AK6, F-40 AK2: Lea storniert ihre offene Anfrage, Nora sieht sie als "Storniert" ohne Schaltflächen` |
| TC-A-64 | F-37 AK2a | Bereich „Hallen“ | Zeile der Sporthalle Nord ansehen | zugeklappt, „Nordstraße 5“, „18 € / Std.“, keine Sportarten | `f-37-hallen-aufklappen.spec.ts › F-37 AK2a: geschlossene Zeile zeigt nur Name, Straße und Preis "18 € / Std." ohne Sportarten` |
| TC-K-22 | F-39 AK7 | Halle ohne Ausstattung und Regeln | Hallenseite rendern | zweimal „Keine Angabe“ | `venue-detail-view.test.tsx › F-39 AK7: ohne Ausstattung und ohne Regeln steht in beiden Listen „Keine Angabe“` |
| TC-A-65 | F-40 AK3 | Lea hat eine bestätigte Buchung | „Stornieren“ und Dialog bestätigen | Dialog nennt die Stornobedingungen, danach „Storniert“ | `f-35-betreiber-entscheidet.spec.ts › F-40 AK3: Lea storniert ihre bestätigte Buchung unter "Meine Anfragen"` |
| TC-U-41 | F-42 AK2 | Gast bzw. Sam ohne Betreiberrolle | `saveVenue` | „Bitte zuerst anmelden.“ bzw. „Kein Zugriff: …“, nichts gespeichert | `local-venue-repository.test.ts › F-42 AK2: ohne Rolle wird nichts gespeichert, Gäste müssen sich anmelden` |
| TC-A-66 | F-43 AK7 | Sam mit Demo-Betreiberrolle | Halle mit 24 Personen, 30 € je Stunde, Mo 17–22 Uhr speichern | steht unter „Deine Hallen“ und in Entdecken | `f-43-halle-pflegen.spec.ts › F-43 AK7: angelegte Halle steht unter "Deine Hallen" und in Entdecken unter "Hallen"` |
| TC-K-23 | F-44 AK4 | Impressum ohne Anschrift und E-Mail | Seite rendern | keine leere Zeile, kein Platzhalter, kein `mailto:`-Link | `legal-pages.test.tsx › F-44 AK4: Anschrift und E-Mail sind bewusst leer und erscheinen weder als Zeile noch als Platzhalter` |
| TC-K-24 | F-45 AK3 | Anmeldeseite | Reiter „Registrieren“ | Link „Datenschutzerklärung“ vor dem Knopf, beim Anmelden nicht | `auth-form.test.tsx › F-45 AK3: beim Registrieren steht der Link zur Datenschutzerklärung vor dem Knopf, beim Anmelden nicht` |
| TC-A-67 | F-49 AK5 | Lea bestätigt, Tom und Kim angefragt | Lea öffnet den Kalender | 18:00–19:00 „belegt“, kein „Tom“, kein „Angefragt“ | `f-49-belegung.spec.ts › F-49 AK5: Lea sieht "belegt", aber keine Namen anderer Gruppen` |
| TC-I-9 | F-50 AK3 | Leas bestätigte Buchung | Treffen endet 30 Minuten zu spät bzw. Tom nutzt Leas Buchung | „Das Treffen muss im Zeitraum der Hallenbuchung liegen.“ bzw. „Nur eigene Hallenbuchungen können verknüpft werden.“ | `event-booking-link.int.test.ts › F-50 AK3: Treffen außerhalb der Buchungszeit oder mit fremder Buchung wird abgelehnt (Feld Beginn)` |
| TC-A-68 | F-51 AK3 | Lea, Schritt 1, „Andere Sportart“ | „P“, dann „Weiter“ | „Bitte eine Sportart mit 2–30 Zeichen angeben.“, `aria-invalid`, Schritt 1 bleibt | `f-51-eigene-sportart.spec.ts › F-51 AK3: „P“ wird am Feld gemeldet, Schritt 2 öffnet sich nicht` |
| TC-U-42 | F-51 AK4 | – | „VOLLEYBALL“, „  volleyball  “ | feste Sportart „Volleyball“ | `sport-name.test.ts › F-51 AK4: ordnet "VOLLEYBALL" der festen Sportart "Volleyball" zu` |
| TC-A-69 | F-52 AK1 | Lea, Schritt 2, Demo-Ortsliste | PLZ „24103“, Ort „Kiel“ | Punkt bei 54,32 N / 10,13 O, keine Netzanfrage | `f-52-ortssuche.spec.ts › F-52 AK1: "24103" und "Kiel" lassen die Karte nach Kiel springen, der Punkt des Entwurfs ist dieser Punkt` |
| TC-K-25 | F-52 AK4 | leere Ortssuche | „Suchen“ | „Bitte PLZ (5 Ziffern) oder Ort angeben.“, keine Anfrage | `place-search-fields.test.tsx › F-52 AK4: sind PLZ und Ort leer, erscheint die Meldung und es geht keine Anfrage hinaus` |
| TC-A-70 | F-53 AK5 | Lea hat morgen ein eigenes Treffen 16–18 Uhr | Fußball 17–19 Uhr öffnen | „Zur selben Zeit bist du schon bei „Abendrunde Sandberg“ dabei.“, kein „Jetzt teilnehmen“ | `f-53-ueberschneidung.spec.ts › F-53 AK5: wer morgen 16:00–18:00 eigenes Treffen hat, sieht beim Fußball 17:00–19:00 die Meldung statt "Jetzt teilnehmen"` |
| TC-U-43 | F-53 AK4 | Lea ist bei Tom 17–19 Uhr dabei | eigenes Treffen 18–20 Uhr erstellen | abgelehnt, nichts gespeichert | `local-event-repository.test.ts › F-53 AK4: createEvent prüft auch gegen ein Treffen, dem Lea nur beigetreten ist` |
| TC-K-26 | F-54 AK9 | eigenes Treffen | Karte rendern, „Absagen“ | „Ich organisiere“, kein „Organisiert von“, Absage wird einmal ausgelöst | `my-event-card.test.tsx › F-54 AK9: eigenes Treffen zeigt "Ich organisiere" und "Absagen", aber keine Angabe "Organisiert von"` |
| TC-U-44 | F-55 AK1 | 2 offene, 1 bestätigte, 1 abgelehnte, 1 stornierte Anfrage, 2 Hallen | `summarizeOperatorOverview` | 2 offene Anfragen, 1 Buchung diese Woche, 2 Hallen | `operator-overview.test.ts › F-55 AK1: zählt offene Anfragen, bestätigte Buchungen dieser Woche und Hallen` |
| TC-A-71 | F-56 AK6 | Tom, vergangener „Feierabendkick“ | „Nochmal organisieren“ | Assistent mit Titel, 18:00 und 20:00 Uhr vorausgefüllt | `f-56-nochmal-organisieren.spec.ts › F-56 AK6: Tom sieht den Feierabendkick unter "Vergangen" und organisiert ihn mit vorausgefüllten Angaben neu` |
| TC-A-72 | F-57 AK7 | Lea, Schritt 3, 375 × 812 | ohne Treffpunkt „Veröffentlichen“ | Feld „Treffpunkt“ sichtbar, fokussiert, `aria-invalid` | `f-57-erstellen-fehler.spec.ts › F-57 AK7: ohne Treffpunkt „Veröffentlichen“ auf 375 × 812 – Feld „Treffpunkt“ ist sichtbar und fokussiert` |
| TC-U-45 | F-57 AK1 | Beginn 18:00, Ende 20:00 | neuer Beginn 19:30 | Ende 21:30 | `end-time.test.ts › F-57 AK1: Beginn 18:00, Ende 20:00, neuer Beginn 19:30 ergibt Ende 21:30` |
| TC-K-27 | F-58 AK4 | Schritt 3 | Gruppe „Altersgruppe (Empfehlung)“ | Hinweis „Nur eine Empfehlung – teilnehmen können alle.“ ist verknüpft | `step-fields.test.tsx › F-58 AK4 (Q1): der Hinweis „Nur eine Empfehlung – teilnehmen können alle.“ ist per aria-describedby verknüpft` |
| TC-U-46 | F-60 AK1 | – | „Straße 1, 24937 Flensburg“ | „Flensburg“ | `event-city.test.ts › F-60 AK1: liest die Stadt hinter der Postleitzahl, ohne Straße und PLZ` |
| TC-A-73 | F-61 AK1 | Betreiberin in der Bildpflege | `bewegt.gif` wählen | „bewegt.gif: Nur Bilder im Format JPEG, PNG oder WebP.“, „0 von 8 Bildern“ | `f-61-hallenbilder.spec.ts › F-61 AK1: eine GIF-Datei wird mit Meldung abgelehnt` |
| TC-K-28 | F-62 AK3 | Halle ohne Bilder | Kartenfenster rendern | Hallenname und „Noch keine Bilder“ | `venue-map-popup.test.tsx › F-62 AK3: ohne Bilder stehen Hallenname und „Noch keine Bilder“ im Fenster` |
| TC-U-47 | F-63 AK8 | Kim in Treffen mit Alex, Sam und Nora | drei Personen melden Kim | Kim kann weder beitreten noch erstellen, „Dein Konto ist wegen mehrerer Meldungen gesperrt.“ | `local-moderation-repository.test.ts › F-63 AK8: nach 3 Meldungen verschiedener Personen ist Kim gesperrt und kann nicht beitreten oder erstellen` |
| TC-A-74 | F-64 AK27 | Stripe-Antwort ersetzt, bezahlt hat Tom | Lea öffnet die Rückkehrseite | „Diese Zahlung gehört zu einem anderen Konto.“, Zahlknopf bleibt | `f-64-halle-bezahlen.spec.ts › F-64 AK27: fremde Session (payerId tom) wird abgelehnt, der Knopf bleibt` |
| TC-I-10 | F-64 AK13 | Bezahlen eingeschaltet | Checkout mit 49 Cent | Status 400, Stripe wird nicht aufgerufen | `stripe-routes.int.test.ts › F-64 AK13: amountCents 49 ergibt 400 und keinen Gateway-Aufruf` |
| TC-A-75 | F-65 AK12 | Buchung über 50 € | Anzahlung 20 % speichern und bezahlen | Checkout über 1000 Cent, „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“ | `f-65-anzahlung.spec.ts › F-65 AK12: Lea speichert Anzahlung 20 % und bezahlt, der Checkout-Aufruf enthält 1000 Cent` |
| TC-U-48 | F-66 AK5 | Buchung über 120 € | Anteile 50, 40 und 20 € | „Es fehlen 10 €.“ | `cost-split.test.ts › F-66 AK5: Summe 11 000 bei 12 000 meldet „Es fehlen 10 €.“` |
| TC-A-76 | F-67 AK14 | Tom hat 25 € bezahlt | dieselbe Rückkehradresse erneut öffnen | Lea sieht weiter „1 von 2 bezahlt“ | `f-67-anteil-bezahlen.spec.ts › F-67 AK14: dieselbe session_id erneut geöffnet zählt nicht doppelt („1 von 2 bezahlt“ bleibt)` |
| TC-A-77 | F-70 AK10 | Tom hat 25 € von 50 € bezahlt | Hallenbetreiber öffnet den Betreiberbereich | „Zahlung: teilweise“, Toms Anzeigename, keine E-Mail oder Kennung | `f-70-zahlungsstand-betreiber.spec.ts › F-70 AK10: nach Toms Zahlung steht bei Leas Buchung „Zahlung: teilweise“, mit Anzeigename, ohne E-Mail und Konto-Kennung` |
| TC-A-78 | F-71 AK14 | Toms Anfrage, Richtpreis 60 € | Bestätigen mit Endpreis 45 | beide Seiten zeigen „Endpreis 45 €“ | `f-71-endpreis.spec.ts › F-71 AK14: der Hallenbetreiber bestätigt Toms Anfrage mit Endpreis 45, Tom sieht „Endpreis 45 €“` |
| TC-I-11 | F-72 AK4 | Tom fragt beim Hallenbetreiber an | als Hallenbetreiber Hallen und Anfragen lesen | genau die eigene Halle und Toms Anfrage | `local-hallenbetreiber.int.test.ts › F-72 AK4: hallenbetreiber ist Betreiber, sieht genau seine Halle und Toms Anfrage` |
| TC-A-79 | F-73 AK8 | Buchung über 50 €, Lea wählt Tom als Freund | beide zahlen 25 € | beide sehen „Komplett bezahlt“ | `f-73-verbindlich-buchen.spec.ts › F-73 AK8: Lea und Tom zahlen je 25 €, beide sehen „Komplett bezahlt“` |
| TC-K-29 | F-74 AK2 | bestätigte Buchung | „Meine Anfragen“ rendern | „Bestätigt“, „Jetzt bezahlen“, Optionen zugeklappt | `jetzt-bezahlen.test.tsx › F-74 AK2: zeigt „Bestätigt“ und „Jetzt bezahlen“, die Optionen sind zugeklappt` |
| TC-I-12 | F-75 AK3 | Tom hat bereits angefragt | dieselbe Anfrage erneut, danach nach Ablehnung | „Diese Anfrage hast du schon gestellt.“, danach erlaubt | `local-duplicate-request.int.test.ts › F-75 AK3: dieselbe Anfrage zweimal wird abgelehnt, nach Ablehnen durch die Betreiberin ist sie wieder erlaubt` |
| TC-I-13 | F-77 AK2 | je eine offene, bestätigte und abgelehnte Anfrage | Betreiber löscht die Halle | die ersten beiden storniert mit Grund, die abgelehnte bleibt | `local-venue-delete.int.test.ts › F-77 AK2: offene Anfragen werden storniert mit Grund, die abgelehnte bleibt, Tom sieht Hallenname und Grund` |
| TC-U-49 | F-78 AK2 | – | `2026-12-12T17:32:00.000Z` | „12.12.2026, 18:32“ | `payment-rows.test.ts › F-78 AK2: Winterzeit ergibt „12.12.2026, 18:32“` |
| TC-A-80 | F-79 AK10 | Zahlung begonnen, Stripe ersetzt | Seite neu laden, dann Rückkehr | zuerst „Zahlung läuft noch.“, dann „Bezahlt: 50 €“, kein zweiter Zahlknopf | `f-79-zahlung-neuladen.spec.ts › F-79 AK10: Neuladen zwischen Weiterleitung und Rückkehr, danach „Bezahlt“ und kein zweiter Zahlknopf` |
| TC-I-14 | F-80 AK3 | leere Demo-Anfragen | Tom fragt bei Nora an | nur Tom und Nora sehen die Anfrage, Lea nicht | `local-demo-requests.int.test.ts › F-80 AK3: eine echte Anfrage von Tom erscheint danach bei Nora und bei Tom, nicht bei Lea` |
| TC-I-15 | F-81 AK1 | bestätigte Anfrage mit Endpreis 70 € | Dienste mit demselben Speicher neu aufbauen | Tom und Nora sehen dieselbe Buchung | `local-booking-persistence.int.test.ts › F-81 AK1: Tom und die Betreiberin sehen dieselbe bestätigte Anfrage mit Endpreis` |
| TC-K-30 | F-82 AK2 | Zielbetrag 120 € | 60 € bezahlt | Schilder mit Ton `warn` | `operator-payment-tone.test.tsx › F-82 AK2: gezahlt 6000 Cent von 120 € ergibt Ton warn` |
| TC-U-50 | F-83 AK4 | Buchung mit gekoppeltem Treffen | Einträge zusammenstellen | kein doppelter Eintrag | `booking-entries.test.ts › F-83 AK4: gekoppeltes Treffen in der Liste ergibt keinen Eintrag` |

## Manuelle und explorative Testfälle

Durchgeführt vom Orchestrator am 23.11.2026 im **Supabase-Modus** (Dev-Server mit echter DB, Browser mobil 375×812) bzw. per Skript
gegen die DB. Ergebnisse im Testbericht.

| ID | Story/AK | Vorbedingung | Schritte / Eingabe | Erwartetes Ergebnis | Ergebnis 23.11.2026 |
| --- | --- | --- | --- | --- | --- |
| TC-M-01 | F-05, F-08, F-32 AK4 | Supabase-Variablen gesetzt, Seed eingespielt | Startseite öffnen | Treffen aus Supabase in Liste, Vektorkarte lädt, kein Demo-Hinweis | bestanden (11 Treffen, Vektorkarte). Befund: Treffen „Integrationstest Treffen“ aus TC-I-07/08 sichtbar → BUG-03 |
| TC-M-02 | F-01 AK1 | Supabase-Modus, Gast | Testkonto registrieren | Weiterleitung `/profil`, Toast „Angemeldet als …“ | bestanden |
| TC-M-03 | F-22 AK1 | angemeldet | „Spontanes Kicken an der Hafenspitze“ → „Jetzt teilnehmen“; DB prüfen | Teilnahme in der App sichtbar; in der DB Teilnahme vorhanden, `participant_count` erhöht | bestanden (DB: `participant_count` 1). Befund: Toast „Du bist angemeldet“ mehrdeutig → BUG-02 |
| TC-M-04 | F-17 AK1 | Skript, angemeldetes Konto A | RPC `create_event` | neues Treffen, `participant_count` 1 | bestanden |
| TC-M-05 | F-22 AK1 | Treffen aus TC-M-04, Konto B | RPC `join_event` | `participant_count` 2 | bestanden |
| TC-M-06 | F-22 AK2 | Treffen nach TC-M-05 voll (laut Skriptablauf Kapazität 2) | dritter Beitritt (Konto C) | Fehler `EVENT_FULL`, Zähler bleibt 2 | bestanden |
| TC-M-07 | F-23 AK1 | Konto B nimmt teil | RPC `leave_event` | `participant_count` 1 | bestanden |
| TC-M-08 | F-18 AK3 | Konto B ist nicht Organisator | RPC `cancel_event` | Fehler `NOT_ORGANIZER`, Treffen bleibt veröffentlicht | bestanden |
| TC-M-09 | F-18 AK1 | Konto A ist Organisator | RPC `cancel_event` | Status `cancelled` | bestanden |
| TC-M-10 | Sicherheit (S2) | anonymer Client | direktes `insert` in `events` | „permission denied“ | bestanden |
