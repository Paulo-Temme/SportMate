# Lücken für die Abgabe

Zuletzt abgeglichen: `5a011bf` · 08.12.2026 (Aufgabe A-01: Befunde KON-01, -03, -05, -06, -10, -12, -13, -20, -21, -23, -29 aus `docs/konsistenz.md`).
Diese Liste ist intern und wird nicht abgegeben (`docs/abgabe.md`). Frühere Stände: 07.12.2026 (`7685d8a`), 23.11.2026 (`004a9fa`).
Grundlage: Repository auf Branch `develop`, alte Unterlagen in `Dokumentationen/`, `P3 Neu/`,
`SportMate_Praesentation_1.pptx`, `P4.pptx`. Was hier steht, darf nicht geschönt in die Dokumente; das Team liefert es nach
oder streicht die Aussage.

## A. Muss vor der Abgabe erledigt werden

| # | Lücke | Betrifft | Was zu tun ist |
| --- | --- | --- | --- |
| A1 | ~~Hauptverantwortliche bestätigen~~ **erledigt am 07.12.2026:** Julien = Anforderungen + Feedback, Renat = Design, Paulo = Implementierung (+ Installation), Niklas = Management + Testen. In allen Dokumentköpfen, in `abgabe/management.md` (Rollentabelle) und in `abgabe/build_pdfs.mjs` (`OWNERS`) vermerkt | alle Dateinamen | – |
| A2 | **Autorinnen und Autoren mit Anteil in %** in jedem Dokument leer | alle | je Dokument eintragen |
| A3 | **Projekt-Board:** kein Link, keine Einladung | Management, Testen (Bug-Tickets) | Board-Link eintragen, Einladung an die Lehrenden verschicken, Bug-Tickets BUG-01 … BUG-04 im Board |
| A4 | **Zeiterfassung leer** (`docs/management/zeiterfassung.csv` nur Kopfzeile) | Management (Aufwand je Person und Tätigkeit) | nur echte Stunden nachtragen; danach `make stats`; sonst bleibt „offen“ |
| A5 | **Gesprächsdaten der Interviews** INT-01 … INT-04 und der Feedbackrunde zum MVP unbekannt (Datum der Transkripte statt Gesprächsdatum) | Anforderungen, Feedback | Datum, Form (persönlich/online/telefonisch), Dauer je Gespräch nachtragen |
| A6 | **Status der Interviews:** Originaldateien und P2/P3-Unterlagen vermerken „KI-Simulation – keine reale Erhebung“; Teamentscheidung vom 23.11.2026 stuft sie als reale, KI-gestützt ausformulierte Gespräche ein | Anforderungen, Feedback, Bewertung „Belege für Erhebung“ | Teamentscheidung belegen (z. B. Notizen der Originalantworten) oder Einordnung ändern; die Dokumente nennen den Widerspruch offen |
| A7 | **Nutzertest mit echten Personen (P6, 09.12.2026)** läuft, Ergebnisse stehen aus (NFR-1, H-2). Vorbereitet am 07.12.2026: `docs/testing/nutzertest-plan.md`, `docs/feedback/vorlage-nutzertest-protokoll.md`, `docs/testing/leitfaden-knappe-antworten.md`, leere Ergebnistabellen in `abgabe/testing.md` 8.2 und `abgabe/feedback.md` 7.1. Vor dem Test offen: REV-10 entscheiden, Testkonten anlegen, Messdefinition Zeit/NFR-2 und SUS-Zielwert festlegen | Testen, Feedback, Anforderungen | Protokolle in `docs/feedback/roh/`, `/feedback`, Tabellen nur mit echten Werten füllen |
| A8 | **Feedback zur lauffähigen Software** fehlt (letzte Runde zur MVP-Demo bis 27.10.2026) | Feedback | Runde mit der Live-Version durchführen |
| A9 | **Reflexion/Retrospektiven** fehlen (`docs/management/retros/` nur Vorlage, `probleme.md` leer); P7-Reflexion (16.12.2026) offen. Gliederung mit Leitfragen liegt in `abgabe/management.md` Abschnitt 7 | Management | `/retro` je Iteration; Antworten in 7.1–7.5 |
| A10 | **Freigaben** fehlen: Vision, Architektur (inkl. Erweiterung E-8), ADR 0001–0010 und 0012 („vorgeschlagen“), ADR-0011 („angenommen“, Bestätigung des Dokuments offen), Backlog (inkl. neuer AKs F-01 AK6, F-05 AK5, F-08 AK5/AK6, F-24 AK4, geändertem F-08 AK1 und E-8 mit F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50), Specs „Freigabe offen“; alle 58 Feedback-Konsequenzen „Vorschlag“ (Umsetzungsstand ist separat eingetragen) | alle | Freigaben mit Datum und Name eintragen; Konsequenzen entscheiden |
| A11 | **Menschliches Review** der Migrationen `0001`, `0002`, `0003`, `0006` und `0007` (F-51: Check `events_sport_allowed` für eigene Sportarten, Sicherheitsprüfung `specs/F-51/sicherheit.md`; F-53: `join_event` und `create_event` mit Profilsperre, Sicherheitsprüfung `specs/F-53/sicherheit.md`; E-8: Tabellen, RLS, fünf RPCs, neues `create_event`, Exclusion-Constraint, Sperrreihenfolge laut Review F-35) und der Dateien zu Login/Rechten steht aus (Review-Protokoll, `specs/F-33/review.md` … `F-50/review.md`) | Testen, Implementierung, Architektur | Review durchführen und vermerken; bei E-8 je Story-Commit (Diff > 7.000 Zeilen) |
| A12 | Startanleitung nicht von einer Person außerhalb des Teams ausprobiert (Checkliste `docs/abgabe.md`) | Lauffähige Software | ausprobieren lassen, Ergebnis vermerken |
| A13 | **F-12 AK1/AK2 Wortlaut** weicht von der Umsetzung ab (Termin „Do, 26.11., 18:00–20:00 Uhr · 2 Std.“ ohne Jahr; Alter ohne „(Wunsch des Organisators)“); F-13 AK2-Hinweis und AK4 ohne Test; F-22 AK4 ohne Paralleltest | Anforderungen, Testen | AK anpassen oder Umsetzung/Tests nachziehen; bis dahin bleiben die drei Stories „teilweise“ |
| A14 | **Migrationen `0003` und `0004` live einspielen und Supabase-Modus des Hallenpilots testen.** `0003_venue_booking_pilot.sql` und `0004_venue_equipment.sql` (F-43 Ausstattung, Testfall F-43 M3) sind nicht auf der Live-Datenbank angewendet und auf keiner Datenbank ausgeführt; die 9 manuellen Supabase-Testfälle der Specs (F-33 M1/M2, F-34 M1, F-35 M1/M2, F-43 M1/M2, F-49 M1, F-50 M1) sind offen; F-35 AK5 (Exclusion-Constraint) ungeprüft. Ebenso nicht angewendet ist `0006_no_overlapping_participation.sql` (F-53): offen sind die manuellen Fälle F-53 M1 (zwei gleichzeitige Beitritte) und M2 sowie die negativen Fälle N1–N10; bis dahin gilt die Überschneidungsregel nur im Demo-Modus. Ebenso nicht angewendet ist `0007_custom_sport.sql` (F-51): offen sind der manuelle Fall F-51 M1 und die negativen Fälle N1–N8; bis dahin lehnt die Live-Datenbank eigene Sportarten ab, der Code sollte erst nach `0007` bereitgestellt werden. **Reihenfolge: erst Migration, dann Code deployen** – der Code liest `events.booking_id`, ohne `0003` lädt die Live-App im Supabase-Modus keine Treffen mehr (Review F-50). Danach `seed.sql` (Testhallen setzen `0003` voraus). `btree_gist` beim Anwenden prüfen | Implementierung, Testen, Installation, Architektur, Anforderungen (E-8 bleibt sonst „teilweise“) | nach A11 einspielen, Seed ausführen, Testfälle durchführen und in `abgabe/testing.md` 3.1 eintragen; Kopfkommentar der Migration mit Datum aktualisieren; `supabase/README.md` um `0002`/`0003` ergänzen |
| A15 | **Testhallen ohne Betreiberkonto:** Seed-Testhallen haben `operator_id` NULL; im Supabase-Modus bleiben Anfragen an sie für immer „Angefragt“, die Betreiberseite (F-35) ist dort ohne Zuordnung nicht vorführbar. Im Demo-Modus übernimmt die Demo-Betreiberin „Nora“ | Testen (F-35 M2), Nutzertest A6b, Präsentation | vor Vorführung bzw. Test einem Testkonto per SQL eine Testhalle zuordnen (Beispiel im Kommentar von `supabase/seed.sql`) oder Halle mit Testkonto neu anlegen; nach Tests Anfragen stornieren |
| A16 | **Nutzertest A6 im Hallenpilot:** In der Live-App erst nach A14 möglich; sonst im lokalen Demo-Modus oder streichen | Testen, Feedback | vor P6 entscheiden und im Protokoll vermerken (`docs/testing/nutzertest-plan.md`, Abschnitt 4) |
| A17 | **Ortssuche F-52 (Mensch):** (1) manueller Fall M1 mit echtem Nominatim-Dienst durchführen (`specs/F-52/spec.md`); (2) vor dem Betrieb mit echten Personen die Datenschutzerklärung (F-45) um Nominatim/OpenStreetMap Foundation ergänzen oder die Suche mit `NEXT_PUBLIC_PLACE_SEARCH=off` ausliefern (SEC-01); (3) `NEXT_PUBLIC_PLACE_SEARCH` mit Kommentar in `.env.example` eintragen (Agenten schreiben keine `.env`-Dateien); (4) Datenweitergabe an die OSMF selbst lesen (ADR-0014) | Anforderungen, Implementierung, Testen | Punkte erledigen, Ergebnis in `docs/tech-debt.md` und `specs/F-52/log.md` vermerken |

## B. Inhaltliche Lücken je Dokument

| Dokument | Lücke |
| --- | --- |
| Anforderungen | Specs nur für F-01, F-22, F-33 bis F-35, F-37, F-39 (Fassung 2), F-40, F-42, F-43, F-49, F-50, F-51, F-52 und F-53 (F-38 und F-41 ohne Spec); Release 1: 11 umgesetzt, 3 teilweise (F-12, F-13, F-22, siehe A13); E-8: 6 Stories teilweise (A14); F-53 teilweise (Migration 0006, A14); F-51 teilweise (Migration 0007, A14); Hochstufung E-8 ohne Nutzerevidenz (ADR-0011), Prüfung im Nutzertest; `docs/requirements/traceability.md` noch ohne Hochstufung; offene Entscheidungen Passwortlänge 8/12 (F04), Messdefinition NFR-2; `docs/traceability.md` (aus `make trace`) liegt nicht im Repo. Erledigt: Backlog-Status nach Endlauf, F-32 AK1 mit tatsächlichem Bannertext, E-8 in `abgabe/requirements.md` (07.12.2026) |
| Architektur und Entwurf | ~~kein Aktivitätsdiagramm~~ erledigt 07.12.2026 (D-3); E-8-Diagramme D-13 … D-16 übernommen (07.12.2026); neu sichtbar: Paketzyklus `hooks` ↔ `components/app` ohne ADR (D-2) und Paketzyklus `lib/events` ↔ `lib/venues` (in `docs/tech-debt.md`, ohne ADR); ADR-0011/0012 ohne Literatur; Supabase-Region und Vercel-Branch nicht belegt (D-12); Literatur für ADR-0002, 0007, 0008, 0009, 0010 fehlt; neue npm-Abhängigkeiten ohne ADR; REV-10 (öffentliche `organizer_id`) ohne Entscheidung. Erledigt: Klassendiagramm, Ordnerstruktur, Bausteine, Tabelle „Anforderung → Realisierung“ an den Code (`004a9fa`) angeglichen |
| Implementierung | `docs/tech-debt.md` enthält 29 Einträge (Stand 08.12.2026); die Befunde REV-02, -09, -10, -13, -14 sind dort nicht eingetragen (in `abgabe/implementation.md` Abschnitt 6 vollständig aufgelistet, Entscheidung offen); kein Branch/PR je Story nachweisbar (Release 1 direkt auf `develop`, E-8 auf einem Branch je Epic mit Merge `7685d8a`, ohne PR); `ded1894` (BUG-04) Test und Code in einem Commit; F-33/F-34 gemeinsamer Test- und Umsetzungs-Commit |
| Lauffähige Software | ob Vercel von `main` oder `develop` baut, ist nicht dokumentiert; Produktion wird nach diesem Stand neu bereitgestellt (Orchestrator) – erst nach Migration `0003` (A14); ob die Live-App den E-8-Code schon enthält, ist nicht geprüft |
| Testen | CI ohne E2E und ohne Supabase-Integration (Abbildung T-2), Nachweis grüner CI-Läufe offen; letzter Lauf am 08.12.2026 im Abgabedokument (Vitest 817/2, Playwright 280/2; Coverage `src/lib` 94,96 % Zeilen noch vom 07.12.2026 auf `7685d8a`, nicht neu gemessen); `docs/testing/testfaelle.md` und `testbericht.md` enthalten F-31/E-8 nicht; 9 manuelle Supabase-Testfälle E-8 offen (A14), keine Supabase-Integrationstests für E-8; kein automatischer Paralleltest (NFR-5); Supabase-Integration nicht in CI (REV-02, von Hand 285/285); Mutation Score nicht verwertbar (Linux-Lauf offen); keine `specs/F-XX/review.md`; ISTQB-Quelle ohne Version. Erledigt: Endlauf auf dem Abgabestand (Vitest 283/2, Playwright 117/1, tsc 0, ESLint 0), Fehlerprotokoll 4/4 behoben, zweite SE-Eval-Messung |
| Management | Statistik am 08.12.2026 aus `make stats` und `make board` übernommen (227 Commits, 11 Issues, 12 Pull Requests); SE-Eval-Messung nach E-8 fehlt; Vergleich mit Scrum und Wasserfall als Entwurf ergänzt (07.12.2026, vom Team zu bestätigen); Vertretung in der Rollentabelle offen; Sprints geplant/erreicht nicht dokumentiert; Termin P4 fehlt (P6 09.12., P7 16.12. eingetragen); Literatur zu den Alternativen (Scrum Guide 2020, Royce 1970) vom Team zu prüfen; „Quelle offen“ bei mehreren Praktiken; alle 55 Agenten-Commits über ein Git-Konto an einem Tag – Beiträge der anderen Personen müssen anders belegt werden (Zeiterfassung, Board) |
| Feedback | Nutzertest P6 (R5) ohne Ergebnis, inklusive A6 (Hallenanfrage); FB-28 bleibt offen (keine reale Betreiberin, H-3b offen); Register `docs/feedback.md` nach E-8 nicht nachgezogen (Konsequenzen FB-07/-17/-28/-39 durch ADR-0011 überholt, Umsetzung FB-24 – FB-28 noch „offen“); Bewertung von FB-58/F-31 nach den Startseiten-Commits nicht im Register nachgezogen; Wirkungsbelege aus dem Prototyp (`FEEDBACK-01.md`, `LANDINGPAGE.md`, `Interviews/04_Interviewauswertung_und_Einfluss.md`) liegen nicht im Repository; Freigabe der Konsequenzen offen |

## C. Hallen-Buchungspilot (E-8) – nachgezogen am 07.12.2026

Der Hallenpilot (F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50) ist mit `7685d8a` in `develop` gemergt. Alle Markierungen `<!-- TODO E-8 … -->` sind
ersetzt (Prüfung: `grep -n "TODO E-8" abgabe/*.md docs/testing/*.md docs/feedback/*.md` findet nur noch diese Datei):

| Datei | Was nachgezogen wurde |
| --- | --- |
| `abgabe/requirements.md` | Abbildung A-1 (F-35, F-40, F-42, F-43, F-49, F-50, Akteur Betreiber als Mitglied, «extend» F-50), Abschnitt E-8 aus dem Backlog mit Hochstufung (ADR-0011), 6.2 NFR-6/NFR-7, 7.2, 7.3, 8 (Traceability FB → Story), 9, 10, Anhang A |
| `abgabe/design.md` | D-1, D-2, D-12, Ordnerstruktur, Schnittstelle `VenueRepository`; neu D-13 (Sequenz Anfrage → Bestätigung), D-14 (Zustand Anfrage), D-15 (Klassen), D-16 (ER); RLS 7.2; neu 7.3 Doppelbuchungsschutz und Datenschutz; ADR-0011/0012; Abschnitte 9, 11, 12, 13 |
| `abgabe/implementation.md` | neue Ordner, 2.1 Migration `0003` (nicht live, Review offen), Größe neu gezählt, Story-Reviews, `docs/tech-debt.md`, Branch des Epics |
| `abgabe/testing.md` | Endlauf auf `7685d8a` (4.2), Zahlen je Ebene, Coverage, 2.6 E-8-Akzeptanztests, 3.1 manuelle Supabase-Testfälle (offen), Aufgabe A6 |
| `abgabe/management.md` | Zeitplan und Gantt M-2 mit Zeitraum aus `git log`, Statistik neu gezählt, Risiko E-8, Einhaltung der Praktiken |
| `abgabe/feedback.md` | R5 und A6, Konsequenzen FB-24 – FB-27, FB-28 bleibt offen, Register-Nachtrag, H-3b |
| `abgabe/installation.md` | Rundgang Hallenpilot im Demo-Modus, Migrationsreihenfolge, „erst Migration, dann Code“, Testzahlen |
| `docs/testing/nutzertest-plan.md`, `docs/feedback/vorlage-nutzertest-protokoll.md` | Testhalle mit Daten und Weg, Voraussetzung Migration, Aufgabe A6 und optional A6b, Beobachtungspunkte |

## D. Hinweise zur PDF-Erzeugung

- Erzeugen: `node abgabe/build_pdfs.mjs` im Projektordner (braucht Netz für `marked@12.0.2` und `mermaid@10.9.1` von
  cdn.jsdelivr.net sowie `npx playwright install chromium`).
- Ausgabe: `abgabe/pdf/` – `Julien_requirements.pdf`, `Renat_design.pdf`, `Paulo_implementation/` (PDF, `REPOSITORY.txt`,
  Quellcode-Archiv des committeten Stands), `Paulo_installation.pdf`, `Niklas_testing.pdf`, `Niklas_testing/`
  (Testcode-Archiv), `Niklas_management.pdf`, `Julien_feedback.pdf`, `LINKS.txt`. Diagramme zusätzlich als SVG in
  `abgabe/diagramme/`.
- Die Abschnitte, die wörtlich aus `docs/` übernommen sind (Backlog, Architektur, Teststrategie, Testfälle, Review,
  Feedback-Register), wurden beim Erstellen eingefügt. Ändern sich die Quellen, müssen diese Abschnitte in den
  Markdown-Dateien von Hand nachgezogen werden.
- Zahlen (Tests, Commits) beziehen sich auf den Lauf vom 08.12.2026 (Vitest 817/2, Playwright 280/2, Statistik 227 Commits); die Coverage stammt vom 07.12.2026 auf Commit `7685d8a` (Hallenpilot gemergt;
  `make check`, `make coverage`, `npx playwright test`, `git log`). Ändert sich danach Code, Endlauf und Zählungen vor der
  Abgabe wiederholen. Historische Zahlen zu `004a9fa` stehen als Vergleich daneben.
- Diagramme (Stand 07.12.2026): Anforderungen 1 (A-1), Architektur 16 (D-1 … D-16), Testen 2 (T-1, T-2), Management 2
  (M-1, M-2). Mermaid kennt keine Use-Case-, Paket-, Aktivitäts- und Verteilungsdiagramme; sie sind als Flowchart
  nachgebildet, die Abbildungsregel steht jeweils unter dem Diagramm. Die SVG-Dateien in `abgabe/diagramme/` sind nach
  Reihenfolge im Dokument nummeriert; durch die neuen E-8-Abbildungen haben sich die Nummern in `design-*.svg` verschoben.

## F. Abweichungen der Umsetzung von den AKs (Abgleich 07.12.2026, ADR-0013)

Beim Merge von `origin/develop` gilt Renats Backlog-Gliederung (E-7/E-8, 06.12.2026). Die im Hallenpilot gebaute Umsetzung
wurde den AKs zugeordnet; die Pilot-IDs sind umgezogen (F-36 → F-42/F-43, F-37 → F-49, F-38 → F-50, F-35 AK5 → F-40 AK2;
Tabelle in `docs/decisions/0013-id-abgleich-hallenpilot.md`). Korrigiert wurde nur F-42 AK4 (keine Selbstvergabe der
Betreiberrolle). Alle anderen Abweichungen sind dokumentiert, nicht umgebaut; Details im Status je Story in `docs/backlog.md`.

| Story | Abweichung von Renats AKs | Zu entscheiden |
| --- | --- | --- |
| F-33 | AK1: Tests nutzen den 10.12.2026 statt des 05.12.2026 (lag vor dem Umsetzungstag) | – |
| F-35 | AK2 Ablehnen ohne Grund; AK3 (Grund Pflicht) fehlt; AK4 „Bestätigen“ nicht vorab gesperrt, Meldung erst beim Versuch; AK5 nur Exclusion-Constraint, manueller Test nicht ausgeführt; AK6 „Storniert“ statt „Anfrage wurde zurückgezogen“ | Ablehnungsgrund bauen? |
| F-37 | AK1 zwei statt drei Testhallen, Adresse statt Stadtteil, „25 € / Std.“ statt „ab 25 €“; AK3 Kennzeichnung nicht wörtlich; AK4, AK5, AK6 ohne Test | Testdaten oder AKs anpassen |
| F-38 | offen (kein Filter) | – |
| F-39 | Fassung 2 (kompakte Hallenseite, AK6–AK11) mit Spec, Review und Tests umgesetzt; Mindestdauer, Mindestpreis (AK1) und „Preis auf Anfrage“ (AK4) fehlen; Kartenausschnitt mit echter Karte nur von Hand geprüft, Mausrad (M1) und Test für `venue-location-canvas.tsx` offen (REV-06) | Mausrad von Hand prüfen; AK1/AK4 mit neuen Feldern in F-43 |
| F-40 | „Stornieren“/„Storniert“ statt „Zurückziehen“/„Zurückgezogen“; kein Ablehnungsgrund (AK1); AK3 nicht erfüllt: bestätigte Buchungen lassen sich stornieren (Pilotentscheidung, SM-R29); AK4 nur manuell; AK5 ohne Test | Stornieren bestätigter Buchungen streichen? |
| F-41 | offen | – |
| F-42 | AK1 Einstieg „Betreiberbereich“ im Profil statt Menü „Mein Betrieb“, Route `/betreiber` statt `/betrieb`, Demo-Betreiberin „Nora“; AK3 nur manuell; AK4 seit `de30622` erfüllt (im Demo-Modus Umschalter „Demo: als Betreiber ansehen“) | Route und Menüpunkt |
| F-43 | Meldungen je Feld statt „Pflichtfeld“ (AK2–AK4); Öffnungszeiten als Zeitfenster je Wochentag; Mindestdauer fehlt (Ausstattung seit Fassung 2 vom 08.12.2026); AK6 gegen die Datenbank nur manuell | – |
| F-49 | neu (vorher Pilot-F-37), keine Entsprechung in Renats Gliederung; zeigt nur die aus Anfragen abgeleitete Belegung, keine Pflege (passt zu FB-28 bei F-43: „keine Belegung pflegen“) | Story behalten? |
| F-50 | neu (vorher Pilot-F-38), keine Entsprechung in Renats Gliederung; Priorität Could | Story behalten? |

## E. Lücken je Dokument (aus den Abgabedokumenten hierher verschoben)

Diese Abschnitte standen bis zum 07.12.2026 am Ende der Abgabedokumente (Stand nach dem Merge des Hallenpilots). Interne
Arbeitsnotizen gehören nicht in die Abgabe; Lücken werden ab jetzt nur hier gepflegt.

### requirements

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Belege für Erhebung | genaue Gesprächsdaten der Interviews INT-01 – INT-04 und der Feedbackrunde; Widerspruch zwischen Originalvermerk „KI-Simulation“ und Teamentscheidung | Gesprächsdaten, Form (persönlich/online) und Bestätigung je Interview; Erklärung zum Vermerk |
| Belege für Validierung | Nutzertest (NFR-1, H-2) nicht durchgeführt; alle Feedback-Konsequenzen nur „Vorschlag“ | Nutzertest P6 durchführen und dokumentieren; Konsequenzen entscheiden |
| Detailgrad | Specs nur für F-01 und F-22; übrige Stories nur im Backlog ohne Szenario | Specs für alle Release-1-Stories oder Hinweis, dass das Backlog als Spec dient |
| Freigaben | Vision, Backlog, Specs „Freigabe offen“ | Freigaben mit Datum und Name eintragen |
| Konsistenz | erledigt: Backlog-Status nach Endlauf gesetzt. Offen: F-12 AK1/AK2 Wortlaut weicht von der Umsetzung ab (Termin ohne Jahr, Alter ohne „Wunsch des Organisators“) | Team entscheidet: AK anpassen oder Umsetzung nachziehen |
| Offene Entscheidungen | Passwortlänge 8 oder 12 (F04), Messdefinition NFR-2 | Teamentscheidung |
| Begründung E-8 | Hochstufung des Hallenpilots (ADR-0011) beruht auf einer Teamentscheidung, nicht auf Nutzerevidenz; ADR-0011 „angenommen“, Bestätigung des Dokuments offen; Register-Konsequenzen FB-07/-17/-28/-39 und `docs/requirements/traceability.md` noch auf altem Stand | Nutzertest P6/P7 zur Hallenanfrage auswerten; ADR-0011 bestätigen; Register und Traceability nachziehen |
| Prüfung E-8 im Supabase-Modus | Migration `0003` nicht auf der Live-Datenbank, 9 manuelle Supabase-Testfälle der Specs offen | Migration nach menschlichem Review einspielen, Testfälle durchführen (siehe `abgabe/LUECKEN.md`, A14) |

### design

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Detailentwurf der Oberfläche | keine Diagramme für die React-Komponenten (Sheet, Karte, Assistent) | bei Bedarf Komponentendiagramm der Oberfläche |
| Aktivitätsdiagramm | erledigt am 07.12.2026 (Abbildung D-3, „Treffen finden und beitreten“) | – |
| Paketzyklus `hooks` ↔ `components/app` | in Abbildung D-2 sichtbar, in keiner Entscheidungsnotiz beschrieben | bewusst entscheiden (ADR) oder `app-services` in eigenes Paket verschieben |
| Begründung aller Entscheidungen | alle ADRs „vorgeschlagen“, Freigabe offen; ADR-0003 verlangt ausdrücklich eine Freigabe der Abhängigkeitsrichtung; für ADR-0002/0007/0008/0009 keine Literaturquelle; neue npm-Abhängigkeiten ohne Notiz | Freigaben eintragen; Quellen ergänzen oder „Quelle offen“ begründen |
| Architekturtreiber | Treiber im Dokument noch als „Annahmen des architect“ markiert, obwohl die Vision inzwischen vorliegt | mit `docs/vision.md` abgleichen |
| Menschliches Review | Migrationen `0001`/`0002` und Anmelde-/Datenzugriffsdateien laut Review-Protokoll noch nicht von einem Menschen gelesen | Review durchführen und vermerken |
| Offene Entwurfsbefunde | REV-10 (`organizer_id` öffentlich lesbar, Entscheidung offen), REV-13 (Zeilentypen ohne Laufzeitprüfung) | ADR schreiben bzw. generierte Typen nutzen |
| Hallenpilot E-8 | Migration `0003` nicht live angewendet und nicht menschlich gelesen; Netze 2 und 3 des Doppelbuchungsschutzes und die RLS ungetestet; Paketzyklus `lib/events` ↔ `lib/venues`; ADR-0011 nur „angenommen“, ADR-0012 „vorgeschlagen“, beide ohne Literatur | Review und Einspielen der Migration, manuelle Supabase-Testfälle, Zyklus auflösen oder entscheiden, ADRs bestätigen |

### implementation

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Übereinstimmung mit der Architektur | 5 Befunde offen (REV-02, -09, -10, -13, -14); menschliches Review von Migration und Auth-Dateien steht aus | Befunde beheben oder als technische Schuld eintragen; Review vermerken |
| Technische Schulden | `docs/tech-debt.md` enthält nur die vier E-8-Einträge; REV-02/-09/-10/-13/-14 fehlen dort | Vorschläge aus dem Review eintragen und entscheiden |
| Begründete Standards | einige Quellen „offen“ (`docs/management/praktiken.md`, Review-Leitfaden zur Größenbegrenzung) | Quellen prüfen und ergänzen |
| Projektstruktur | `docs/architecture.md` nennt noch `repository-factory`, `auth-gateway (geplant)` | Ordnerstruktur in der Architektur aktualisieren |
| Konfigurationsmanagement | Arbeit lief am 23.11.2026 auf `develop` in Einzelcommits; E-8 am 07.12.2026 auf einem Branch je Epic mit Merge-Commit, aber ohne Pull Request und nicht je Story | erklären oder Branch/PR je Story nachweisen |
| Datenbank E-8 | Migration `0003` nicht live angewendet, menschliches Review offen, keine Supabase-Integrationstests für E-8 | Review, dann erst Migration, dann Code bereitstellen; manuelle Supabase-Testfälle der Specs durchführen |

### installation

- Die Startanleitung wurde noch nicht von einer Person außerhalb des Teams ausprobiert (Checkliste in `docs/abgabe.md`).
- Ob Vercel automatisch bei Merge auf `main` baut oder vom Branch `develop`, ist im Repository nicht dokumentiert.
- Migration `0003` (Hallenpilot) ist nicht auf der Live-Datenbank angewendet und nicht menschlich gelesen; `supabase/README.md`
  beschreibt `0002` und `0003` noch nicht. Ob die Live-App den E-8-Code enthält, ist nicht geprüft.

### testing

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Nutzertests | kein Test mit echten Personen; Plan, Protokollvorlage und leere Ergebnistabellen liegen vor (07.12.2026) | Nutzertest P6 mit 5 Personen durchführen, Protokolle in `docs/feedback/roh/`, Tabellen in 8.2 füllen |
| CI-Umfang | E2E und Supabase-Integration nicht in `.github/workflows/ci.yml` (Abbildung T-2) | E2E in die CI aufnehmen oder Begründung; Nachweis grüner CI-Läufe (Actions) |
| Fehlerbeschreibungen im Board | Bug-Tickets im Projekt-Board nicht verlinkt | Board-Link und Tickets zu BUG-01 … BUG-04 |
| Reviews je Story | `specs/F-XX/review.md` nur für F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 (Agenten-Review); für Release 1 nur das Gesamt-Review; menschliches Review der Migrationen `0001` – `0003` offen | Story-Reviews bzw. Pull-Request-Reviews nachweisen; Migrationen von einem Menschen lesen lassen |
| Qualität über die Zeit | zwei SE-Eval-Messungen (`8e4f171`, `004a9fa`); Mutation Score nur in der ersten, dort unbrauchbar | Mutation unter Linux/CI messen; weitere Messpunkte je Epic |
| Paralleltest NFR-5 | kein automatischer Test auf den letzten Platz | Paralleltest gegen Supabase oder dokumentierter `psql`-Test (Anleitung in `supabase/README.md`) |
| Offene Review-Befunde | REV-02 (Supabase-Tests nicht in CI), REV-09, REV-10, REV-13, REV-14 | beheben oder in `docs/tech-debt.md` eintragen |
| Hallenpilot E-8 in der echten DB | Migration `0003` nicht angewendet; 9 manuelle Supabase-Testfälle offen (3.1, u. a. F-33 M1/M2, F-35 M1 Exclusion-Constraint); keine Supabase-Integrationstests für E-8 | nach menschlichem Review Migration einspielen, Testfälle durchführen und Ergebnis eintragen; Integrationstests ergänzen |
| Katalog und Testbericht | `docs/testing/testfaelle.md` und `docs/testing/testbericht.md` ohne die Tests seit `004a9fa` (F-31, E-8) | Katalog und Bericht auf `7685d8a` nachziehen |
| Quellen | ISTQB-Lehrplan ohne Version und Seite | Quelle belegen |

### management

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Werkzeuge | Link und Einladung zum Projekt-Board | Board-Link eintragen, Einladung an die Lehrenden verschicken |
| Statistik: Aufwand | Zeiterfassung leer | echte Stunden je Person und Tätigkeit nachtragen (nur tatsächliche Werte), danach `make stats` |
| Stetiger Fortschritt | Commits nur an drei Tagen (10.11., 23.11., 07.12.2026), fast alle über ein Konto; Sprints nicht dokumentiert | Sprints/Iterationen mit geplant/erreicht (z. B. aus dem Board) beschreiben; Beiträge je Person erläutern |
| Reflexion | keine Retrospektive in `docs/management/retros/`; `probleme.md` leer; Gliederung mit Leitfragen liegt vor (Abschnitt 7) | Retros zu den bisherigen Iterationen und P7-Reflexion schreiben (`/retro`), Antworten in 7.1–7.5 eintragen |
| Begründetes Modell | erledigt: Vergleich mit Scrum und Wasserfall (1.3) als Entwurf, vom Team zu bestätigen; offen: Vertretung in der Rollentabelle | Vergleich bestätigen; Vertretung festlegen; in `docs/management/praktiken.md` übernehmen |
| Praktiken sichtbar eingehalten | kein Branch/PR je Story nachweisbar; E-8 auf einem Branch je Epic mit Merge-Commit, aber ohne PR | erklären oder künftig einhalten |
| Literatur | mehrere „Quelle offen“ | Quellen ergänzen und prüfen |
| Termine | erledigt: P6 09.12.2026, P7 16.12.2026; offen: Datum P4 | Datum P4 aus dem Kursplan eintragen |

### feedback

| Was fehlt | Was das Team nachliefern muss |
| --- | --- |
| Feedback zur lauffähigen Software (Release 1) | Nutzertest P6 läuft; Protokolle in `docs/feedback/roh/`, `/feedback`, Tabellen in 7.1 und 2.1 (R5) füllen |
| Verifizierte Gesprächsdaten der Interviews INT-01 – INT-04 und der Feedbackrunde (Datum, Form, Dauer) | Daten nachtragen; Widerspruch zum Originalvermerk „KI-Simulation“ erklären und belegen |
| Entschiedene Konsequenzen | alle 58 Einträge stehen auf „Vorschlag“; Team entscheidet und setzt Status „entschieden“/„umgesetzt“ |
| Register nach E-8 | Konsequenzen FB-07, FB-17, FB-28, FB-39 durch ADR-0011 überholt, Spalte „Umsetzung“ für FB-24 – FB-28 noch „offen“; Register in `docs/feedback.md` nachziehen (Rolle analyst) |
| Evidenz für den Hallenpilot | FB-28 offen: keine reale Betreiberin hat zugesagt; Nutzertest A6 und, wenn möglich, Gespräch mit einer realen Betreiberin auswerten |
| Wirkung in Prototyp-Dokumenten (`FEEDBACK-01.md`, `LANDINGPAGE.md`, `Interviews/04_Interviewauswertung_und_Einfluss.md`) | liegen nicht im Repository; bei Bedarf als Anhang beilegen |

