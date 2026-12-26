# Lücken für die Abgabe

Zuletzt abgeglichen: `a99f8ad` · 26.12.2026 (Aufgabe A-09). Diese Liste ist intern und wird nicht abgegeben (`docs/abgabe.md`).
Was hier steht, wird in den Dokumenten nicht geschönt. Das Team liefert es nach oder streicht die Aussage.

## A. Nur das Team

| # | Was fehlt | Betrifft | Was zu tun ist |
| --- | --- | --- | --- |
| A1 | Nutzertests mit 4 weiteren Personen; bisher 1 von 5. Nicht getestet sind Registrierung, Handy und Hallenanfrage | Testen, Feedback, Anforderungen (NFR-1, H-2) | Personen testen, Protokolle ablegen |
| A2 | Feedback zur gehosteten Version; Runde 1 lief auf der lokalen Version | Feedback | Runde mit der Live-App durchführen |
| A3 | Interviews INT-01 bis INT-04 und Feedbackrunde: Datum, Form und Dauer der Gespräche | Anforderungen, Feedback | Angaben nachtragen |
| A4 | Interviews: Widerspruch zwischen dem Vermerk „KI-Simulation“ in den Originaldateien und der Teamentscheidung vom 23.11.2026 | Anforderungen, Feedback | Entscheidung belegen oder Einordnung ändern |
| A5 | Projekt-Board: kein Link, keine Einladung an die Lehrenden | Management, Testen | Link eintragen, Einladung verschicken |
| A6 | Zeiterfassung, Autorenanteile und Reflexion; Entwürfe liegen beim Team | Management, alle Deckblätter (`abgabe/meta.json`) | prüfen, nur echte Angaben eintragen, danach `make stats` |
| A7 | Freigaben von Vision, Architektur, Backlog und Specs. Die Entscheidungsnotizen sind seit dem 26.12.2026 angenommen | alle | Datum und Name eintragen |
| A8 | Menschliches Lesen der Migrationen `0001` bis `0010`, der Dateien zu Login und Rechten, der Stripe-Routen und der Datenschutzerklärung | Design, Testen | lesen und in den Reviews vermerken |
| A9 | Startanleitung von einer Person außerhalb des Teams ausprobieren | Installation | Ergebnis vermerken |
| A10 | Die gehostete Version zeigt nicht den Stand von `main`: `/impressum` und `/datenschutz` liefern 404 (26.12.2026). Auf GitHub ist keine Verbindung zu Vercel sichtbar | Lauffähige Software | in Vercel das Repository verbinden, `main` als Produktions-Branch wählen, neu bereitstellen |
| A11 | Abgabetermin: Die Kursbeschreibung nennt den 16.12.2026 | alle | mit dem Lehrenden klären |
| A12 | Impressum ohne Anschrift und E-Mail (Teamentscheidung vom 26.12.2026) | F-44 | mit der Hochschule klären, ob das genügt |
| A13 | Entscheidung zu REV-10: Gäste können die Kennung des Organisators lesen | Design, Implementierung | hinnehmen oder Migration beauftragen |
| A14 | Reale Hallenbetreiber haben nicht zugesagt (FB-28, H-3b offen) | Feedback, Anforderungen | Gespräch führen oder als offen stehen lassen |
| A15 | Eintrag `NEXT_PUBLIC_PLACE_SEARCH` in `.env.example`; Fall M1 der Ortssuche mit dem echten Dienst | F-52 | eintragen und von Hand testen |

## B. Noch zu tun

| # | Was fehlt | Betrifft | Was zu tun ist |
| --- | --- | --- | --- |
| B1 | Automatische Integrationstests gegen Supabase ab Migration `0003`; negative Fälle zu F-51 und F-53 | Testen | Testdatenbank für die CI oder lokaler Lauf mit Protokoll |
| B2 | E2E laufen nicht in der CI; Gründe und Risiko stehen im Dokument „Testen“ | Testen | eigener CI-Job, zuerst ohne den Merge zu blockieren |
| B3 | SE-Eval-Messung nach dem Hallenpilot; Mutationstest unter Linux | Testen, Management | Messung wiederholen oder als Grenze stehen lassen |
| B4 | Messdefinition zu NFR-2 (höchstens 6 Eingabeschritte) | Anforderungen | festlegen, was als Schritt zählt |
| B5 | ISTQB-Lehrplan ohne Version; ADR-0009 und ADR-0011 ohne Literatur (eigene Abwägungen); neue Quellen in den Praktiken hat noch niemand aus dem Team gelesen | alle | lesen oder „offen“ stehen lassen |
| B6 | Paketzyklen ohne Entscheidungsnotiz: `hooks` und `components/app`; `lib/events`, `lib/venues` und `lib/payments` | Design | Notiz schreiben oder Zyklus auflösen |
| B7 | Ticket #70 (Impressum und Datenschutz) ist offen, bis ein Mensch den Datenschutztext gelesen hat | Testen | lesen, dann schließen |
| B8 | Zum Schluss, wenn A6 eingetragen ist: Statistik und PDFs neu erzeugen | alle | `make stats`, `make pdf` |

Abweichungen der Umsetzung von den Akzeptanzkriterien stehen im Backlog beim Status der Story. Technische Schulden stehen in
`docs/tech-debt.md`.

## C. Erledigt oder entschieden

- **26.12.2026, Teamentscheidungen:** kein Ablehnungsgrund (F-35, F-40, F-41), Stornieren bestätigter Buchungen erlaubt (F-40),
  Mindestlänge des Passworts 8 Zeichen, Datum von Präsentation 4 und Vertretung je Rolle werden nicht weiter verfolgt.
- **26.12.2026, Datenbank:** Migrationen `0001` bis `0010` live angewendet, BUG-11 live korrigiert, Seed neu eingespielt, Regeln und
  gleichzeitige Zugriffe lokal geprüft (`docs/testing/supabase-pruefung.md`).
- **26.12.2026, Betreiberbereich und Bild-Upload:** im Demo-Modus von Hand durchgespielt. In der Live-App testen wir sie nicht mit einem
  echten Konto (Teamentscheidung).
- **26.12.2026, Dokumente:** Iterationen, Verteilung der Beiträge, technische Schulden (REV-09), Architektur und Begründung zu E2E in der CI.
- **26.12.2026, Abschlussprüfung (A-09):** Stories F-54 bis F-83 beschrieben, Status aller Stories nach einem Maßstab geprüft, Test zu F-35 AK6,
  Coverage und E2E neu gemessen, Pull Requests #74 bis #77 gemergt.
- **Früher:** Hauptverantwortliche je Dokument (07.12.2026), Aktivitätsdiagramm (07.12.2026), F-12, F-13 und F-22 umgesetzt (26.12.2026).

## D. Hinweise zur PDF-Erzeugung

- `make pdf` ruft `abgabe/build_pdfs.mjs` auf. Das Skript braucht Netz und einmal `npx playwright install chromium`.
- Ausgabe: `abgabe/pdf/`, Diagramme als SVG in `abgabe/diagramme/`.
- Abschnitte, die wörtlich aus `docs/` stammen (Backlog, Architektur, Teststrategie, Diagramme, Feedback-Register), ziehen wir von Hand
  nach, wenn sich die Quelle ändert.
