# SportMate – Testen und Qualitätssicherung

## 1. Teststrategie: Ebenen, Werkzeuge, Regeln

Quelle: `docs/teststrategie.md` (Stand 26.12.2026).

| Ebene | ID im Katalog | Was wird geprüft | Wo | Werkzeug / Umgebung | Läuft wann |
| --- | --- | --- | --- | --- | --- |
| Unit | TC-U-xx | eine Funktion der Kernlogik ohne Oberfläche, Netz und Uhr: Validierung, Suche/Filter, Teilnahmeregeln, Anzeigetexte, Fehlerübersetzung, Zeilen-Abbildung, lokaler Datenzugriff | `src/lib/**/*.test.ts` neben der Datei | Vitest, Umgebung `node` | `make test`, `make check`, CI |
| Komponente | TC-K-xx | eine React-Komponente oder reine UI-Hilfsfunktion: Beschriftung, Zustände, Ereignisse, Feldfehler mit `aria-invalid` | `src/components/**/*.test.ts(x)` | Vitest + Testing Library, Kopfkommentar `@vitest-environment jsdom` | `make test`, `make check`, CI |
| Integration | TC-I-xx | Zusammenspiel mehrerer Bausteine: Anmeldung + Repository + Sitzung im lokalen Modus; Supabase-Repository gegen die **echte Datenbank** (RLS, RPC, Trigger, Überbuchungsschutz) | `tests/integration/` und `*.int.test.ts(x)` neben der Datei | Vitest; Supabase-Tests nur mit `SUPABASE_INTEGRATION=1` und gesetzten `NEXT_PUBLIC_SUPABASE_*`, sonst `skipIf` (übersprungen, nicht rot) | lokal: `make test`; Supabase: von Hand vor Änderungen an Schema, RPC oder Datenzugriff |
| Akzeptanz (E2E) | TC-A-xx | ein Akzeptanzkriterium als Nutzerweg durch die laufende App | `e2e/*.spec.ts`, gemeinsame Schritte in `e2e/support.ts` | Playwright 1.65, Projekte „Mobile Chrome“ (Pixel 7) und „Desktop Chrome“; Dev-Server Port 3010 im **lokalen Modus** (Supabase-Variablen leer) mit **Offline-Karte** (`NEXT_PUBLIC_MAP_MODE=offline`), `locale de-DE`, `timezoneId Europe/Berlin` | `make e2e`, lokal vor jedem Merge, nicht in der CI (Begründung unter „Grenzen“) |
| Manuell / explorativ | TC-M-xx | was automatisch nicht sinnvoll oder noch nicht prüfbar ist: Supabase-Modus im Browser, Smoke-Test der RPCs, Darstellung | Katalog `docs/testing/testfaelle.md`, Ergebnis im Testbericht | Browser (mobil 375×812), Skript gegen die DB | vor Präsentationen, nach Schemaänderungen |
| Nutzertest | – | echte Personen lösen Aufgaben | `docs/feedback/roh/`, Register `docs/feedback.md` | Aufgabenliste, eigener Fragebogen | Runde 1 am 08.12.2026 mit 1 Person |

Warum diese Verteilung: Die Fachregeln liegen rein in `src/lib/events` (ADR-0003) und sind deshalb billig und
vollständig auf Unit-Ebene prüfbar; dort misst SE-Eval auch die Mutation. Die Oberfläche wird über wenige
Komponententests und vor allem über Akzeptanztests je Akzeptanzkriterium geprüft. Was nur die Datenbank leisten
kann (RLS, Zeilensperre, Constraints), prüfen ausschließlich die Supabase-Integrationstests – ein gemockter Client
hätte BUG-01 nicht gefunden.

Von unten nach oben werden die Tests
weniger, langsamer und näher an der echten Nutzung. Die Zahlen sind die automatisch gezählten Testfälle aus Abschnitt 2
(Stand 26.12.2026); die Spitze (Nutzertest mit echten Personen)
hat erst eine Runde mit einer Person (Abschnitt 8). Die zweite Zeile jeder Ebene sagt, wo sie läuft.

```mermaid
flowchart TB
  NT["Nutzertest mit echten Personen<br/>Runde 1: 1 Person, Ziel 5"]
  MAN["Manuell / explorativ: 10 am 23.11.2026, 12 lokal in der Datenbank, 1 offen<br/>von Hand"]
  E2E["Akzeptanz / E2E (Playwright): 184 Tests × 2 Browserprojekte<br/>make e2e, lokal vor dem Merge (nicht in der CI)"]
  INT["Integration (Vitest): 92 Fälle, davon 2 gegen die echte Supabase-DB<br/>make test und CI; Supabase-Teil nur von Hand"]
  KOMP["Komponente (Vitest + Testing Library): 361 Fälle<br/>make test, make coverage, CI"]
  UNIT["Unit (Vitest, Kernlogik src/lib): 1215 Fälle<br/>make test, make coverage, CI"]
  NT --- MAN --- E2E --- INT --- KOMP --- UNIT
  classDef few fill:#fde7df,stroke:#c2431f
  classDef mid fill:#f5f4f0,stroke:#555b63
  classDef many fill:#e6efe6,stroke:#4d7a4d
  class NT,MAN few
  class E2E,INT mid
  class KOMP,UNIT many
```

Abbildung: Testpyramide von SportMate (Stand 26.12.2026)


Mermaid kennt keine Pyramidenform; die Ebenen sind deshalb als Stapel dargestellt, die Farbe zeigt die Menge
(grün = viele, schnelle Tests; rot = wenige, aufwendige). Die Verteilung entspricht der klassischen Testpyramide
(viele Unit-Tests, wenige Oberflächentests); eine Literaturquelle dazu ist im Repository nicht hinterlegt (offen).

### Testdaten

| Quelle | Inhalt | Genutzt von |
| --- | --- | --- |
| `src/lib/events/demo-events.ts`, `demo-people.ts` | Demotreffen **relativ zu „jetzt“** (heute/morgen, Berliner Zeit), darunter ein ausgebuchtes (`Volleyball an der Hafenspitze`), ein abgesagtes (`Beachvolleyball am Ostseebad`), eines ohne Altersgruppe; Demopersonen Lea, Tom usw. ohne E-Mail | lokaler Modus, alle Akzeptanztests, Unit-Tests |
| `tests/fixtures/sample-events.ts` | gültige `EventInput` (`validInput`) und Beispieltreffen | Unit- und Integrationstests |
| `src/components/test-support/sample-viewer-event.ts` | Treffen aus Sicht einer Person (Teilnahme/Organisation) | Komponententests |
| feste Zeitpunkte im Test | z. B. `jetzt = 2026-10-26 08:00` inkl. Zeitumstellung 25.10./29.03. | `event-search`, `demo-events`, `event-presentation` |
| Wegwerf-Konten `*@sportmate-test.de` | zwei Konten je Lauf, zufälliges Passwort zur Laufzeit | Supabase-Integrationstests (jedes angelegte Treffen wird nach jedem Test abgesagt, BUG-03 behoben; Konten bleiben) |

Regeln: Keine echten personenbezogenen Daten, keine Passwörter im Code. Akzeptanztests starten jede Seite frisch
(Treffen liegen im lokalen Modus nur im Arbeitsspeicher, F-32 AK3) und hängen nicht voneinander ab.

### Regeln für Testfälle

- **Name:** Jeder Test nennt das Akzeptanzkriterium: `F-XX AKn: <was geprüft wird>`, z. B.
  `F-22 AK2: lehnt Beitritt bei vollem Treffen ab`. Mehrere Kriterien: `F-12 AK1/AK3`. Feedback-Bezug in Klammern: `F-12 AK3 (FB-45)`.
- **Orakel sichtbar im Test:** Eingabe und erwartetes Ergebnis stehen im Testrumpf (z. B. `5 von 10 Plätzen frei`,
  Fehlermeldung wörtlich, `aria-invalid="true"`, URL `/anmelden?weiter=%2Ferstellen`). Hilfsfunktionen in `e2e/support.ts`
  bedienen nur, sie prüfen kein Ergebnis.
- **Gutfall + Fehlerfälle + Randwerte:** je Kriterium mindestens ein Gutfall; Randwerte (Minimum, Maximum, eins darüber/darunter,
  leer, nur Leerzeichen) als eigene, meist tabellarische Fälle (`it.each`), z. B. Kapazität 1/2/50/51.
- **Wiederholbar:** keine Abhängigkeit von Reihenfolge, echter Uhrzeit, Zufall oder Netz. Zeit wird übergeben (`now`),
  E2E läuft mit fester Zeitzone und Offline-Karte. Ausnahme mit Absicht: Supabase-Integration (echtes Netz, eigene Freigabe).
- **Fehler zuerst als Test:** Ein gefundener Fehler bekommt zuerst einen Test, der ihn zeigt (rot), dann die Behebung.
- Kein `skip`/`todo`/`only`. Ausnahmen: `describe.skipIf(!enabled)` der Supabase-Tests und zwei E2E-Tests, die nur für ein Gerät gelten.

### Eintritts- und Austrittskriterien

| | Kriterium |
| --- | --- |
| Eintritt Testentwurf (tester) | Spec freigegeben, AK eindeutig mit Ebene; Testdaten vorhanden |
| Eintritt Umsetzung (coder) | neue Tests committet und **aus dem richtigen Grund** rot, alte grün |
| Austritt Story („getestet“) | `make check` grün (Lint, Typen, Unit/Komponente/Integration); `make e2e` grün in beiden Projekten; jedes AK hat einen Test auf der festgelegten Ebene; Coverage der geänderten `src/lib`-Dateien genannt, Ziel ≥ 80 % Zeilen; kein offener Befund „blockierend“ im Review |
| Zusätzlich bei Schema/RPC/Datenzugriff | Supabase-Integrationstests gegen echte DB grün, Ergebnis im Testbericht; Mensch hat Migration gelesen |
| Austritt Release (Präsentation) | Testbericht mit echtem Lauf, alle BUG-xx mit Schweregrad kritisch/hoch behoben oder begründet zurückgestellt |

## 2. Testfälle je Ebene

Insgesamt gibt es 1852 automatische Testfälle: 1668 mit Vitest und 184 Akzeptanztests, die je einmal mobil und am Rechner laufen.
Dieses Kapitel zeigt eine Auswahl über alle Ebenen. Der vollständige Katalog mit 175 einzeln beschriebenen Fällen und den Zahlen je
Story steht in `docs/testing/testfaelle.md`.

Tabelle: Automatische Testfälle je Ebene (26.12.2026)

| Ebene | Testfälle | Dateien | Schwerpunkt |
| --- | ---: | ---: | --- |
| Unit | 1215 | 95 | Regeln für Treffen, Hallen, Zahlungen, Ortssuche und Datenzugriff |
| Komponente | 361 | 48 | Formulare, Karten, Dialoge, Fehlermeldungen |
| Integration | 92, davon 2 nur mit echter Datenbank | 17 | Zusammenspiel von Anmeldung, Datenzugriff und Zahlungsrouten |
| Akzeptanz / E2E | 184 (368 Läufe) | 35 | Nutzerwege je Akzeptanzkriterium |

Jede Zeile der folgenden Tabellen nennt Vorbedingung, Eingabe und erwartetes Ergebnis. Dieses Ergebnis steht als Orakel im Test.

### 2.1 Unit-Tests

Tabelle: Unit-Tests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-U-04 | F-17 AK4 | gültiger Entwurf | Randwerte `capacity` 2 und 50, Titel 3 und 80 Zeichen | akzeptiert | `event-creation.test.ts › F-00 AK1: akzeptiert Randwerte: {"capacity":50}` (u. a.) |
| TC-U-05 | F-13 | gültiger Entwurf | `costCents` −1, 5001, 1.5 | Fehler mit Feld `costCents` | `event-creation.test.ts › F-00 AK1: weist ungültige Daten mit Feldangabe ab: {"costCents":5001}` |
| TC-U-07 | F-00 AK2 / F-22 AK2 | Treffen mit 1 freien Platz | Lea tritt bei, Lea erneut, dann Tom | Lea dabei; Wiederholung liefert dasselbe Objekt; Tom → „Leider gerade ausgebucht.“; Status „Ausgebucht“ | `participation.test.ts › F-00 AK2: verhindert Doppelteilnahme und Überbelegung, ohne die Eingabe zu ändern` |
| TC-U-09 | F-00 AK2 | jetzt = Beginn | beitreten, verlassen, absagen | jeweils Fehler „begonnen“ | `participation.test.ts › F-00 AK2: sperrt Änderungen ab Beginn des Treffens` |
| TC-U-12 | F-06 AK2/AK3 | jetzt fest (26.10.2026) | Zeitraum heute/morgen/Woche/Datum 2026-10-28 | 0 / 2 / 3 / `['badminton']` | `event-search.test.ts › F-00 AK3: filtert heute, morgen, Woche und konkretes Datum` |
| TC-U-15 | F-05 | UTC-Grenzen | `2026-10-26T23:30:00Z`, `2026-07-01T22:30:00Z`, `…21:59:00Z` | `2026-10-27`, `2026-07-02`, `2026-07-01` | `event-search.test.ts › F-00 AK3: berechnet den Kalendertag in Europe/Berlin auch an UTC-Grenzen` |
| TC-U-26 | F-17 AK4 (BUG-04) | gültiger Entwurf | Dauer 12 h bzw. 12 h 1 min | 12 h akzeptiert; 12 h 1 min abgelehnt mit eigener Meldung zur Höchstdauer | `event-creation.test.ts › F-17 AK4: 12 Stunden sind erlaubt, 12 Stunden und 1 Minute nicht – mit eigener Meldung` |
| TC-U-40 | F-34 AK1 | Halle mit 25 € je Stunde | 18:00–20:00 Uhr | 5000 Cent, „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“ | `booking-price.test.ts › F-34 AK1: 25 € pro Stunde für 18:00–20:00 ergibt „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“` |
| TC-U-43 | F-53 AK4 | Lea ist bei Tom 17–19 Uhr dabei | eigenes Treffen 18–20 Uhr erstellen | abgelehnt, nichts gespeichert | `local-event-repository.test.ts › F-53 AK4: createEvent prüft auch gegen ein Treffen, dem Lea nur beigetreten ist` |
| TC-U-45 | F-57 AK1 | Beginn 18:00, Ende 20:00 | neuer Beginn 19:30 | Ende 21:30 | `end-time.test.ts › F-57 AK1: Beginn 18:00, Ende 20:00, neuer Beginn 19:30 ergibt Ende 21:30` |
| TC-U-48 | F-66 AK5 | Buchung über 120 € | Anteile 50, 40 und 20 € | „Es fehlen 10 €.“ | `cost-split.test.ts › F-66 AK5: Summe 11 000 bei 12 000 meldet „Es fehlen 10 €.“` |

### 2.2 Komponententests

Tabelle: Komponententests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-K-01 | F-05 AK2 | Treffen Kapazität 10, Belegung 5 | `EventCard` rendern | Text „5 von 10 Plätzen frei“ | `event-card.test.tsx › F-05 AK2: zeigt die freien Plätze als "5 von 10 Plätzen frei"` |
| TC-K-04 | F-22 AK2 | ausgebucht | rendern | „Ausgebucht“, kein Beitritt möglich | `event-card.test.tsx › F-22 AK2: ausgebuchtes Treffen zeigt "Ausgebucht" ohne Beitrittsmöglichkeit` |
| TC-K-07 | F-17 AK2 | Assistent Schritt 3 | Treffpunkt leer, Veröffentlichen | Feld `aria-invalid`, Meldung verknüpft | `step-fields.test.tsx › F-17 AK2: fehlender Treffpunkt markiert das Feld und verknüpft die Meldung` |
| TC-K-16 | F-18 AK1 (REV-05) | Bestätigungsdialog offen | Tab / Shift+Tab | Fokus bleibt im Dialog | `confirm-dialog.test.tsx › F-18 AK1 (REV-05): Tab und Shift+Tab bleiben im Dialog` |
| TC-K-24 | F-45 AK3 | Anmeldeseite | Reiter „Registrieren“ | Link „Datenschutzerklärung“ vor dem Knopf, beim Anmelden nicht | `auth-form.test.tsx › F-45 AK3: beim Registrieren steht der Link zur Datenschutzerklärung vor dem Knopf, beim Anmelden nicht` |
| TC-K-25 | F-52 AK4 | leere Ortssuche | „Suchen“ | „Bitte PLZ (5 Ziffern) oder Ort angeben.“, keine Anfrage | `place-search-fields.test.tsx › F-52 AK4: sind PLZ und Ort leer, erscheint die Meldung und es geht keine Anfrage hinaus` |
| TC-K-29 | F-74 AK2 | bestätigte Buchung | „Meine Anfragen“ rendern | „Bestätigt“, „Jetzt bezahlen“, Optionen zugeklappt | `jetzt-bezahlen.test.tsx › F-74 AK2: zeigt „Bestätigt“ und „Jetzt bezahlen“, die Optionen sind zugeklappt` |

### 2.3 Integrationstests

Tabelle: Integrationstests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-I-02 | F-22 AK2 | angemeldet, `demo-volleyball-hafen` voll (4/4) | beitreten | „Leider gerade ausgebucht.“, Belegung bleibt 4 | `local-auth-flow.int.test.ts › F-22 AK2: lehnt Beitritt bei vollem Treffen ab` |
| TC-I-07 | F-17 AK1, F-20, F-22 AK1/AK3, F-23 AK1, F-24 AK1, F-18 AK1–AK3 | **echte Supabase-DB**, `SUPABASE_INTEGRATION=1`; zwei Wegwerf-Konten | Organisator erstellt (Kapazität 2), Mitglied tritt zweimal bei, Gast liest, Liste der Namen, Meine Treffen, Rückzug, Absage durch Fremde per RPC **und** direktem `update`, Absage durch Organisator, Beitritt danach | Belegung 1 → 2 → 2; Gast sieht „voll“; Namen `['Test orga','Test mitglied']`, Gast `[]`; Rückzug → 1; Fremde: „Nur die organisierende Person darf das Treffen absagen.“, direktes Update wirkungslos (`published`); danach `cancelled`, Beitritt „Das Treffen ist abgesagt.“ | `supabase-event-repository.int.test.ts › F-22 AK1: Beitritt, Vollstand, Rückzug und Absage mit Rechteprüfung` |
| TC-I-08 | F-22 AK2 | echte DB, volles Treffen | dritter Beitritt | Ablehnung `EVENT_FULL` → „Leider gerade ausgebucht.“ | `supabase-event-repository.int.test.ts › F-22 AK2: lehnt Beitritt bei vollem Treffen ab (EVENT_FULL)` |
| TC-I-9 | F-50 AK3 | Leas bestätigte Buchung | Treffen endet 30 Minuten zu spät bzw. Tom nutzt Leas Buchung | „Das Treffen muss im Zeitraum der Hallenbuchung liegen.“ bzw. „Nur eigene Hallenbuchungen können verknüpft werden.“ | `event-booking-link.int.test.ts › F-50 AK3: Treffen außerhalb der Buchungszeit oder mit fremder Buchung wird abgelehnt (Feld Beginn)` |
| TC-I-10 | F-64 AK13 | Bezahlen eingeschaltet | Checkout mit 49 Cent | Status 400, Stripe wird nicht aufgerufen | `stripe-routes.int.test.ts › F-64 AK13: amountCents 49 ergibt 400 und keinen Gateway-Aufruf` |
| TC-I-13 | F-77 AK2 | je eine offene, bestätigte und abgelehnte Anfrage | Betreiber löscht die Halle | die ersten beiden storniert mit Grund, die abgelehnte bleibt | `local-venue-delete.int.test.ts › F-77 AK2: offene Anfragen werden storniert mit Grund, die abgelehnte bleibt, Tom sieht Hallenname und Grund` |

### 2.4 Akzeptanztests

„Entdecken“ heißt: Die Übersicht ist geöffnet. „Lea“ oder „Tom“ heißt: als diese Demo-Person angemeldet. In den Tests ist Stripe
ersetzt, es fließt kein Geld.

Tabelle: Akzeptanztests (Auswahl)

| ID | Story/AK | Vorbedingung | Eingabe | Erwartetes Ergebnis (Orakel) | Datei › Test |
| --- | --- | --- | --- | --- | --- |
| TC-A-04 | F-01 AK3 | Konto `lea@example.org` vorhanden, abgemeldet | erneut registrieren | „Diese E-Mail wird bereits verwendet.“ | `f-01-anmeldung.spec.ts › F-01 AK3: bereits verwendete E-Mail legt kein zweites Konto an` |
| TC-A-08 | F-02 AK2/AK3 | Gast, Details „Badminton zu zweit“ | „Jetzt teilnehmen“; Anmeldung als Lea; erneut „Jetzt teilnehmen“ | URL `/anmelden?weiter=%2Ftreffen%2Fdemo-badminton-halle`; danach `/treffen/demo-badminton-halle` mit „1 von 2 Plätzen frei“ (kein Auto-Beitritt); nach Klick Status „Du bist dabei“ (BUG-02 behoben), Hinweis „Du bist dabei“ in den Details | `f-02-gast.spec.ts › F-02 AK2/AK3: "Jetzt teilnehmen" führt zur Anmeldung und danach zurück, ohne automatisch beizutreten` |
| TC-A-17 | F-06 AK4 | Entdecken | Tischtennis + „Heute“ | „Keine Treffen gefunden“, Link „Selbst ein Treffen erstellen“, 0 Marker | `f-06-filter.spec.ts › F-06 AK4: ohne Treffer erscheint der Leerzustand mit "Selbst ein Treffen erstellen"` |
| TC-A-24 | F-08 AK1 | Entdecken | Chip Fußball | Kennungen auf der Karte (Marker und Gruppen) = Kennungen der Liste = Trefferzahl; nach Filter weniger, wieder gleich | `f-08-karte.spec.ts › F-08 AK1: Karte zeigt genau die Treffen der Liste (einzeln oder gruppiert), auch nach dem Filtern` |
| TC-A-38 | F-17 AK1 | Lea, Assistent | Volleyball, „Volleyball am Abend“, Treffpunkt „Halle Sandberg, Eingang Nord“, 8 Plätze, Veröffentlichen | URL `/treffen/<id>`, Überschrift, „7 von 8 Plätzen frei“, „Organisiert von dir“ | `f-17-erstellen.spec.ts › F-17 AK1: veröffentlichtes Treffen erscheint mit "7 von 8 Plätzen frei", Lea ist dabei` |
| TC-A-42 | F-17 AK4 | Lea, Schritt 3 | Plätze 51 | „zwischen 2 und 50“, URL bleibt `/erstellen` | `f-17-erstellen.spec.ts › F-17 AK4: 51 Plätze werden abgelehnt` |
| TC-A-45 | F-22 AK1, F-24 | Lea, Details Badminton zu zweit | „Jetzt teilnehmen“, dann Meine Treffen | Status „Du bist dabei“; „Ausgebucht“; Eintrag mit „Angemeldet“ | `f-22-teilnahme.spec.ts › F-22 AK1: Beitritt zeigt "Du bist dabei", danach ausgebucht und unter Meine Treffen` |
| TC-A-48 | F-23 AK1 | Tom, Details „Strandlauf Solitüde“ (10 von 12 frei) | „Teilnahme zurückziehen“, Dialog „Zurückziehen“ | Status „Du bist nicht mehr dabei“, „11 von 12 Plätzen frei“, nicht mehr unter Meine Treffen | `f-22-teilnahme.spec.ts › F-23 AK1: Teilnahme zurückziehen gibt den Platz frei und entfernt das Treffen aus Meine Treffen` |
| TC-A-51 | F-18 AK1 | Lea, Details Strandlauf Solitüde | „Treffen absagen“, Dialog bestätigen, „Alle Treffen“ | Status „Treffen abgesagt“, „Abgesagt“; nicht mehr in Liste, kein Marker `demo-laufen-solitude` | `f-22-teilnahme.spec.ts › F-18 AK1: Organisatorin sagt ab; Treffen ist abgesagt und verschwindet aus Liste und Karte` |
| TC-A-61 | F-33 AK1 | Lea, Halle Demo, Häkchen gesetzt | 18:00–20:00 Uhr, „Anfrage senden“ | `/meine-anfragen`, „Angefragt – noch keine verbindliche Buchung“ | `f-33-hallenanfrage.spec.ts › F-33 AK1: gesendete Anfrage steht unter "Meine Anfragen" mit "Angefragt – noch keine verbindliche Buchung"` |
| TC-A-62 | F-35 AK4, AK2 | Lea bestätigt 18–20 Uhr, Kim angefragt 19–21 Uhr | Nora wählt „Bestätigen“, dann „Ablehnen“ | „In dieser Zeit ist die Halle bereits bestätigt vergeben.“, danach „Abgelehnt“ | `f-35-betreiber-entscheidet.spec.ts › F-35 AK4: Kims überlappende Anfrage meldet den Konflikt und bleibt angefragt; AK2: Ablehnen` |
| TC-A-63 | F-35 AK6, F-40 AK2 | Lea hat eine offene Anfrage | Lea storniert, Nora öffnet den Betreiberbereich | „Storniert“, weder „Bestätigen“ noch „Ablehnen“, „Keine offenen Anfragen.“ | `f-35-betreiber-entscheidet.spec.ts › F-35 AK6, F-40 AK2: Lea storniert ihre offene Anfrage, Nora sieht sie als "Storniert" ohne Schaltflächen` |
| TC-A-66 | F-43 AK7 | Sam mit Demo-Betreiberrolle | Halle mit 24 Personen, 30 € je Stunde, Mo 17–22 Uhr speichern | steht unter „Deine Hallen“ und in Entdecken | `f-43-halle-pflegen.spec.ts › F-43 AK7: angelegte Halle steht unter "Deine Hallen" und in Entdecken unter "Hallen"` |
| TC-A-67 | F-49 AK5 | Lea bestätigt, Tom und Kim angefragt | Lea öffnet den Kalender | 18:00–19:00 „belegt“, kein „Tom“, kein „Angefragt“ | `f-49-belegung.spec.ts › F-49 AK5: Lea sieht "belegt", aber keine Namen anderer Gruppen` |
| TC-A-70 | F-53 AK5 | Lea hat morgen ein eigenes Treffen 16–18 Uhr | Fußball 17–19 Uhr öffnen | „Zur selben Zeit bist du schon bei „Abendrunde Sandberg“ dabei.“, kein „Jetzt teilnehmen“ | `f-53-ueberschneidung.spec.ts › F-53 AK5: wer morgen 16:00–18:00 eigenes Treffen hat, sieht beim Fußball 17:00–19:00 die Meldung statt "Jetzt teilnehmen"` |
| TC-A-73 | F-61 AK1 | Betreiberin in der Bildpflege | `bewegt.gif` wählen | „bewegt.gif: Nur Bilder im Format JPEG, PNG oder WebP.“, „0 von 8 Bildern“ | `f-61-hallenbilder.spec.ts › F-61 AK1: eine GIF-Datei wird mit Meldung abgelehnt` |
| TC-A-74 | F-64 AK27 | Stripe-Antwort ersetzt, bezahlt hat Tom | Lea öffnet die Rückkehrseite | „Diese Zahlung gehört zu einem anderen Konto.“, Zahlknopf bleibt | `f-64-halle-bezahlen.spec.ts › F-64 AK27: fremde Session (payerId tom) wird abgelehnt, der Knopf bleibt` |
| TC-A-79 | F-73 AK8 | Buchung über 50 €, Lea wählt Tom als Freund | beide zahlen 25 € | beide sehen „Komplett bezahlt“ | `f-73-verbindlich-buchen.spec.ts › F-73 AK8: Lea und Tom zahlen je 25 €, beide sehen „Komplett bezahlt“` |

## 3. Manuelle Testfälle und Ergebnisse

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

### 3.1 Manuelle Supabase-Testfälle Hallenpilot E-8

Quelle: Abschnitt „Manuelle Testfälle“ in `specs/F-33/spec.md` … `specs/F-53/spec.md`. Am 26.12.2026 liefen alle Migrationen in einer
lokalen Postgres-Testumgebung (PGlite, nachgebaute Supabase-Rollen); „lokal bestanden“ heißt: Regel und Rechte sind dort auf
Datenbankebene geprüft (`docs/testing/supabase-pruefung.md`). Die Fälle in der Oberfläche gegen die Live-Datenbank bleiben offen.

| Spec | ID | AK | Schritte (Kurzform) | Erwartetes Ergebnis | Ergebnis |
| --- | --- | --- | --- | --- | --- |
| F-33 | M1 | AK1 | Supabase-Modus, Testkonto: „Halle Demo (Testdaten)“ anfragen wie AK1 | Zeile in `booking_requests` mit `status = requested`, `guide_price_cents = 5000` | lokal bestanden (Datenbank), Oberfläche offen |
| F-33 | M2 | AK3, Q1 | Spalten von `booking_requests` ansehen | nur `responsible_name` und `contact` als Personendaten | lokal bestanden (Datenbank), Oberfläche offen |
| F-34 | M1 | AK2 | `rpc('request_booking', { …, p_rules_accepted: false })` | Fehler `RULES_NOT_ACCEPTED`, keine Zeile | lokal bestanden (Datenbank), Oberfläche offen |
| F-35 | M1 | AK5 | SQL-Editor: zwei überlappende Anfragen nacheinander auf `confirmed` setzen | zweite Anweisung scheitert am Exclusion-Constraint `booking_requests_no_double_confirmation` | lokal bestanden (Datenbank), Oberfläche offen |
| F-35 | M2 | AK4 | Betreiberkonto mit Halle, zwei überlappende Anfragen im Betreiberbereich bestätigen | zweite: „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ | lokal bestanden (Datenbank), Oberfläche offen |
| F-43 | M1 | AK1, AK2 | Profil → Rolle einschalten → Halle anlegen | Zeile in `venues` mit `operator_id` = Konto; `profiles.is_operator = true` | lokal bestanden (Datenbank), Oberfläche offen |
| F-43 | M2 | AK4 | zweites Konto mit Rolle: `rpc('save_venue', …)` für die Halle von Konto 1 | Fehler `NOT_VENUE_OPERATOR`, Zeile unverändert | lokal bestanden (Datenbank), Oberfläche offen |
| F-49 | M1 | AK4 | als Gast `rpc('list_venue_occupancy', …)`; als fremdes Konto `select * from booking_requests` | Gast: nur Zeitspannen der bestätigten Buchung; Konto: keine fremden Zeilen | lokal bestanden (Datenbank), Oberfläche offen |
| F-50 | M1 | AK3, AK4 | Treffen mit eigener Buchung erstellen; zweites Konto mit fremder `p_booking_id` | erstes: `events.booking_id` gesetzt; zweites: `BOOKING_NOT_OWN` | lokal bestanden (Datenbank), Oberfläche offen |
| F-53 | M1 | AK7, Q2 | Migration 0001–0006 auf einer Test-Datenbank; zwei Treffen A 17–19 und B 18–20; in zwei SQL-Sitzungen als dieselbe Person gleichzeitig `join_event(A)` und `join_event(B)` | genau ein Beitritt, der andere `EVENT_OVERLAP` | lokal bestanden, auch gleichzeitig (100 von 100) |
| F-53 | M2 | AK7 | wie M1, Person ist in A; `join_event(C)` mit C 19–21; `create_event` 18:30–19:30 | C angenommen; Erstellen `EVENT_OVERLAP` | lokal bestanden (Datenbank), Oberfläche offen |
| F-51 | M1 | AK7 | Migration 0001–0007 auf einer Test-Datenbank; Treffen mit „Padel“ erstellen; danach leere und 31 Zeichen lange Sportart per `rpc('create_event', …)` | „Padel“ gespeichert und in Entdecken unter „Weitere“; die beiden anderen Aufrufe `INVALID_INPUT` (`events_sport_allowed`) | lokal bestanden (Datenbank), Oberfläche offen |
| F-52 | M1 | AK1 | Live-App mit Netz (Supabase-Modus, Suche nicht abgeschaltet): im Assistenten Schritt 2 „24103“, „Kiel“, „Suchen“; danach nur „Kiel“ | Karte springt nach Kiel; beide Suchen liefern einen Treffer (zeigt auch, ob Nominatim leere strukturierte Felder ignoriert) | offen |

Hinweis für die Durchführung: Testhallen im Seed haben kein Betreiberkonto; für F-35 M2 muss ein Mensch einer Testhalle ein
Testkonto als Betreiber zuordnen (Anleitung im Kommentar von `supabase/seed.sql`) oder eine Halle mit einem Testkonto neu
anlegen (F-43 M1).

Weitere negative Fälle stehen in `specs/F-53/sicherheit.md` und `specs/F-51/sicherheit.md`.

Von Hand spielte Claude (KI) im Auftrag von Renat Schentler am 26.12.2026 auch den Hallenablauf im Demo-Modus durch: Bild hochladen,
Halle für 10 Personen und 2 Stunden anfragen (Richtpreis 60 €), bestätigen. Das ist kein Nutzertest.

Die Befunde aus den manuellen Tests (BUG-02, BUG-03) sind behoben (Abschnitt 7).

## 4. Ausführung, Ergebnis des letzten Laufs, Coverage

### 4.1 So startet man alle Tests

| Zweck | Befehl |
| --- | --- |
| Unit + Komponente + lokale Integration | `make test` (= `npx vitest run`) |
| mit Coverage (nur `src/lib/**`) | `make coverage` (= `npx vitest run --coverage`) |
| Supabase-Integration gegen echte DB | `SUPABASE_INTEGRATION=1 npx vitest run tests/integration/supabase-event-repository.int.test.ts` (Variablen aus der eigenen Umgebung; `.env` lesen Agenten nicht) |
| Akzeptanz (beide Projekte) | `make e2e` (= `npx playwright test`); einzeln: `npx playwright test --project="Mobile Chrome"` |
| Typen, Lint | `npx tsc --noEmit`, `npx eslint src e2e tests` (`make check` = lint + typecheck + test) |
| Nachvollziehbarkeit AK → Test | `make trace` |

Vorbereitung einmalig: `npm ci` und `npx playwright install chromium`. Playwright startet selbst einen Dev-Server auf
Port 3010 im Demo-Modus mit Offline-Karte. Läuft bereits `npm run dev`, diesen vorher beenden (Next.js 16 erlaubt nur
einen Dev-Server je Projektordner).

Die Pipeline steht in `.github/workflows/ci.yml` und läuft
bei jedem Pull Request und bei jedem Push auf `main` und `develop` auf `ubuntu-latest` mit Node.js 22, ohne
Supabase-Variablen (also im lokalen Modus). Jeder Schritt bricht bei einem Fehler ab; nur `make trace` ist laut
Schrittname nicht blockierend. Bei Pull Requests prüft `make docs-check` zusätzlich die Doku. Akzeptanztests und
Supabase-Integration laufen nicht in der CI, sondern von Hand vor dem Merge (gestrichelt). Warum das so ist und welches Risiko bleibt,
steht in Abschnitt 10.

```mermaid
flowchart TB
  TR(["Auslöser:<br/>pull_request oder<br/>push auf main/develop"]) --> S1["checkout<br/>actions/checkout@v4"]
  S1 --> S2["setup-node@v4<br/>Node 22, npm-Cache"]
  S2 --> S3["make trace<br/>Nachvollziehbarkeit AK → Test<br/>(zeigt Lücken, blockiert nicht)"]
  S3 --> S4["make setup<br/>npm ci"]
  S4 --> S5["make lint<br/>ESLint"]
  S5 --> S6["make typecheck<br/>tsc"]
  S6 --> S7["make coverage<br/>Vitest: Unit, Komponente,<br/>lokale Integration + Coverage src/lib"]
  S7 --> S8["make build<br/>next build"]
  S8 --> S9["make docs-check<br/>Doku passt zum Code<br/>(nur Pull Request)"]
  S9 --> OK(["CI grün:<br/>Merge durch Menschen möglich"])
  subgraph LOCAL["von Hand vor dem Merge (nicht in der CI)"]
    L1["make e2e<br/>Playwright, 2 Projekte"]
    L2["SUPABASE_INTEGRATION=1<br/>Integration gegen echte DB<br/>(bei Schema/RPC/Datenzugriff)"]
  end
  L1 -.-> OK
  L2 -.-> OK
```

Abbildung: CI-Pipeline und Prüfungen außerhalb der CI


Folge: Ein Fehler, der nur im Browser (E2E) oder nur gegen die echte Datenbank auftritt, wird von der CI nicht gefunden
(vgl. BUG-01, REV-02). Am 26.12.2026 lief die CI für den gemergten Stand auf `develop` und `main` auf GitHub grün.

### 4.2 Letzter Lauf: 26.12.2026

Stand: Commit `a99f8ad` mit den Tests dieses Abgleichs. Umgebung: macOS, Vitest 5.1.1, Playwright 1.65.1 mit Chromium, Demo-Modus mit
Offline-Karte. Durchgeführt von Claude (KI).

Tabelle: Testlauf vom 26.12.2026

| Ebene | Befehl | bestanden | fehlgeschlagen | übersprungen |
| --- | --- | ---: | ---: | ---: |
| Unit, Komponente, Integration (lokal) | `make coverage` | 1666 | 0 | 2 |
| Akzeptanz / E2E, erster Lauf auf dem Entwicklungsserver | `npx playwright test` | 356 | 10 | 2 |
| Akzeptanz / E2E, zweiter Lauf auf dem Produktions-Build | `npx playwright test` | 366 | 0 | 2 |

Übersprungen sind zwei Fälle gegen eine echte Supabase-Datenbank und zwei E2E-Tests, die nur für das andere Gerät gelten.

Im ersten E2E-Lauf schlugen 10 von 368 Läufen fehl: F-67 AK13 und AK14 und F-70 AK10 auf beiden Geräten, F-37 AK2a und AK2c und
F-73 AK8 mobil, F-49 AK11 am Desktop. Acht davon erreichten das Zeitlimit von 30 Sekunden. Der Rechner war ausgelastet, und während
des Laufs änderten sich Kommentare im Quellcode, worauf der Entwicklungsserver neu lädt. Eine Wiederholung der betroffenen Dateien auf
einer festen Kopie ergab 45 bestandene und 7 fehlgeschlagene Läufe. Einzeln nacheinander bestanden F-67 und F-70 (6 von 6), brauchten
aber 19 bis 26 Sekunden. Auf dem Produktions-Build derselben Kopie bestand die ganze Suite. Wahrscheinliche Ursache ist
deshalb der langsame Entwicklungsserver. Belegt ist sie nicht für jeden Fall.

#### Vergleich mit früheren Läufen

Tabelle: Läufe im Vergleich

| Datum | Commit | Vitest bestanden / übersprungen | E2E bestanden / übersprungen | Coverage `src/lib` Zeilen / Zweige |
| --- | --- | ---: | ---: | ---: |
| 23.11.2026 | `004a9fa` | 283 / 2 | 117 / 1 | 90,66 % / 85,31 % |
| 07.12.2026 | `7685d8a` | 504 / 2 | 186 / 2 | 94,96 % / 87,46 % |
| 26.12.2026 | `989acf6` | 1663 / 2 | 364 / 2 | nicht gemessen |
| 26.12.2026 | `a99f8ad` | 1666 / 2 | 366 / 2 (zweiter Lauf) | 95,55 % / 89,26 % |

Mit echter Supabase-Datenbank liefen die Tests zuletzt am 23.11.2026: 310 von 310 bestanden (`b98064f`).

### 4.3 Coverage

`make coverage` misst nur `src/lib/**`. Die Oberfläche prüfen Komponenten- und E2E-Tests, sie zählt hier nicht mit.

Tabelle: Coverage vom 26.12.2026

| Bereich | Anweisungen | Zweige | Funktionen | Zeilen |
| --- | ---: | ---: | ---: | ---: |
| **gesamt = `src/lib`** | 93,68 % (2343/2501) | 89,26 % (1605/1798) | 96,39 % (830/861) | 95,55 % (1848/1934) |
| `src/lib/events` | 100 % | 98,67 % | 100 % | 100 % |
| `src/lib/venues` | 99,09 % | 94,64 % | 99,43 % | 100 % |
| `src/lib/payments` | 98,95 % | 96,85 % | 98,82 % | 99,5 % |
| `src/lib/geocoding` | 96,94 % | 95,5 % | 94,44 % | 100 % |
| `src/lib/map` | 92,78 % | 86 % | 100 % | 95,94 % |
| `src/lib/data` | 86,34 % | 78,34 % | 91,96 % | 89,64 % |

Schwach gedeckt (Zeilen): `stripe-checkout-gateway.ts` und `checkout-client.ts` 0 %, `supabase-event-repository.ts` 39,13 %,
`supabase-auth-gateway.ts` 71,42 %, `supabase-client.ts` 75 %. Diese Dateien sprechen mit Stripe oder Supabase, die im Standardlauf
ersetzt sind (REV-02 offen). Eine hohe Coverage der übrigen Supabase-Dateien sagt nichts über die echte Datenbank, denn dort ist der
Client ersetzt.

## 5. Leitfaden für Reviews und Inspektionen

Quelle: `docs/review-leitfaden.md`. Grundlage: Inspektion nach Fagan (1976), „Design and code inspections to reduce
errors in program development“, IBM Systems Journal 15(3).

| Schritt | Wer | Was | Ergebnis |
| --- | --- | --- | --- |
| 0 Selbstprüfung | coder | `make check` grün, eigene Änderung gegen Checkliste C1–C10 und S1–S4 gelesen, keine Ausgaben zur Fehlersuche | Eintrag in `specs/F-XX/log.md` |
| 1 Vorbereitung | reviewer | Spec, `docs/architecture.md`, `docs/design.md` und Diff lesen (`git diff main...HEAD`, `git log --oneline main..HEAD`). Erst die Anforderung, dann den Code | – |
| 2 Stufe 1: Spec-Konformität | reviewer | Wurde das Richtige gebaut? Checkliste A1–A7. Besteht Stufe 1 nicht, endet das Review hier mit „blockierend“ | Befunde |
| 3 Stufe 2: Entwurf und Code | reviewer | Wurde es richtig gebaut? Checklisten E, C, U, S Punkt für Punkt | Befunde |
| 4 Prüfläufe | reviewer | `make check`, `make coverage` (Coverage der geänderten `src/lib`-Dateien nennen), `make e2e` | Zahlen im Review |
| 5 Menschliches Review | Mensch (nicht die Person, die umgesetzt hat) | **Pflicht** bei Login/Anmeldung, Rechten (RLS, RPC, `security definer`), Datenbankschema/Migrationen, Seed, Secrets. Der Agent schreibt dann: „Mensch muss diesen Code selbst lesen.“ | Review im Pull Request |
| 6 Nacharbeit | coder | Blockierendes beheben, erneut prüfen lassen. „wichtig“ beheben oder in `docs/tech-debt.md` | Status je Befund |

Größe: höchstens etwa 400 geänderte Zeilen je Review. Ist der Diff größer, war die Story zu groß: teilen oder in Teilen prüfen.
Geprüft wird der Code, nicht die Person. Jeder Befund braucht einen Beleg (Datei:Zeile), keine Befunde aus dem Gedächtnis.

### Schweregrade

| Grad | Bedeutung | Beispiele | Folge |
| --- | --- | --- | --- |
| **blockierend** | AK nicht erfüllt, Fehler im Verhalten mit Datenverlust oder Sicherheitsfolge, Architekturregel verletzt, Regel umgangen | Schreibrecht ohne RLS/RPC, `any`/`eslint-disable`, AK ohne Test, Kernlogik importiert Oberfläche | kein Merge |
| **wichtig** | Fehlverhalten mit Umweg, spürbar schlechtere Wartbarkeit, Barrierefreiheit eingeschränkt, Testlücke an riskanter Stelle | doppelte Logik, harte Farbwerte statt Token, Fokus verlässt Dialog, Datenzugriff nur durch übersprungene Tests gedeckt | beheben oder als technische Schuld eintragen |
| **Hinweis** | Verbesserungsidee, veralteter Kommentar, Geschmack | doppelter Meldungstext, Kommentar passt nicht mehr | Autorin oder Autor entscheidet |

(Der reviewer-Agent nennt „wichtig“ in älteren Reviews „sollte“; beide Wörter bedeuten dasselbe.)

### Checklisten

- **A1** Jedes Akzeptanzkriterium hat einen Test auf der festgelegten Ebene; der Testname nennt `F-XX AKn`.
- **A2** Jeder Test prüft ein Ergebnis mit sichtbarem Orakel (Text, Zahl, URL, `aria-invalid`), nicht nur „kein Absturz“. Er würde bei falscher Umsetzung rot.
- **A3** Fehlerfälle und Randwerte der Spec sind getestet (leer, Minimum, Maximum, eins darüber).
- **A4** Nichts gebaut, was nicht in der Spec steht. Nichts aus der Spec fehlt.
- **A5** Tests wurden vor dem Code committet. Alle Commits beginnen mit der Feature-ID.
- **A6** Keine umgangenen Regeln: `skip`, `todo`, `only`, `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`. Erlaubt sind nur `describe.skipIf(!enabled)` für die Supabase-Integration und E2E-Tests, die nur für ein Gerät gelten.
- **A7** Manuelle Testfälle sind ausführbar beschrieben (Vorbedingung, Schritte, Eingaben, erwartetes Ergebnis).

**Stufe 2: Entwurf (E1–E7)** – Code im vorgesehenen Baustein; Abhängigkeitsrichtung nach ADR-0003; Information Hiding
(kein `@supabase/*` außerhalb `src/lib/data`); hohe Kohäsion; lose Kopplung (Zeit `now` als Parameter); nichts doppelt;
Abweichungen mit ADR.
**Stufe 2: Code (C1–C10)** – Namen, Kopf- und Funktionskommentare, kognitive Komplexität ≤ 15, Eingaben prüfen, Fehler
deutsch und aus einer Stelle, keine Secrets, keine Typ-Umgehungen, kein toter Code, Testnamen mit `F-XX AKn`, neue
Abhängigkeiten mit Notiz.
**Stufe 2: Oberfläche (U1–U6)** – gestaltete Zustände (leer, lädt, Fehler), Barrierefreiheit, Tastatur und Fokusfalle,
Design-Tokens, Anti-Slop-Regeln, `prefers-reduced-motion` und 360 px.
**Stufe 2: Sicherheit (S1–S4), immer mit menschlichem Review** – RLS je Tabelle, Schreiben nur per RPC mit
`security definer` + `search_path = ''` + `auth.uid()`, Invarianten in der Datenbank (Zeilensperre und Check-Constraint),
stabile Fehlercodes.
Dokumente (D1–D3): Spec, Architektur, Migration.

Vollständige Checklisten mit allen Punkten: `docs/review-leitfaden.md`.

## 6. Ergebnisse der Reviews

Gesamt-Review vom 23.11.2026 über Commit `9f79927` (Rolle reviewer nach Leitfaden; `docs/testing/review-protokoll.md`).
Ergebnis: **0 blockierend, 6 wichtig, 9 Hinweise.** Sicherheitsmodell schlüssig; Freigabe für die Präsentation unter
Vorbehalt des menschlichen Reviews der Migration und der Anmelde-/Datenzugriffsdateien.

**Story-Reviews Hallenpilot E-8 (07.12.2026):** `specs/F-33/review.md` … `specs/F-50/review.md`, geprüft bei Commit `4b72335`
auf `feature/E-8-hallenpilot`. Ergebnis je Story „Freigabe (Agenten-Review; menschliches Review offen)“, keine
Verhaltensfehler, ein Befund „sollte“ (gegenseitige Modulabhängigkeit `lib/events` ↔ `lib/venues`, F-43), ein Betriebsrisiko
„sollte“ (Migration `0003` vor dem Code bereitstellen, F-50), sonst Hinweise; F-35 AK5 (Exclusion-Constraint) damals „nicht geprüft“,
seit 26.12.2026 lokal geprüft.
Einzelheiten im Dokument „Implementierung“, Abschnitte 5 und 6.

**Stand nach Nachprüfung auf `004a9fa`: 10 behoben (je Befund ein Commit), 5 offen.**

Geprüfter Commit `004a9fa` (Branch `develop`). Status je Befund aus `git log` und Lesen des Codes; Prüfläufe siehe
`docs/testing/testbericht.md`, Abschnitt „Vergleich mit früheren Läufen“ (Vitest 283/2 übersprungen, mit DB 285/285; Playwright 117/1 übersprungen; tsc 0; ESLint 0).

| Status | Anzahl | Befunde |
| --- | ---: | --- |
| behoben (mit Commit) | 10 | REV-01, REV-03, REV-04, REV-05, REV-06, REV-07, REV-08, REV-11, REV-12, REV-15 |
| offen | 5 | REV-02 (wichtig, durch Integrationslauf ausgeglichen), REV-09, REV-10, REV-13, REV-14 (Hinweise) |

Anmerkungen:
- `ded1894` (BUG-04/REV-01) enthält Test und Umsetzung in einem Commit; die Regel „erst Tests, dann Code“ (A5) ist dort nicht
  durch getrennte Commits belegt. BUG-02 wurde regelkonform abgewickelt (`49eb701` Tests rot, dann `6b9a4d9`).
- Menschliches Review der Migrationen (`0001`, `0002`) und der Auth-/Repository-Dateien steht weiter aus.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/lib/events/event-validation.ts:79-82`; `src/lib/data/supabase-error-translation.ts:35`; `supabase/migrations/0001_initial_schema.sql:115` | E6, C5 | wichtig | Die Datenbank erlaubt höchstens 12 h Dauer (`events_max_duration`, auch `docs/architecture.md` Z. 486), die Kernlogik kennt diese Regel nicht. Folge: Im lokalen Modus werden Treffen > 12 h angenommen, im Supabase-Modus lehnt die DB ab, und die Übersetzung liefert für `events_max_duration` die erste Regel des Feldes `endsAt`: „Das Ende muss nach dem Beginn liegen.“ – falsch für z. B. 06:00–19:00. Verhaltensfehler → **BUG-04**. | Regel „höchstens 12 Stunden“ mit eigener Meldung in `event-validation.ts` (Grenzwert in `eventLimits`), Übersetzung auf diese Meldung abbilden; zuerst Test (Unit: 12 h ok, 12 h 1 min abgelehnt; Übersetzung `events_max_duration`). | behoben `ded1894` (= BUG-04) |
| REV-02 | `src/lib/data/supabase-event-repository.ts` (38,3 % Zeilen, 32,4 % Zweige); `src/lib/data/supabase-auth-gateway.ts` (51,7 % / 17,9 %) | A3, Teststrategie | wichtig | Der Supabase-Datenzugriff ist im Standardlauf (`make check`, CI) nur zu einem Drittel bis zur Hälfte abgedeckt; der Rest nur durch die beiden Integrationstests, die ohne `SUPABASE_INTEGRATION=1` übersprungen werden. Ungedeckt u. a. `listEvents` mit `mine`, Fehlerzweige `loadFailedMessage`, `onAuthChange`, `signUp` ohne Sitzung/Identität. BUG-01 zeigte, dass genau hier Fehler entstehen. | Unit-Tests mit gemocktem Client für die fehlenden Zweige; Supabase-Integrationstests vor jedem Merge mit Änderungen in `src/lib/data` oder `supabase/` von Hand laufen lassen und im Testbericht nennen. | offen – ausgeglichen durch Integrationslauf mit echter DB am 23.11.2026 (285/285); CI und `make check` überspringen ihn weiter, Standard-Coverage `supabase-event-repository.ts` 36,95 % Zeilen |
| REV-03 | `tests/integration/supabase-event-repository.int.test.ts:2, 33` | C6, Teststrategie (Testdaten) | wichtig | Der Test legt veröffentlichte Treffen „Integrationstest Treffen“ in der echten DB an und räumt im Fall TC-I-08 nicht auf; sie waren in der App sichtbar. = **BUG-03** (vom Orchestrator gefunden). | Testtreffen im Test immer absagen (`finally`) oder als `is_demo`/eigenes Testprojekt; langfristig eigene Supabase-Instanz für Tests. | behoben `d5d8a62` (= BUG-03, live geprüft) |
| REV-04 | `src/components/event/day-label.ts:11-17` vs. `src/lib/events/event-search.ts:23-38` | E1, E6 | wichtig | „Heute/Morgen“-Berechnung (Mittag-UTC-Anker, +1 Tag) ist eine zweite Kopie der Kalenderlogik aus `buildCalendarWindow` und liegt in der Oberfläche. Sie hat keinen eigenen Test und fällt aus der Mutationsmessung (`src/lib`). | Funktion in `src/lib/events` (z. B. `event-presentation.ts`) verschieben, `addDays`/Kalenderfenster wiederverwenden, Unit-Test mit festem `now` inkl. Zeitumstellung. | behoben `126600d` (`describeDayLabel` in `src/lib/events/event-presentation.ts`, `day-label.ts` entfernt) |
| REV-05 | `src/components/event/confirm-dialog.tsx:33-39, 66-71` | U3 | wichtig | Modaler `alertdialog` setzt den Fokus auf „Abbrechen“, hat aber keine Fokusfalle (Tab verlässt den Dialog in die verdeckte Seite) und gibt den Fokus nach dem Schließen nicht an den Auslöser zurück. Escape ruft `onCancel` auch während `busy`. | Fokusfalle (Tab/Shift+Tab zwischen beiden Buttons), vorheriges `document.activeElement` merken und zurückgeben (wie `filter-panel.tsx:109-116`); Escape bei `busy` ignorieren. Komponententest mit Tastatur. | behoben `41fe6e9` (`src/lib/ui/focus-trap.ts`, `src/hooks/use-dialog-focus.ts`) |
| REV-06 | `src/components/discover/filter-panel.tsx:107-117` | U3 | Hinweis | Filterdialog gibt den Fokus zurück, hat aber ebenfalls keine Fokusfalle. | Gemeinsame kleine Hilfsfunktion für Fokusfalle in beiden Dialogen (keine Doppelung). | behoben `41fe6e9` (gemeinsame Fokusfalle) |
| REV-07 | z. B. `src/components/discover/discover-screen.module.css:6`, `src/components/event/event-detail.module.css:46,159,231`, `src/components/map/event-map.module.css:13-21`, `src/components/auth/auth-form.module.css:25,99` (23 Stellen in 13 Dateien, zusätzlich 21× `#ffffff`) | U4 | wichtig | Harte Farbwerte statt Design-Tokens: wiederkehrend `#f2f1ec` (Kartenhintergrund, 8×), `#efede8` (5×), `#f7e6e2` (3×), `#e8f3ed` (2×), `#7fd3ad`, `#fbfaf8`, `#ecd1cb`, `#f1f0ec`. Keiner davon steht in `docs/design.md`; `#ffffff` entspricht `--surface`. | Fehlende Tokens anlegen (z. B. `--map-bg`, `--surface-muted`, `--danger-soft`, `--ok-soft`) in `globals.css` und `docs/design.md`, Module umstellen. | behoben `c369461` (0 Hex-Werte mehr in `src/components/**/*.css`) |
| REV-08 | `src/lib/events/event-validation.ts:15` vs. `supabase/migrations/0001_initial_schema.sql:97` | E6 (ADR-0009) | Hinweis | Kostenobergrenze: TS 5000 Cent, SQL 10000 Cent. Kein Fehlverhalten (TS ist strenger), aber zwei Wahrheiten für denselben Grenzwert. | Grenzwerte im SQL an `eventLimits` angleichen oder Abweichung in ADR-0009 begründen. | behoben `004a9fa` (Migration `0002_cost_limit.sql`, vom Orchestrator geprüft und angewendet) |
| REV-09 | `supabase/migrations/0001_initial_schema.sql:10-11` | D3 | Hinweis | Kopfkommentar „NICHT gegen eine Datenbank ausgeführt“ ist seit 23.11.2026 überholt (Integrationstests und Smoke-Test liefen gegen die DB). | Zustand mit Datum aktualisieren (Änderung an Migrationen nur mit menschlichem Review). | offen (Kopfkommentar unverändert) |
| REV-10 | `supabase/migrations/0001_initial_schema.sql:245-246`; `src/lib/data/event-row-mapping.ts:32-35` | S1, Datenschutz | Hinweis | `events` ist für `anon` vollständig lesbar, inkl. `organizer_id` (Konto-UUID). Keine Kontaktdaten, aber Kennungen sind öffentlich verknüpfbar. Entspricht der Architektur (öffentliche Karte); bewusst entscheiden. | Entscheidung in ADR festhalten oder Spalte über View ohne `organizer_id` für `anon` ausliefern. | offen (keine ADR, `organizer_id` weiter für `anon` lesbar) |
| REV-11 | `src/lib/data/supabase-event-repository.ts:12`; `src/lib/data/supabase-error-translation.ts:18` | E6, C5 | Hinweis | Meldung „Dieses Treffen gibt es nicht.“ steht zweimal. | Repository nutzt die Übersetzung (`translateEventError({ message: 'EVENT_NOT_FOUND' })`) oder eine gemeinsame Konstante. | behoben `7fa4ade` |
| REV-12 | `src/lib/data/supabase-auth-gateway.ts:60-68` | C5 | Hinweis | `onAuthChange` ruft den Listener per `setTimeout` auf; nach dem Abbestellen kann ein bereits geplanter Rückruf noch eintreffen (Zustandsänderung nach dem Aushängen einer Komponente). | Flag `active` beim Abbestellen auf `false` setzen und im Rückruf prüfen. | behoben `df3522f` |
| REV-13 | `src/lib/data/supabase-event-repository.ts:49, 62` | C7 | Hinweis | `data as unknown as EventRow` ohne Laufzeitprüfung; eine umbenannte Spalte fiele erst in der Oberfläche als `undefined` auf (vgl. BUG-01, ebenfalls nur gegen echte DB sichtbar). | Generierte Typen (`supabase gen types`) und typisierten Client nutzen; bis dahin Kommentar mit Begründung an der Stelle. | offen (`data as unknown as EventRow` weiter in `supabase-event-repository.ts:47, 60`) |
| REV-14 | `eslint.config.mjs:9-16` | C3 | Hinweis | Die Regel „kognitive Komplexität ≤ 15“ wird von ESLint im Projekt nicht geprüft (kein `sonarjs`/`complexity`); nur SE-Eval misst sie (letzte Messung: 0 Funktionen > 15). | Entweder `eslint-plugin-sonarjs` mit `cognitive-complexity: 15` aufnehmen (neue Abhängigkeit → ADR) oder in `docs/coding-standards.md` klarstellen, dass Review und SE-Eval durchsetzen (erledigt im Dokument). | offen (in `docs/coding-standards.md` klargestellt: Review und SE-Eval setzen durch; keine Lint-Regel) |
| REV-15 | `e2e/f-22-teilnahme.spec.ts:26, 36`; `e2e/f-02-gast.spec.ts:23` | A2, Vorgehen | Hinweis | Akzeptanztests prüfen den mehrdeutigen Toast „Du bist angemeldet“ (BUG-02). Die Behebung ändert ein Orakel: zuerst müssen die Tests (Rolle tester) auf den neuen Text umgestellt und rot sein, dann die Umsetzung. | BUG-02 als Mini-Story mit Test-Commit vor Code-Commit abwickeln. | behoben `49eb701` (Tests rot) + `6b9a4d9` (Umsetzung) |

Für 13 Stories gibt es ein eigenes Review unter `specs/F-XX/review.md`: F-33 bis F-35, F-37, F-39, F-43, F-49 bis F-53, F-57 und F-58.
Kleine Stories ohne Login, Rechte und Schema kommen ohne eigenen Review-Agenten aus.

## 7. Gefundene Fehler

Quelle: `docs/testing/fehlerprotokoll.md` (Stand 26.12.2026). Schweregrade: `docs/teststrategie.md`, Abschnitt 6.

Tabelle: Gefundene Fehler

| ID | Datum | Schweregrad | Ticket | Gefunden durch | Beschreibung (Schritte, erwartet, tatsächlich) | Ursache | Behebung | Nachweis |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BUG-01 | 23.11.2026 | kritisch | #79 (nachgetragen) | Integrationstest gegen die echte Supabase-Datenbank | Entdecken im Supabase-Modus öffnen. Erwartet: Treffen aus der Datenbank. Tatsächlich: „Die Treffen konnten nicht geladen werden“, 2 von 2 Integrationstests rot, alle 85 Unit-Tests grün. | PostgREST-Fehler `PGRST201`: `events` ist über `organizer_id` und über `participations` mit `profiles` verbunden, die Abfrage war mehrdeutig. | Beziehung in `src/lib/data/event-row-mapping.ts` genau benannt (`67a90f1`). | `tests/integration/supabase-event-repository.int.test.ts`, 2 von 2 grün |
| BUG-02 | 23.11.2026 | niedrig | #80 (nachgetragen) | Test von Hand im Supabase-Modus (TC-M-03) | Einem Treffen beitreten. Erwartet: eindeutige Bestätigung der Teilnahme. Tatsächlich: „Du bist angemeldet“, das klingt nach Login. Der Beitritt selbst war richtig gespeichert. | Meldungstext mehrdeutig; die Akzeptanztests prüften denselben Text. | Zuerst Tests auf „Du bist dabei“ und „Du bist nicht mehr dabei“ umgestellt (`49eb701`), dann der Text in `use-participation.ts` (`6b9a4d9`). | TC-A-08, TC-A-45, TC-A-46 |
| BUG-03 | 23.11.2026 | mittel | #81 (nachgetragen) | Test von Hand im Supabase-Modus (TC-M-01) | Nach dem Integrationslauf Entdecken öffnen. Erwartet: keine Testdaten. Tatsächlich: Treffen „Integrationstest Treffen“ waren für alle sichtbar. | Der Integrationstest sagte seine Treffen in der echten Datenbank nicht in jedem Fall ab. | Altdaten gelöscht; der Test sagt jedes Treffen in `afterEach` ab, Titel mit Präfix „[Test]“ (`d5d8a62`). | Lauf mit echter Datenbank am 23.11.2026: 285 von 285 bestanden, alle 4 neuen Testtreffen `cancelled` |
| BUG-04 | 23.11.2026 | mittel | #82 (nachgetragen) | Code-Review (REV-01) | Treffen von 06:00 bis 19:00 Uhr anlegen. Erwartet: Meldung zur Höchstdauer von 12 Stunden. Tatsächlich, aus dem Code abgeleitet: Im Supabase-Modus erscheint „Das Ende muss nach dem Beginn liegen.“, im lokalen Modus wird das Treffen gespeichert. | Die Regel stand nur in der Datenbank, nicht in der Kernlogik; die Übersetzung nahm die erste Meldung des Feldes. | Regel mit eigener Meldung in `event-validation.ts`, Übersetzung darauf abgebildet (`ded1894`, Test und Code in einem Commit). | `event-creation.test.ts › F-17 AK4: 12 Stunden sind erlaubt, 12 Stunden und 1 Minute nicht – mit eigener Meldung`; `supabase-error-translation.test.ts › F-17 AK4 (BUG-04): events_max_duration ergibt die Meldung zur Höchstdauer, nicht die zur Reihenfolge` |
| BUG-05 | 07.12.2026 | mittel | #5 | Code-Review F-37 mit Probe im Browser | Hallenzeile öffnen, mit Tab in die Details gehen, Escape drücken. Erwartet: Fokus auf der Zeilen-Schaltfläche. Tatsächlich: Der Fokus fällt auf `body`. | Beim Schließen wurden die Details entfernt, ohne den Fokus zurückzusetzen. | Fokus geht vor dem Schließen auf die Schaltfläche (`56e2c0b`, Test zuerst `79a7e37`, Pull Request #20). | `f-37-hallen-aufklappen.spec.ts › F-37 AK2h (BUG-05): Escape aus der aufgeklappten Zeile setzt den Fokus auf die Zeilen-Schaltfläche` |
| BUG-06 | 08.12.2026 | mittel | #19 | Code-Review zu BUG-05 mit Probe im Browser | Im Belegungsraster per Tastatur eine Woche vor und zurück. Erwartet: Fokus bleibt auf einem bedienbaren Knopf. Tatsächlich: Der Fokus fällt auf `body`. | „Vorherige 7 Tage“ wurde deaktiviert, während der Knopf den Fokus hatte. | Fokus geht auf „Nächste 7 Tage“ (`062ecea`, Test zuerst `b45d1bb`, Pull Request #68). | `f-49-belegung.spec.ts › BUG-06: per Tastatur zurück zur ersten Woche bleibt der Fokus auf einem bedienbaren Knopf` |
| BUG-07 | 09.12.2026 | niedrig | #35 | E2E-Lauf zu F-57 | Smoke-Test der Tab-Leiste mehrfach starten. Erwartet: immer grün. Tatsächlich: gelegentlich `/anmelden?weiter=%2Ferstellen` statt `/erstellen`. | Fehler im Test, nicht in der App: Er lief als Gast und prüfte die Adresse mal vor, mal nach der gewollten Umleitung. | Der Test klickt als angemeldete Demo-Person (`9321d70`, Pull Request #68). | TC-A-56; 15-mal wiederholt, 60 von 60 Läufen grün (26.12.2026) |
| BUG-08 | 09.12.2026 | mittel | #39 | Ausprobieren im Browser (Renat Schentler) | Entdecken, dann Erstellen, dann zurück zu Entdecken. Erwartet: Symbole der Treffen auf der Karte. Tatsächlich: Die Karte ist leer. | Die Marker wurden nicht auf die neu aufgebaute Karte gesetzt. | Marker werden neu gesetzt (`b8c74e0`, Test zuerst `b5429ec`, Pull Request #45). | `maplibre-map.test.tsx › BUG-08: nach Verlassen und Wiederkehren (Seite versteckt und wieder gezeigt) stehen die Marker auf der neuen Karte` |
| BUG-09 | 09.12.2026 | mittel | #51 | Ausprobieren im Browser (Renat Schentler) | Treffen neu anlegen und nach seiner Stadt suchen. Erwartet: Stadt wird angezeigt und gefunden. Tatsächlich: keine Stadt, kein Treffer; über der Liste steht „in Flensburg“ trotz anderer Städte. | Der Standort wurde ohne PLZ und Stadt gespeichert. | Stadt wird mitgespeichert und durchsucht, der Zusatz entfällt (`c7589bf`, Tests zuerst `9a32488`, Pull Request #55). | `event-draft.test.ts › BUG-09: die gefundene Adresse der Ortssuche landet im gespeicherten Treffpunkt` |
| BUG-10 | 09.12.2026 | mittel | #60 | Ausprobieren durch das Team | „24943“ und „Flensburg“ suchen. Erwartet: Gebiet dieser PLZ. Tatsächlich: „Ort nicht gefunden“ (Demo-Modus) oder eine falsche PLZ (Nominatim). | Die Demo-Liste kannte nur zwei Orte; Nominatim ignoriert die PLZ, wenn auch der Ort angegeben ist. | PLZ hat Vorrang, die getippte PLZ bleibt, Demo-Liste ergänzt (`dde9227`, Tests zuerst `7168544`, Pull Request #63). | `demo-place-search.test.ts › BUG-10 AK5: Flensburger PLZ 24943 mit Ort wird gefunden und liefert ihr Gebiet` |
| BUG-11 | 26.12.2026 | hoch | #71 | Durchlauf der Migrationen in einer lokalen Testdatenbank | Betreiberin lädt ein Bild in den Ordner ihrer Halle. Erwartet: Bild wird gespeichert. Tatsächlich: Die Datenbank lehnt ab. | Die Regel las `name` als Hallennamen statt als Dateipfad. | Regeln prüfen `objects.name` (`185628c`, Test zuerst `1b564dc`, Pull Request #73), live korrigiert am 26.12.2026. | `migration-venue-images-policies.int.test.ts › BUG-11: nirgends steht ein unqualifiziertes foldername(name), das Postgres als venues.name auflöst`; alle 58 lokalen Prüfungen bestanden; Upload in der Live-App nicht getestet |

Alle 11 Fehler sind behoben und gemergt. BUG-07 war ein Fehler im Test, nicht in der App. BUG-01 bis BUG-04
standen am 23.11.2026 nur im Fehlerprotokoll; ihre GitHub-Tickets haben wir am 26.12.2026 nachgetragen. Für BUG-07 und BUG-11 haben wir den Schweregrad erst am
26.12.2026 zugeordnet. Keiner der ersten vier Fehler wäre durch die Unit-Tests allein aufgefallen.

## 8. Nutzertests mit echten Personen

Runde 1 fand am 08.12.2026 mit einer Person außerhalb des Teams statt (NT1). Sie löste alle 5 Aufgaben ohne Hilfe. Ziel für
NFR-1/H-2 sind 5 Personen, davon mindestens 4 ohne Hilfe in höchstens 2 Minuten; 4 Personen fehlen noch (Stand 26.12.2026).

### 8.1 Vorgehen

NT1 bearbeitete 5 Aufgaben am Laptop, im Demo-Modus mit angemeldeter Demo-Person, auf der lokalen Version `develop` 3d19fb5.
Danach folgte ein eigener Fragebogen mit 6 Aussagen (1 = gar nicht, 5 = voll und ganz) statt des System Usability Scale,
deshalb gibt es keinen SUS-Wert. Belege: Leitfaden, Protokoll und Auswertung unter
`docs/testing/nutzertests/2026-12-08-runde-1/`, ausgefüllter Bogen `abgabe/anhang/nutzertest-2026-12-08/nt1-original.pdf`.
Der längere Plan `docs/testing/nutzertest-plan.md` (mit Hallenanfrage und SUS) ist noch nicht durchgeführt.

### 8.2 Ergebnisse Runde 1

Tabelle: Erfolg und Dauer je Aufgabe (n = 1)

| Nr. | Aufgabe | Stories | Ohne Hilfe gelöst | Dauer |
| --- | --- | --- | --- | ---: |
| 1 | Fußballtreffen finden | F-05, F-06 | ja | 10 s |
| 2 | Ort, Zeit und Mitbringen nennen | F-12, F-13 | ja | 10 s |
| 3 | Anmelden | F-22 | ja | 5 s |
| 4 | Absagen | F-23 | ja | 5 s |
| 5 | Treffen erstellen | F-17, F-52 | ja | 2 min |

Tabelle: Fragebogen NT1, Mittelwert 4,0

| Aussage | Wert |
| --- | ---: |
| Die App war einfach zu bedienen. | 4 |
| Ich habe schnell gefunden, was ich gesucht habe. | 4 |
| Ein Treffen zu erstellen war unkompliziert. | 3 |
| Ich wusste immer, was als Nächstes zu tun ist. | 4 |
| Die App sieht ansprechend aus. | 5 |
| Ich würde die App nutzen, um Leute zum Sport zu finden. | 4 |

Auswertung gegen die Kriterien:

| Kriterium | Ziel | Ergebnis | erfüllt? |
| --- | --- | --- | --- |
| NFR-1 / H-2: Treffen finden und beitreten ohne Hilfe in ≤ 2 min | ≥ 4 von 5 Personen | 1 von 1 (Aufgaben 1–3 zusammen 25 s, ohne Registrierung) | offen, 4 Personen fehlen |
| NFR-2: Treffen erstellen in ≤ 6 Eingabeschritten | Klickpfad zählen | nicht gezählt | offen |
| Hallenanfrage verstanden („Angefragt“ ≠ gebucht) | ≥ 4 von 5 Personen (Vorschlag) | nicht getestet | offen |

Gefundene Bedienprobleme:

| Nr. | Beobachtung | Aufgabe | Schwere | Folge |
| --- | --- | --- | --- | --- |
| 1 | Endzeit bleibt bei 20 Uhr, wenn der Beginn auf 15 Uhr gestellt wird (FB-59) | 5 | hoch | F-57, umgesetzt |
| 2 | Keine Zusammenfassung vor dem Veröffentlichen (FB-60) | 5 | mittel | F-59, offen |
| 3 | Unsicher bei Treffpunkt und Karte, mehr Angaben nötig als erwartet (FB-61, FB-62) | 5 | mittel | F-57, umgesetzt |
| 4 | „20–25 Jahre“ wirkt wie eine Bedingung (FB-63) | 2 | niedrig | F-58, umgesetzt |

Die Änderungen aus F-57 und F-58 hat noch keine Testperson erneut geprüft.

Grenzen: Eine Person liefert Hinweise, keine belastbaren Quoten. Registrierung, Anmeldung mit eigenem Konto, Handy-Ansicht und
gehostete Version sind nicht getestet.

## 9. Qualität über die Zeit (SE-Eval)

SE-Eval misst das Projekt von außen ohne KI: statische Analyse, Tests, Coverage, Mutation Testing, Git (`docs/se-eval.md`).
Zwei Messpunkte liegen vor (Bericht `evaluation/results/bericht.md` außerhalb dieses Repositories): 23.11.2026 12:41 auf `8e4f171`
(vor den UI-Stories) und 23.11.2026 14:07 auf `004a9fa` (Endstand, ohne Mutation Testing).

| Kennzahl | erste Messung (`8e4f171`, vor den UI-Stories) | Endstand (`004a9fa`) |
| --- | ---: | ---: |
| Codezeilen App (SLOC) | 814 | 4.990 |
| ESLint-Befunde je KLOC (neutrale Konfiguration) | 18,43 | 4,41 |
| Kognitive Komplexität Median / P90 / Funktionen > 15 | 1 / 3 / 0 | 1 / 4 / 0 |
| tsc-strict-Fehler je KLOC / Typ-Umgehungen je KLOC | 0 / 0 | 0 / 0 |
| Duplizierte Zeilen | 0 % | 0,33 % |
| Testfälle Unit / Integration / E2E (gezählt) | 97 / 1 / 1 | 277 / 8 / 59 |
| Anteil Testcode | 39,21 % | 34,13 % |
| Line / Branch Coverage (SE-Eval-Messbereich: gesamte App) | 92,71 % / 97,26 % | 44,54 % / 46,46 % |
| App-Dateien ohne Coverage | – | 44 |
| Fehlgeschlagene Tests 1. Lauf / instabile Tests | 0 / 0 | 0 / 0 |
| Commits (ohne Merges) | – | 55 (alle mit KI-Co-Autor) |
| Mutation Score | 7,69 % (nicht verwertbar) | nicht gemessen (`--skip mutation`); der Bericht zeigt weiter den alten Wert |

Die SE-Eval-Coverage bezieht die Oberfläche (`src/components`, `src/app`, `src/hooks`) ein, die nur durch Playwright geprüft
wird; daher der Abstand zu den damals 90,66 % auf `src/lib`. „Fertige Punkte 0“ im SE-Eval-Bericht: `data/agentisch/abnahme.csv` ist
vom Team nicht gefüllt, keine Aussage über den Umsetzungsstand.

---

## 10. Grenzen

- **Mutation Score unter Windows:** Der Wert 7,69 % (696 von 767 Mutanten „überlebt“, Lauf 46 s) widerspricht 100 % Zeilen-Coverage
  in `src/lib/events` mit exakten Orakeln. Sehr wahrscheinlich ein Messfehler der Stryker-Vitest-Kopplung (perTest-Coverage) unter
  Windows; die Ursache ist nicht abschließend geklärt. Der Wert wird nicht als Aussage über die Testwirksamkeit verwendet.
  Wiederholung unter Linux/CI: offen.
- **Kein Last- oder Performancetest.** Erwartete Nutzerzahl im Kurs ist klein; Supabase-Grenzen im kostenlosen Tarif nicht gemessen.
- **Kein automatischer Paralleltest auf den letzten Platz.** Gleichzeitige Beitritte lassen sich mit Vitest nicht zuverlässig
  erzwingen. Stattdessen: Zeilensperre `select … for update` in `join_event` plus Check-Constraint `events_not_overbooked`
  (zweites Netz), per Code-Review geprüft (`docs/testing/review-protokoll.md`); sequenzieller Vollstand ist getestet (TC-I-08, TC-M-06).
  Am 26.12.2026 liefen gleichzeitige Beitritte von Hand auf einem lokalen PostgreSQL: 100 von 100 Runden richtig
  (`docs/testing/supabase-pruefung.md`).
- **Supabase-Integration nicht in CI:** braucht echte Zugangsdaten; läuft von Hand (zuletzt voller Lauf 285/285, Orchestrator 23.11.2026). Ohne Variablen werden die 2 Fälle übersprungen (REV-02).
- **E2E-Tests laufen nicht in der CI.** Die Pipeline prüft Lint, Typen, Unit-, Komponenten- und lokale Integrationstests mit Coverage, den
  Build und bei Pull Requests die Doku. Die E2E-Tests starten wir lokal vor dem Merge (`make e2e`). Zuletzt
  bestanden 366, 2 waren gewollt übersprungen (26.12.2026, Produktions-Build). Drei Unregelmäßigkeiten sind dokumentiert: BUG-07
  (behoben), eine einzelne Zeitüberschreitung bei F-40 AK3 (Desktop, Ursache nicht belegt) und 10 Fehlschläge auf dem ausgelasteten
  Entwicklungsserver (Testbericht). Lange Abläufe wie F-67 liegen dort nah am Zeitlimit von 30 Sekunden. Ein blockierender Schritt in der CI hätte
  in solchen Fällen Pull Requests ohne Fehler in der App aufgehalten. Risiko: Niemand erzwingt den lokalen Lauf, und ein Fehler, der
  nur im Browser auftritt, kann bis `develop` kommen. Spätere Lösung: ein eigener CI-Job für Playwright, der den Merge zuerst nicht
  blockiert und nach stabilen Läufen Pflicht wird. Der Punkt steht als technische Schuld in `docs/tech-debt.md`.
- **E2E nur im lokalen Modus und mit Offline-Karte;** Supabase-Modus und Online-Vektorkarte sind manuell geprüft (TC-M-01).
- **Hallenpilot in der Oberfläche nur im Demo-Modus geprüft.** Die Migrationen `0001` bis `0010` sind live angewendet (26.12.2026), Regeln
  und Rechte haben wir lokal in der Datenbank geprüft (Abschnitt 3.1), auch das gleichzeitige Bestätigen (50 von 50 Runden richtig).
  Automatische Integrationstests dafür fehlen. Betreiberbereich und Bild-Upload sind in der Live-App nicht mit echtem Konto getestet.
- **Nur Chromium** (Mobile Chrome, Desktop Chrome); Safari/Firefox nicht automatisch.
- **Barrierefreiheit** nur über Rollen/Beschriftungen in den Tests und Review; kein automatischer Audit (axe), kein Screenreader-Test.
- **Nutzertest bisher mit einer Person** (Abschnitt 8). Akzeptanztests prüfen die Spezifikation, nicht die Brauchbarkeit für echte Personen.
