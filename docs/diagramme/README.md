# Diagrammkatalog

Jedes Diagramm des Projekts steht genau einmal hier, als eigene Datei `<bereich>-<nr>-<kurzname>.md` mit Mermaid-Block.
Architektur, Abgabedokumente und Präsentationen verweisen auf diese Dateien oder übernehmen sie unverändert.
Gepflegt vom diagrammer (`/diagramme`, `/sync`), geprüft vom auditor (K2, K3). SVGs erzeugt `make diagrams` nach `svg/`.

Status: **fehlt** (noch nicht gezeichnet) · **übernehmen** (steht noch als Block in einem anderen Dokument) ·
**aktuell** (mit dem Code abgeglichen, Stand-Commit eingetragen) · **veraltet** (Quelle hat sich seit dem Stand geändert).

Grundlage der Liste: Aufgabenstellung (Abschnitte 3.1, 6.4, 7.2 und Rubrik „Architektur und Entwurf“). Dazu gehören
Use-Case-Diagramme je Bereich, Komponentendiagramm, Datenmodell, je Use Case ein Sequenz- oder Aktivitätsdiagramm und
Management-Grafiken zu Aufwand und Commits. Umgesetzte Use Cases haben ein Sequenzdiagramm mit den echten Bausteinen;
geplante ein Systemsequenzdiagramm (SportMate als ein Kasten), das nach der Umsetzung ersetzt wird.

## Anforderungen

| ID | Diagramm | Art | Status | Stand | Verwendet in |
| --- | --- | --- | --- | --- | --- |
| req-01 | Systemkontext: Akteure (Sportinteressierte, Organisator, Hallenbetreiber) und externe Systeme | Kontext (flowchart) | fehlt | | requirements 2, design 4 |
| req-02 | [Use Cases Konto, Einstieg und Bedienbarkeit (Epic 1, 9)](req-02-konto-einstieg.md) | Use Case | aktuell | 92d070d | requirements 6.2 |
| req-03 | [Use Cases Treffen finden (Epic 2, 3)](req-03-treffen-finden.md) | Use Case | aktuell | 92d070d | requirements 6.2 |
| req-04 | [Use Cases Treffen organisieren, Teilnahme, Benachrichtigungen (Epic 4–6)](req-04-treffen-organisieren.md) | Use Case | aktuell | 92d070d | requirements 6.2 |
| req-05 | [Use Cases Hallen finden, anfragen und entscheiden (Epic 7, 8; Hallenpilot teilweise umgesetzt)](req-05-hallen.md) | Use Case | aktuell | ADR-0013 (07.12.2026) | requirements 6.2 |

## Architektur und Entwurf

| ID | Diagramm | Art | Status | Stand | Verwendet in |
| --- | --- | --- | --- | --- | --- |
| design-01 | Schichten und Bausteine (High-Level-Struktur) | Komponenten | übernehmen (`docs/architecture.md` 4.1) | | design 4.1 |
| design-02 | Komponenten mit Schnittstellen und Konnektoren (EventRepository, AuthGateway, PlaceSearch, Supabase, OpenFreeMap, Nominatim) | Komponenten | fehlt | | design 4.2 |
| design-03 | Verteilung: Browser, Vercel, Supabase, OpenFreeMap, Nominatim | Verteilung | übernehmen (`docs/architecture.md` 8) | | design 8 |
| design-04 | [Sequenz: Treffen in der Liste finden und filtern (UC 2.1)](design-04-treffen-suchen.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-05 | [Sequenz: Treffen erstellen inkl. Prüfung je Schritt, Ortssuche und Datenbankfehler (UC 4.1)](design-05-treffen-erstellen.md) | Sequenz | aktuell | a0223a2 | design 5, requirements 6 |
| design-06 | [Sequenz: Beitreten inkl. Konkurrenzfall letzter Platz und Überschneidungsregel F-53 (UC 5.1)](design-06-teilnehmen.md) | Sequenz | aktuell | 3c7e88c | design 5, requirements 6 |
| design-07 | [Sequenz: Registrieren, Anmelden, Rücksprung zum Treffen (UC 1.1, 1.2)](design-07-anmelden.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-08 | [Sequenz: Teilnahme zurückziehen (UC 5.2)](design-08-zurueckziehen.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-09 | Aktivität: Treffen finden und beitreten (Nutzersicht mit Swimlanes) | Aktivität | fehlt | | design 5 |
| design-10 | Aktivität: Treffen erstellen (Assistent mit Schritten und Prüfungen) | Aktivität | fehlt | | design 5 |
| design-11 | Aktivität: Hallenanfrage bis Bestätigung durch Betreiber (geplant) | Aktivität | fehlt | | design 5 |
| design-12 | Zustände eines Treffens | Zustand | übernehmen (`docs/architecture.md` 5) | | design 5 |
| design-13 | Klassen der Kernlogik: events | Klassen | übernehmen (`docs/architecture.md` 6, aufteilen) | | design 6 |
| design-14 | Klassen des Datenzugriffs: data und auth | Klassen | übernehmen (`docs/architecture.md` 6, aufteilen) | | design 6 |
| design-15 | Datenmodell (aus `supabase/migrations/`) | ER | übernehmen (`docs/architecture.md` 7.1) | | design 7 |
| design-16 | [Sequenz: Treffendetails, Teilnehmerliste, unbekannter Link (UC 3.1, 3.2, 4.4)](design-16-treffendetails.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-17 | [Sequenz: Treffen absagen (UC 4.3)](design-17-treffen-absagen.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-18 | [Sequenz: Meine Treffen und Profilzähler (UC 5.3)](design-18-meine-treffen.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-19 | [Sequenz: Start, Demo-Modus und Einstieg von der Startseite (UC 9.1)](design-19-start-demo.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-20 | [Sequenz: Karte mit Gruppen, Auswahl und Offline-Ersatz (UC 2.2)](design-20-karte.md) | Sequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-21 | [Systemsequenz: Passwort zurücksetzen (UC 1.3, geplant)](design-21-passwort-zuruecksetzen.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-22 | [Systemsequenz: Profil pflegen (UC 1.4, geplant)](design-22-profil-pflegen.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-23 | [Systemsequenz: Konto löschen (UC 1.5, geplant)](design-23-konto-loeschen.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-24 | [Systemsequenz: Umkreissuche (UC 2.3, geplant)](design-24-umkreissuche.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-25 | [Systemsequenz: Treffen bearbeiten (UC 4.2, geplant)](design-25-treffen-bearbeiten.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-26 | [Systemsequenz: Hinweis bei Änderung oder Absage (UC 6.1, geplant)](design-26-hinweis-aenderung-absage.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-27 | [Systemsequenz: Hinweise an den Organisator (UC 6.2, geplant)](design-27-hinweis-organisator.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-28 | [Systemsequenz: Teilnehmende entfernen (UC 4.4, geplant)](design-28-teilnehmende-entfernen.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-29 | [Systemsequenz: Halle finden (UC 7.1, geplant)](design-29-halle-finden.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |
| design-30 | [Sequenz: Halle anfragen (UC 7.2; Pilot in develop, Fassung 2 auf Branch, nicht gemergt; Supabase-Weg nicht belegt)](design-30-halle-anfragen.md) | Sequenz | aktuell | 3c7e88c | design 5, requirements 6 |
| design-31 | [Sequenz: Anfrage verfolgen und stornieren (UC 7.3; Pilot in develop, Hinweis F-41 offen; Supabase-Weg nicht belegt)](design-31-anfrage-verfolgen.md) | Sequenz | aktuell | 3c7e88c | design 5, requirements 6 |
| design-32 | [Sequenz: Halle pflegen (UC 8.1; Pilot in develop, Ausstattung auf Branch, nicht gemergt; Supabase-Weg nicht belegt)](design-32-halle-pflegen.md) | Sequenz | aktuell | 3c7e88c | design 5, requirements 6 |
| design-33 | [Sequenz: Anfrage entscheiden (UC 8.2; Pilot in develop, Supabase-Weg nicht belegt)](design-33-anfrage-entscheiden.md) | Sequenz | aktuell | 3c7e88c | design 5, requirements 6 |
| design-34 | [Systemsequenz: Fehler, Laden, falsche Links (UC 9.2, geplant)](design-34-fehler-und-laden.md) | Systemsequenz | aktuell | 92d070d | design 5, requirements 6 |

## Testen

| ID | Diagramm | Art | Status | Stand | Verwendet in |
| --- | --- | --- | --- | --- | --- |
| test-01 | Testpyramide mit Anzahl Tests je Ebene (aus dem letzten Lauf) | flowchart oder xychart | fehlt | | testing 1 |
| test-02 | Ablauf Review und Fehlerverfolgung (Befund → Ticket → Behebung → Nachtest) | Aktivität | fehlt | | testing 5 |

## Management

| ID | Diagramm | Art | Status | Stand | Verwendet in |
| --- | --- | --- | --- | --- | --- |
| mgmt-01 | Entwicklungsprozess mit Agenten und Freigabepunkten | Aktivität | übernehmen (`docs/prozess.md`) | | management 3 |
| mgmt-02 | Projektplan P1–P7 und Sprints | Gantt | fehlt | | management 4 |
| mgmt-03 | Aufwand je Tätigkeit (aus `statistik.md`) | pie | fehlt, braucht Zeiterfassung | | management 8 |
| mgmt-04 | Aufwand je Person (aus `statistik.md`) | pie | fehlt, braucht Zeiterfassung | | management 8 |
| mgmt-05 | [Commits je Woche (aus `statistik.md`)](mgmt-05-commits-je-woche.md) | xychart | aktuell | a727900 | management 8 |
| mgmt-06 | [Codezuwachs über die Zeit (aus `statistik.md`)](mgmt-06-codezuwachs.md) | xychart | aktuell | a727900 | management 8 |
| mgmt-07 | Feedback → Story → Umsetzung (Traceability-Überblick) | flowchart | fehlt | | feedback 4, requirements 7 |
