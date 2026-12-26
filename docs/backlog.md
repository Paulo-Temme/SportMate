# Backlog

Status: offen · in Arbeit · teilweise · umgesetzt · entfernt (mit Datum und Grund). „umgesetzt“ nur, wenn jedes AK durch einen automatischen Test oder einen
dokumentierten bestandenen Handtest abgedeckt ist; „teilweise“ nennt den Grund: ein AK fehlt, weicht ab, ist ungeprüft oder lief nie mit dem echten Dienst. Jede Person hat höchstens eine Story "in Arbeit".
Quelle: Feedback-ID (`FB-03`), Hypothese (`H-1`), Ziel aus der Vision (`Z1`), Altanforderung aus `P3/traceability.csv`
(`DR-…`, `NFR-…`, `SM-R…`) oder "Annahme" (noch nicht mit echten Personen geprüft).
Priorität: MoSCoW (Must / Should / Could / Won't). Größe: S / M / L. Ticket: Nummer im Projekt-Board.
Release 1 = Umfang für Präsentation 5 (25.11.2026). Das Board zeigt den Fortschritt, diese Datei steuert die Agenten.
Stand: 26.12.2026, Freigabe durch das Team offen.

Gliederung am 06.12.2026 auf 9 Epics mit Teilzielen umgestellt (Hallen in E-7 und E-8 aufgeteilt, Einstieg in E-9); neu F-35 mit AKs und F-36 bis F-48; Priorität von F-33, F-34, F-35 angehoben (Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen).

Abgleich am 07.12.2026 (ADR-0013): Der parallel gebaute Hallenpilot (Merge `7685d8a`, ADR-0011, ADR-0012) hatte eigene IDs
F-36 bis F-38 vergeben. Diese Gliederung ist die verbindliche Basis; die Umsetzung ist ihren Stories zugeordnet:
altes F-36 „Betreiber bietet Halle an“ → F-42 (Rolle) und F-43 (Halle pflegen), Hallen in Entdecken → F-37/F-39,
„Meine Anfragen“ und Stornieren → F-40, altes F-37 „Belegungskalender“ → neu F-49, altes F-38 „Treffen an Hallenbuchung
koppeln“ → neu F-50. Commit-Nachrichten vor dem Abgleich nennen die alten IDs. Status der Hallen-Stories nach dem Abgleich
der Umsetzung mit den AKs dieser Fassung; Abweichungen stehen bei der Story.

Abgleich 26.12.2026: Status aller Stories nach dem Maßstab oben geprüft. „Lokal geprüft“ heißt: Datenbankregeln am 26.12.2026 auf lokalem PostgreSQL
(`docs/testing/supabase-pruefung.md`); die Oberfläche im Supabase-Modus ist für die Hallen-, Profil- und Meldefunktionen nicht geprüft.
F-68 und F-69 (Bezahlen mit Supabase und Webhook) sind zurückgestellt. F-60 bis F-62 haben keine Spec, ihre Kriterien stehen in den Issues #40, #43, #53 und #54.
Testlauf dazu am 26.12.2026: Vitest 1666 bestanden, 2 übersprungen; Playwright 366 bestanden, 2 übersprungen (`docs/testing/testbericht.md`).

Gemeinsame Begriffe für alle Akzeptanzkriterien:
- Sportarten, Niveaus und Altersgruppen wie in `src/lib/events/event-model.ts` (F-00): Niveaus „Alle Niveaus“,
  „Anfänger“, „Fortgeschritten“, „Erfahren“; Altersgruppen „unter 20“, „20–25“, „26–30“, „31–40“, „über 40“, leer = offen für alle.
- Kapazität 2–50 Plätze einschließlich organisierender Person (P3-Entscheidung F01). Freie Plätze = Kapazität − Teilnehmende.
- Zeiten in Europe/Berlin. „Jetzt“ ist in jedem Testfall fest vorgegeben.
- Datenquelle: Supabase (Auth E-Mail/Passwort, Postgres mit RLS) oder lokaler Demo-Modus (F-32). Jede Story
  funktioniert in beiden Modi, wenn nicht anders angegeben.

## Übersicht

| Epic | ID | Story | Quelle | Größe | Priorität | Release 1 | Status | Wer | Ticket |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E-1 Konto und Profil | F-01 | Registrieren, anmelden, abmelden | DR-1.1.1–3, SM-R01, FB-35 | M | Must | ja | umgesetzt |  |  |
| E-1 | F-02 | Ohne Konto stöbern, Anmeldung erst beim Mitmachen | DR-1.1.4, SM-R27, FB-35 | S | Must | ja | umgesetzt |  |  |
| E-1 | F-36 | Passwort vergessen und zurücksetzen | Annahme | M | Should | nein | offen |  |  |
| E-1 | F-03 | Profil mit Anzeigename, Sportarten, Niveau, Altersgruppe | DR-1.2.1–3, SM-R02, FB-38 | M | Should | nein | umgesetzt |  | #61 |
| E-1 | F-04 | Konto und eigene Daten löschen | C-1 DSGVO | S | Could | nein | offen |  |  |
| E-2 Treffen entdecken | F-05 | Liste kommender Treffen | SM-R03, DR-2.1.3–4, FB-33, FB-46, FB-47 | M | Must | ja | umgesetzt |  |  |
| E-2 | F-09 | Freitextsuche | Annahme | S | Could | nein | umgesetzt |  |  |
| E-2 | F-06 | Filter Sportart und Zeitraum mit Leerzustand | DR-2.2.1–3, SM-R04, SM-R28, FB-32, FB-21 | M | Must | ja | umgesetzt |  |  |
| E-2 | F-07 | Filter Niveau und Altersgruppe | DR-2.3.1–2, FB-03 | S | Must | ja | umgesetzt |  |  |
| E-2 | F-08 | Karte mit denselben Treffen wie die Liste | DR-2.1.3, SM-R03, FB-48, FB-33 | M | Should | ja | umgesetzt |  |  |
| E-2 | F-10 | Ortssuche und Umkreis ohne Standortfreigabe | DR-2.1.2, DR-2.4.1, SM-R06, SM-R22, FB-14, FB-04 | M | Should | nein | offen |  |  |
| E-2 | F-11 | Optional eigenen Gerätestandort verwenden | DR-2.1.1, SM-R22, FB-14 | S | Could | nein | offen |  |  |
| E-2 | F-58 | Altersangabe als Empfehlung | FB-63 (Nutzertest NT1) | S | Should | nein | umgesetzt | Renat Schentler | #33 |
| E-2 | F-60 | Stadt der Treffen in Entdecken anzeigen | Annahme (Renat, 09.12.2026) | S | Should | nein | umgesetzt | Renat Schentler | #40 |
| E-3 Treffen-Details | F-12 | Detailansicht mit Treffpunkt, Niveau, eindeutiger Altersangabe und freien Plätzen | DR-2.5.1, SM-R05, FB-45, FB-46, FB-13, FB-31 | M | Must | ja | umgesetzt |  |  |
| E-3 | F-13 | Kosten, Mitbringen und „Was erwartet dich?“ | FB-49, FB-31, FB-15, FB-52, FB-30, H-4 | S | Must | ja | umgesetzt |  |  |
| E-3 | F-14 | Organisator im Treffen erkennen | SM-R05, FB-51, FB-38, FB-15 | S | Should | nein | teilweise |  |  |
| E-3 | F-15 | Link zu einem Treffen teilen | SM-R27, FB-21 | S | Should | nein | teilweise |  |  |
| E-3 | F-16 | Route zum Treffpunkt in Karten-App öffnen | DR-2.5.2 | S | Could | nein | offen |  |  |
| E-4 Treffen organisieren | F-17 | Treffen erstellen | DR-3.1.1–5, SM-R07, SM-R23, NFR-2, FB-05, FB-37, FB-54 | M | Must | ja | umgesetzt |  |  |
| E-4 | F-18 | Eigenes Treffen absagen | DR-3.3.2, SM-R09, SM-R21, FB-20 | S | Must | ja | umgesetzt |  |  |
| E-4 | F-19 | Eigenes Treffen bearbeiten | DR-3.3.1, SM-R08, FB-19, FB-57 | M | Should | nein | offen |  |  |
| E-4 | F-20 | Teilnehmerliste sehen | SM-R13, FB-18, FB-37, FB-56 | S | Should | nein | teilweise |  |  |
| E-4 | F-21 | Teilnehmende aus eigenem Treffen entfernen | FB-55 | S | Could | nein | offen |  |  |
| E-4 | F-51 | Eigene Sportart beim Erstellen eines Treffens | Annahme (Renat, 07.12.2026) | M | Should | nein | umgesetzt | Renat Schentler | #3 |
| E-4 | F-52 | Treffpunkt über PLZ und Ort suchen, Straße optional | Annahme (Renat, 07.12.2026), FB-14 | M | Should | nein | teilweise | Renat Schentler | #4 |
| E-4 | F-57 | Erstellen-Assistent: Endzeit und sichtbare Fehler | FB-59, FB-61, FB-62 (Nutzertest NT1) | S | Should | nein | umgesetzt | Renat Schentler | #32 |
| E-4 | F-59 | Überblick vor dem Veröffentlichen | FB-60 (Nutzertest NT1) | M | Should | nein | offen |  |  |
| E-5 Teilnahme | F-22 | Einem Treffen beitreten („Jetzt teilnehmen“) | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | M | Must | ja | umgesetzt |  |  |
| E-5 | F-53 | Keine Teilnahme an zeitlich überschneidenden Treffen | Annahme (Renat, 07.12.2026) | M | Must | nein | umgesetzt | Renat Schentler | #17 |
| E-5 | F-23 | Teilnahme zurückziehen | DR-4.2.1, SM-R12, FB-34, FB-16 | S | Must | ja | umgesetzt |  |  |
| E-5 | F-24 | Meine Treffen | DR-4.1.2, FB-57, FB-37 | S | Must | ja | umgesetzt |  |  |
| E-5 | F-54 | „Meine Treffen“ als Karten mit Kachel „Nächstes Treffen“ | Annahme (Julien, 08.12.2026), Vorbild Playtomic | M | Should | nein | umgesetzt | Julien | #25 |
| E-5 | F-56 | Vergangene Treffen nochmal organisieren | Annahme (Julien, 08.12.2026) | M | Should | nein | umgesetzt | Julien | #27 |
| E-5 | F-25 | Mindestteilnehmerzahl mit Status „Sucht noch Mitspielende“ / „Findet statt“ | DR-3.2.1–2, FB-06, FB-41 | S | Should | nein | umgesetzt |  |  |
| E-6 Benachrichtigungen | F-26 | In-App-Hinweis bei Änderung oder Absage | SM-R14, DR-3.3.1–2, FB-20, FB-36, FB-16 | M | Should | nein | offen |  |  |
| E-6 | F-29 | E-Mail bei kurzfristiger Absage | FB-36, FB-20 | M | Could | nein | offen |  |  |
| E-6 | F-27 | Hinweis an Organisator bei Zu- und Absage | DR-4.3.1, DR-4.2.1, FB-06, FB-55 | S | Could | nein | offen |  |  |
| E-6 | F-28 | Hinweis, wenn Mindestzahl 2 Stunden vor Beginn fehlt | DR-3.2.3 | M | Could | nein | offen |  |  |
| E-6 | F-30 | Nachricht an alle Teilnehmenden | FB-56 (Widerspruch FB-40, FB-21) | M | Won't | nein | offen |  |  |
| E-7 Hallen finden und anfragen | F-37 | Hallen mit Standort auf Karte und Liste | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | M | Should | nein | teilweise | Renat Schentler | #2 |
| E-7 | F-38 | Hallen nach Sportart, Datum und Uhrzeit filtern | FB-39, FB-25 | M | Should | nein | offen |  |  |
| E-7 | F-39 | Hallendetails mit Ausstattung, Richtpreis und Mindestpreis | DR-5.4.1, SM-R15, FB-27, FB-39 | M | Should | nein | teilweise | Renat Schentler | #9 |
| E-7 | F-34 | Preis und Stornobedingungen vor dem Absenden | DR-5.4.1–2, SM-R15, FB-27, FB-39 | S | Should | nein | umgesetzt |  |  |
| E-7 | F-33 | Hallenanfrage mit Status „Angefragt“ | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | L | Should | nein | umgesetzt | Renat Schentler | #8 |
| E-7 | F-40 | Meine Anfragen mit Status und Stornieren | SM-R19, DR-5.2.1, FB-24, FB-39 | S | Should | nein | umgesetzt |  |  |
| E-7 | F-41 | Hinweis, wenn der Betreiber entschieden hat | FB-24, FB-39 | S | Could | nein | offen |  |  |
| E-7 | F-50 | Treffen an bestätigte Hallenbuchung koppeln | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | M | Could | nein | umgesetzt |  |  |
| E-7 | F-64 | Bestätigte Hallenbuchung per Stripe bezahlen (Testmodus, Demo-Modus, ein Zahler) | Annahme (Paulo, 09.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-65 | Voll bezahlen oder Anzahlung n % wählen | Annahme (Paulo, 09.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-66 | Hallenbetrag auf die Teilnehmenden des Treffens aufteilen | Annahme (Paulo, 09.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-67 | Eigenen Anteil bezahlen und Stand „x von y bezahlt“ | Annahme (Paulo, 09.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-73 | „Verbindlich buchen“: ein Einstieg, Freunde auswählen, Einladungen, „Komplett bezahlt“ | Annahme (Paulo, 12.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-74 | Status „Bestätigt“, Knopf „Jetzt bezahlen“, Betrag in der Betreiberansicht | Annahme (Paulo, 12.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-75 | Keine doppelte Hallenanfrage mit identischen Angaben (nur Demo-Modus) | Annahme (Paulo, 12.12.2026), Stripe-Demo | S | Should | nein | umgesetzt | Paulo | #66 |
| E-7 | F-76 | Zahlbereich neu gestaltet (reine Gestaltung, ohne eigene AKs) | Annahme (Paulo, 12.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-78 | Zahlungsliste „wer hat was wann bezahlt“ | Annahme (Paulo, 12.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-7 | F-79 | Zahlungen robust verbuchen und nie doppelt auslösen | Annahme (Paulo, 12.12.2026), Stripe-Demo | M | Should | nein | umgesetzt | Paulo | #66 |
| E-7 | F-62 | Halle in Entdecken auf Karte fokussieren mit Bildvorschau | Annahme (Renat, 09.12.2026) | M | Should | nein | umgesetzt | Renat Schentler | #54 |
| E-8 Bereich für Hallenbetreiber | F-42 | Betreiberzugang mit eigener Rolle | Z4, DR-5.2.2, NFR-7, FB-26 | M | Should | nein | teilweise |  |  |
| E-8 | F-43 | Halle pflegen | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | M | Should | nein | teilweise | Renat Schentler | #7 |
| E-8 | F-35 | Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | L | Should | nein | umgesetzt |  |  |
| E-8 | F-55 | Betreiberbereich mit Übersichtskacheln und Karten | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | M | Should | nein | teilweise | Julien | #26 |
| E-8 | F-49 | Belegungskalender je Halle | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | M | Could | nein | umgesetzt | Renat Schentler | #10 |
| E-8 | F-71 | Betreiberin legt beim Bestätigen den Endpreis fest | Annahme (Paulo, 09.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-8 | F-70 | Betreiberin sieht den Zahlungsstand je Buchung | Annahme (Paulo, 09.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-8 | F-72 | Demo-Konto „Hallenbetreiber“ mit eigener Halle | Annahme (Paulo, 12.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-8 | F-77 | Halle löschen (Demo-Modus) | Annahme (Paulo, 12.12.2026), Stripe-Demo | S | Could | nein | umgesetzt | Paulo | #66 |
| E-8 | F-80 | Feste Demo-Buchungen entfernen | Annahme (Paulo, 12.12.2026), Stripe-Demo | M | Could | nein | umgesetzt | Paulo | #66 |
| E-8 | F-81 | Selbst gestellte Hallenanfragen bleiben im Browser, „Demo zurücksetzen“ | Annahme (Paulo, 12.12.2026), Stripe-Demo | M | Should | nein | umgesetzt | Paulo | #66 |
| E-8 | F-82 | Betreiberkarte: Zahlungsstatus farbig, Preiszeilen gestaltet | Annahme (Paulo, 13.12.2026), Stripe-Demo | S | Should | nein | umgesetzt | Paulo | #66 |
| E-8 | F-83 | Bestätigte und bezahlte Hallenbuchungen unter „Meine Treffen“ | Annahme (Paulo, 13.12.2026), Stripe-Demo | S | Should | nein | umgesetzt | Paulo | #66 |
| E-8 | F-61 | Hallenbilder hochladen und als Galerie zeigen | Annahme (Renat, 09.12.2026) | M | Should | nein | teilweise | Renat Schentler | #43 |
| E-9 Vertrauen, Recht und Bedienbarkeit | F-31 | Startseite mit Erklärung und zwei Einstiegen | FB-58, H-2 | S | Should | nein | umgesetzt |  |  |
| E-9 | F-32 | Lokaler Demo-Modus ohne Server | C-2, Z5, SM-R30 | M | Must | ja | umgesetzt |  |  |
| E-9 | F-44 | Impressum | rechtliche Vorgabe (Anbieterkennzeichnung) | S | Must | nein | umgesetzt | Renat Schentler | #70 |
| E-9 | F-45 | Datenschutzerklärung | C-1, SM-R22, FB-14, FB-38 | S | Must | nein | teilweise | Renat Schentler | #70 |
| E-9 | F-46 | Fehlerseiten mit Weg zurück | Annahme | S | Should | nein | offen |  |  |
| E-9 | F-47 | Einheitliche Lade-, Leer- und Fehlerzustände | Annahme, NFR-1 | M | Should | nein | offen |  |  |
| E-9 | F-48 | Barrierearme Bedienung der Kernabläufe | SM-R25, NFR-3 | M | Could | nein | offen |  |  |
| E-9 | F-63 | Teilnehmende melden und blockieren, Sperre ab 3 Meldungen | Annahme (Team, 09.12.2026), FB-55 | M | Should | nein | umgesetzt |  | #62 |

Release 1: 14 Stories (13 Must, 1 Should). Stand 26.12.2026: alle 14 umgesetzt (F-12, F-13 und F-22 an diesem Tag abgeschlossen). Außerhalb
von Release 1 vorgezogen: F-09, F-25 umgesetzt; F-31 umgesetzt (Landing); F-14, F-15, F-20 teilweise.

---

## E-1 Konto und Profil
Wer mitmachen will, braucht ein Konto; stöbern geht ohne. Das Konto bleibt schlank: E-Mail, Passwort, Anzeigename und freiwillige Sportangaben. Ziel: Z3, Z5. Besondere Vorsicht: Login und Rechte (im Protokoll markieren).

Teilziele:
- 1.1 Registrierung und Anmeldung: Konto anlegen, anmelden, abmelden, Passwort zurücksetzen; ohne Konto stöbern. (F-01, F-02, F-36)
- 1.2 Profil: Anzeigename, Sportarten mit Niveau und Altersgruppe, ohne private Daten preiszugeben. (F-03)
- 1.3 Eigene Daten: Konto und eigene Daten selbst löschen. (F-04)

### Teilziel 1.1 Registrierung und Anmeldung

#### F-01 Registrieren, anmelden, abmelden
- **User Story:** Als Sportinteressierte möchte ich mich mit E-Mail und Passwort registrieren und anmelden, damit ich Treffen erstellen und ihnen beitreten kann.
- **Quelle:** DR-1.1.1, DR-1.1.2, DR-1.1.3, SM-R01; FB-35 (Konto zum Mitmachen okay). Mindestlänge des Passworts: 8 Zeichen (DR-1.1.2; Teamentscheidung vom 26.12.2026 (Renat Schentler), Konflikt F04 geschlossen).
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK6 Akzeptanztests grün (Endlauf 23.11.2026))
- **Akzeptanzkriterien:**
  - AK1: Gegeben keine Person mit `lea@example.org`. Wenn sie sich mit dieser E-Mail und dem Passwort `sportmate1` registriert, dann ist sie angemeldet und die Kopfzeile zeigt „Abmelden“.
  - AK2: Gegeben das Registrierformular. Wenn das Passwort `kurz12` (6 Zeichen) eingegeben wird, dann wird kein Konto angelegt und „Mindestens 8 Zeichen“ erscheint.
  - AK3: Gegeben ein bestehendes Konto `lea@example.org`. Wenn sich jemand erneut mit dieser E-Mail registriert, dann wird kein zweites Konto angelegt und „Diese E-Mail wird bereits verwendet“ erscheint.
  - AK4: Gegeben ein Konto `lea@example.org` / `sportmate1`. Wenn die Anmeldung mit dem Passwort `falsch123` erfolgt, dann bleibt die Person abgemeldet und „E-Mail oder Passwort falsch“ erscheint.
  - AK5: Gegeben eine angemeldete Person. Wenn sie „Abmelden“ wählt, dann ist sie abgemeldet und „Treffen erstellen“ führt wieder zur Anmeldung.
  - AK6 (ergänzt 23.11.2026, Test TC-A-53): Gegeben angemeldete `Lea`. Wenn sie `/anmelden` öffnet, dann sieht sie „Du bist bereits angemeldet als Lea.“ mit Link „Zum Profil“ statt des Formulars.

#### F-02 Ohne Konto stöbern, Anmeldung erst beim Mitmachen
- **User Story:** Als neue Besucherin möchte ich Treffen ohne Konto ansehen und erst beim Mitmachen zur Anmeldung geleitet werden, damit ich vorher prüfen kann, ob es passende Angebote gibt.
- **Quelle:** DR-1.1.4, SM-R27 (Rücksprung), SM-R21; FB-35.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK4 Akzeptanztests grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine nicht angemeldete Person und 3 kommende Treffen. Wenn sie die Treffenübersicht öffnet, dann sieht sie alle 3 Treffen und deren Details ohne Anmeldeaufforderung.
  - AK2: Gegeben eine nicht angemeldete Person in den Details von Treffen `t-volleyball-1`. Wenn sie „Jetzt teilnehmen“ wählt, dann erscheint die Anmeldung und sie ist nicht Teilnehmerin.
  - AK3: Gegeben AK2. Wenn sie sich erfolgreich anmeldet, dann ist sie zurück in den Details von `t-volleyball-1` (Teilnahme wird nicht automatisch ausgelöst).
  - AK4: Gegeben eine nicht angemeldete Person. Wenn sie „Treffen erstellen“ wählt, dann erscheint die Anmeldung statt des Formulars.

#### F-36 Passwort vergessen und zurücksetzen
- **User Story:** Als Nutzerin möchte ich mein Passwort über einen Link per E-Mail neu setzen, damit ich nach einem vergessenen Passwort wieder in mein Konto komme.
- **Quelle:** Annahme des Teams (Grundfunktion eines Kontos mit Passwort, ergänzt F-01); noch nicht mit echten Personen geprüft.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Konto `lea@example.org`. Wenn auf der Anmeldeseite „Passwort vergessen“ mit dieser E-Mail abgesendet wird, dann erscheint „Wenn ein Konto zu dieser E-Mail existiert, haben wir dir einen Link geschickt“ und genau eine E-Mail mit Link wird versandt (Test mit E-Mail-Attrappe).
  - AK2: Gegeben keine Person mit `unbekannt@example.org`. Wenn „Passwort vergessen“ damit abgesendet wird, dann erscheint dieselbe Meldung wie in AK1 und es wird keine E-Mail versandt (keine Auskunft, ob ein Konto existiert).
  - AK3: Gegeben ein gültiger Link aus AK1. Wenn das neue Passwort `neuespasswort1` gespeichert wird, dann gelingt die Anmeldung mit `neuespasswort1` und mit dem alten Passwort nicht mehr.
  - AK4: Gegeben ein Link, der älter als 60 Minuten ist oder schon benutzt wurde. Wenn er geöffnet wird, dann erscheint „Der Link ist abgelaufen – fordere einen neuen an“ und das Passwort bleibt unverändert.
  - AK5: Gegeben das Formular für das neue Passwort. Wenn `kurz12` (6 Zeichen) eingegeben wird, dann wird nicht gespeichert und „Mindestens 8 Zeichen“ erscheint (wie F-01 AK2).
  - AK6: Gegeben der Demo-Modus (F-32). Wenn „Passwort vergessen“ gewählt wird, dann erscheint „Im Demo-Modus nicht verfügbar“.

### Teilziel 1.2 Profil

#### F-03 Profil mit Anzeigename, Sportarten, Niveau, Altersgruppe
- **User Story:** Als Sportinteressierte möchte ich einen Anzeigenamen sowie meine Sportarten mit Niveau und meine Altersgruppe angeben, damit andere sehen, wer ich bin, ohne private Daten preiszugeben.
- **Quelle:** DR-1.2.1, DR-1.2.2, DR-1.2.3, SM-R02 (Konflikt F07: Umfang öffentlicher Felder); FB-38, FB-35 (kein Pflicht-Langprofil).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK10, AK12 und AK13 getestet, AK11 entfallen; Datenbankregeln lokal geprüft; `specs/F-03/spec.md`, Issue #61)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine angemeldete Person. Wenn sie Anzeigename `Lea`, Sportart Volleyball mit Niveau „Anfänger“ und Altersgruppe „20–25“ speichert, dann zeigt ihr Profil genau diese Werte.
  - AK2: Gegeben das Profilformular. Wenn der Anzeigename `L` (1 Zeichen) lautet, dann wird nicht gespeichert und „2–40 Zeichen“ erscheint.
  - AK3: Gegeben ein gespeichertes Profil. Wenn eine andere Person es ansieht, dann sieht sie Anzeigename, Sportarten mit Niveau und Altersgruppe, aber weder E-Mail noch Geburtsdatum.
  - AK4: Gegeben eine neu registrierte Person ohne Profilangaben. Wenn sie einem Treffen beitreten will, dann ist das ohne Ausfüllen des Profils möglich.
  - AK5–AK13 (Ergänzung vom 09. und 26.12.2026, vollständig in der Spec): Kurztext, Ort, Kennzahlen, öffentliches Profil unter `/profil/<id>` mit Link aus der Teilnehmerliste, eigene Sportarten; AK11 entfallen.

### Teilziel 1.3 Eigene Daten

#### F-04 Konto und eigene Daten löschen
- **User Story:** Als Nutzerin möchte ich mein Konto löschen, damit meine Daten nicht weiter gespeichert werden.
- **Quelle:** C-1 (DSGVO, Löschmöglichkeit). Kein Feedback, rechtliche Vorgabe.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine angemeldete Person mit Teilnahme an einem kommenden Treffen. Wenn sie „Konto löschen“ bestätigt, dann ist sie abgemeldet, die Anmeldung mit ihren Zugangsdaten schlägt fehl und das Treffen hat einen Teilnehmenden weniger.
  - AK2: Gegeben eine Person, die ein kommendes Treffen organisiert. Wenn sie „Konto löschen“ wählt, dann erscheint der Hinweis „Sage zuerst deine Treffen ab“ und nichts wird gelöscht.

## E-2 Treffen entdecken
Sportinteressierte finden in kurzer Zeit ein passendes Treffen in ihrer Nähe, als Liste oder auf der Karte. Ziel: Z1.

Teilziele:
- 2.1 Liste und Suche: Kommende Treffen mit freien Plätzen, Freitextsuche. (F-05, F-09, F-60)
- 2.2 Filter: Sportart, Zeitraum, Niveau und Altersgruppe mit verständlichem Leerzustand. (F-06, F-07, F-58)
- 2.3 Karte und Ort: Treffen auf der Karte, Suche nach Ort und Umkreis, optional mit Gerätestandort. (F-08, F-10, F-11)

### Teilziel 2.1 Liste und Suche

#### F-05 Liste kommender Treffen
- **User Story:** Als Sportinteressierter möchte ich alle kommenden Treffen in einer Liste mit freien Plätzen sehen, damit ich schnell ein Treffen finde, bei dem noch Platz ist.
- **Quelle:** SM-R03, DR-2.1.3, DR-2.1.4 (Konflikt F03: begonnene Treffen werden nicht gezeigt); FB-33, FB-46, FB-47, FB-29.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK3, AK5 E2E grün, AK4 Unit (TC-U-14) grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben jetzt = 2026-11-25 10:00 und Treffen A (heute 18:00), B (morgen 12:00), C (gestern 18:00), D (heute 12:00, abgesagt). Wenn die Liste geladen wird, dann zeigt sie genau A, dann B.
  - AK2: Gegeben Treffen A mit Kapazität 10 und 5 Teilnehmenden. Wenn die Liste angezeigt wird, dann steht auf der Karte von A „5 von 10 Plätzen frei“.
  - AK3: Gegeben Treffen A (heute 18:00, ausgebucht 10 von 10) und B (morgen 12:00, 3 frei) und Sortierung „Ausgebuchte zuletzt“ (Standard). Wenn die Liste angezeigt wird, dann steht B vor A und A trägt „Ausgebucht“.
  - AK4: Gegeben jetzt = 2026-11-25 18:00 und Treffen A mit Beginn 18:00. Wenn die Liste geladen wird, dann ist A nicht enthalten.
  - AK5 (ergänzt 23.11.2026, Test TC-A-56): Gegeben die Startseite. Wenn nacheinander „Meine Treffen“, „Treffen erstellen“, „Profil“ und „Entdecken“ in der Tab-Leiste angeklickt werden, dann öffnet sich jeweils das Ziel und „Entdecken“ ist am Ende als aktuelle Seite markiert.

#### F-09 Freitextsuche
- **User Story:** Als Sportinteressierter möchte ich nach einem Wort suchen, damit ich ein Treffen wiederfinde, von dem ich gehört habe.
- **Quelle:** Annahme des Teams, nicht validiert (Suchfeld bereits im Datenmodell F-00).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK2 E2E grün (vorgezogen, nicht Release 1))
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen „Beachvolleyball Solitüde“ und „Feierabendlauf Hafen“. Wenn `hafen` eingegeben wird, dann zeigt die Liste nur „Feierabendlauf Hafen“ (Groß-/Kleinschreibung egal, Suche in Titel, Treffpunkt, Beschreibung).
  - AK2: Gegeben Suchtext `   ` (nur Leerzeichen). Wenn gesucht wird, dann zeigt die Liste alle Treffen.

#### F-60 Stadt der Treffen in Entdecken anzeigen
- **Anforderung:** Jede Treffen-Karte in „Entdecken“ zeigt die Stadt des Treffpunkts statt der ganzen Adresse.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1 und AK2 getestet; Issue #40)
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen in Flensburg. Wenn die Liste angezeigt wird, dann steht auf seiner Karte „Flensburg“.
  - AK2: Gegeben ein Treffen ohne bekannte Stadt. Wenn die Liste angezeigt wird, dann entfällt die Angabe ohne Platzhalter.

### Teilziel 2.2 Filter

#### F-06 Filter Sportart und Zeitraum mit Leerzustand
- **User Story:** Als Sportinteressierte möchte ich nach Sportarten und Zeitraum filtern, damit ich nicht durch unpassende Treffen scrollen muss.
- **Quelle:** DR-2.2.1, DR-2.2.2, DR-2.2.3, SM-R04, SM-R28; FB-32, FB-43, FB-21.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1, AK2, AK4, AK5 E2E grün, AK2/AK3 zusätzlich Unit/Komponente)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen Fußball, Volleyball, Laufen. Wenn die Sportarten Volleyball und Laufen gewählt sind, dann zeigt die Liste genau Volleyball und Laufen (ODER-Verknüpfung).
  - AK2: Gegeben jetzt = Mittwoch 2026-11-25 10:00 und Treffen am 25.11. 18:00, 26.11. 18:00, 29.11. 10:00, 02.12. 10:00. Wenn „Heute“ gewählt ist, dann nur 25.11.; „Morgen“ nur 26.11.; „Diese Woche“ 25.11., 26.11. und 29.11.
  - AK3: Gegeben dieselben Treffen. Wenn das Datum 2026-12-02 gewählt ist, dann zeigt die Liste nur das Treffen vom 02.12.
  - AK4: Gegeben Sportart Basketball gewählt und kein Basketball-Treffen. Wenn gefiltert wird, dann erscheint „Keine Treffen gefunden“ mit dem Link „Selbst ein Treffen erstellen“.
  - AK5: Gegeben Filter Volleyball + „Heute“. Wenn „Filter zurücksetzen“ gewählt wird, dann zeigt die Liste wieder alle kommenden Treffen.

#### F-07 Filter Niveau und Altersgruppe
- **User Story:** Als Sportinteressierte möchte ich nach Niveau und Altersgruppe filtern, damit ich mit Leuten spiele, die zu mir passen.
- **Quelle:** DR-2.3.1, DR-2.3.2; FB-03 (Alter 3/4, Niveau 2/4), FB-12, FB-50.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK3 E2E grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit Niveau „Anfänger“, „Fortgeschritten“, „Alle Niveaus“. Wenn „Anfänger“ gewählt ist, dann zeigt die Liste „Anfänger“ und „Alle Niveaus“.
  - AK2: Gegeben Treffen mit Altersgruppe „20–25“, „31–40“ und ohne Altersgruppe. Wenn „20–25“ gewählt ist, dann zeigt die Liste „20–25“ und das Treffen ohne Altersgruppe.
  - AK3: Gegeben Niveau „Erfahren“ und Altersgruppe „unter 20“ gewählt, kein passendes Treffen. Wenn gefiltert wird, dann erscheint der Leerzustand aus F-06 AK4.

#### F-58 Altersangabe als Empfehlung
- **User Story:** Als Sportinteressierte möchte ich erkennen, dass die Altersangabe eine Empfehlung ist, damit ich auch außerhalb der Altersgruppe teilnehme, ohne mich ausgeschlossen zu fühlen.
- **Quelle:** FB-63 (Nutzertest NT1); freigegeben am 08.12.2026 von Renat Schentler. Art „ändern“: ändert die Altersanzeige aus F-12 (AK2) und die Auswahl beim Erstellen (F-17); Filter F-07 unverändert.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK5 grün, gemergt am 09.12.2026 mit #34, Kurzform auf Karten mit „Jahre“ #56; `specs/F-58/spec.md`, Issue #33)
- **Akzeptanzkriterien:** vollständig in `specs/F-58/spec.md` (Kernpunkt: „Empfohlen: 20–25 Jahre“ in Liste und Detailansicht).

### Teilziel 2.3 Karte und Ort

#### F-08 Karte mit denselben Treffen wie die Liste
- **User Story:** Als Neue in Flensburg möchte ich die Treffen auf einer Karte sehen, damit ich erkenne, wo sie stattfinden.
- **Quelle:** DR-2.1.3, SM-R03; FB-48 (Karte gefällt); Widerspruch FB-33 (Liste reicht) – deshalb Should, Liste ist Must.
- **Priorität / Größe / Release 1:** Should / M / ja · **Status:** umgesetzt (AK1–AK6 E2E grün, AK3/AK5/AK6 zusätzlich Unit)
- **Akzeptanzkriterien:**
  - AK1: Gegeben 4 Treffen nach Filtern. Wenn die Karte angezeigt wird, dann zeigt sie genau diese 4 Treffen, einzeln oder gruppiert (angepasst 23.11.2026 wegen AK5).
  - AK2: Gegeben die Karte mit Treffen `t-volleyball-1`. Wenn die Markierung gewählt wird, dann öffnen sich die Details von `t-volleyball-1`.
  - AK3: Gegeben die Kartenkacheln laden nicht (Netzwerkfehler simuliert). Wenn die Seite angezeigt wird, dann bleibt die Liste vollständig bedienbar und die Karte zeigt „Karte nicht verfügbar“.
  - AK4: Gegeben Bildschirmbreite 360 px. Wenn Karte und Liste angezeigt werden, dann gibt es kein horizontales Scrollen (NFR-3).
  - AK5 (ergänzt 23.11.2026, Tests TC-A-57, TC-U-31): Gegeben mehrere Treffen nah beieinander. Wenn die Karte angezeigt wird, dann überlappen sich keine Markierungen; überlappende werden zu einer Gruppe mit Anzahl zusammengefasst.
  - AK6 (ergänzt 23.11.2026, Tests TC-A-58, TC-U-32): Gegeben eine Gruppe mit Anzahl. Wenn sie angeklickt wird, dann erscheinen ihre Treffen einzeln; „Alle Treffen auf der Karte zeigen“ stellt die Gesamtansicht wieder her.

#### F-10 Ortssuche und Umkreis ohne Standortfreigabe
- **User Story:** Als Studentin möchte ich einen Stadtteil eingeben und einen Umkreis wählen, ohne meinen Standort freizugeben, damit ich nur Treffen in erreichbarer Nähe sehe.
- **Quelle:** DR-2.1.2, DR-2.4.1, SM-R06, SM-R22; FB-14, FB-04 (2–10 km), FB-32.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben der Umkreisfilter. Wenn er geöffnet wird, dann bietet er 2, 5, 10 und 20 km an, 5 km ist vorausgewählt.
  - AK2: Gegeben Suchpunkt Flensburg-Mürwik und Treffen in 1,8 km, 4,9 km und 7 km Entfernung, Umkreis 5 km. Wenn gefiltert wird, dann zeigt die Liste die Treffen in 1,8 km und 4,9 km.
  - AK3: Gegeben keine Standortfreigabe. Wenn `Weiche` als Stadtteil gewählt wird, dann wird die Karte auf Weiche zentriert und der Umkreis von dort berechnet.
  - AK4: Gegeben eine Suche mit Suchpunkt. Wenn sie ausgeführt wurde, dann ist der Suchpunkt weder im Konto noch in der Datenbank gespeichert (Integrationstest, SM-R22).

#### F-11 Optional eigenen Gerätestandort verwenden
- **User Story:** Als Sportinteressierter möchte ich für eine einzelne Suche meinen Standort freigeben können, damit ich keinen Ort eintippen muss.
- **Quelle:** DR-2.1.1, SM-R22; FB-14 (nur für eine einzelne Suche, nicht dauerhaft).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Freigabe wird erteilt (Position 54.79 N, 9.43 O simuliert). Wenn „Meinen Standort verwenden“ gewählt wird, dann wird die Karte darauf zentriert.
  - AK2: Gegeben die Freigabe wird verweigert. Wenn „Meinen Standort verwenden“ gewählt wird, dann erscheint „Standort nicht freigegeben – gib einen Ort ein“ und die Ortssuche aus F-10 ist fokussiert.
  - AK3: Gegeben eine Suche mit Gerätestandort. Wenn eine andere Person das Treffen ansieht, dann sieht sie diesen Standort nirgends.

## E-3 Treffen-Details
Vor der Zusage sehen Interessierte alles, was sie für eine sichere Entscheidung brauchen: wann, wo, für wen, und wer organisiert. Ziel: Z3. Hypothese H-4.

Teilziele:
- 3.1 Infos zum Treffen: Treffpunkt, Zeit, Niveau, Altersangabe, freie Plätze und Mitbringen. (F-12, F-13)
- 3.2 Wer ist dabei: Organisator erkennbar, ohne Kontaktdaten preiszugeben. (F-14)
- 3.3 Teilen und Anfahrt: Link teilen und Route zum Treffpunkt öffnen. (F-15, F-16)

### Teilziel 3.1 Infos zum Treffen

#### F-12 Detailansicht mit Treffpunkt, Niveau, eindeutiger Altersangabe und freien Plätzen
- **User Story:** Als Sportinteressierte möchte ich alle wichtigen Angaben eines Treffens auf einen Blick sehen, damit ich vor der Zusage entscheiden kann.
- **Quelle:** DR-2.5.1, SM-R05; FB-45 (Altersangabe), FB-46 (Plätze), FB-13 (Treffpunkt), FB-31, FB-15, FB-50.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK5 grün; Wortlaut von AK1 am 26.12.2026 an die App angepasst)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen Volleyball, 2026-11-26 18:00–20:00, Treffpunkt „Sporthalle Sandberg, Eingang Nord“, Niveau „Anfänger“, Kapazität 12, 7 Teilnehmende. Wenn die Details geöffnet werden, dann stehen dort Sportart, „Do, 26.11., 18:00–20:00 Uhr · 2 Std.“, der Treffpunkttext, „Niveau: Anfänger“ und „5 von 12 Plätzen frei“.
  - AK2: Gegeben Altersgruppe „20–25“. Wenn die Details angezeigt werden, dann steht dort „Empfohlen: 20–25 Jahre“ (geändert durch F-58).
  - AK3: Gegeben keine Altersgruppe. Wenn die Details angezeigt werden, dann steht dort „Alter: offen für alle“.
  - AK4: Gegeben ein Treffen mit 12 von 12 Teilnehmenden. Wenn die Details angezeigt werden, dann steht dort „Ausgebucht“ statt „0 von 12 Plätzen frei“.
  - AK5: Gegeben ein abgesagtes Treffen über einen direkten Link. Wenn die Details geöffnet werden, dann steht „Abgesagt“ und es gibt keinen Teilnahme-Button.
- **Entscheidung (26.12.2026, im Auftrag von Renat Schentler):** Die AKs folgen der Umsetzung. Der Termin steht ohne Jahr, weil die App kommende Treffen zeigt; die Altersangabe regelt F-58.
- **Änderungen:** 08.12.2026: Altersanzeige als Empfehlung, siehe F-58 (AK2 neu „Empfohlen: 20–25 Jahre“; der Hinweis zu AK2 ist damit entschieden).

#### F-13 Kosten, Mitbringen und „Was erwartet dich?“
- **User Story:** Als Neue in Flensburg möchte ich sehen, ob ein Treffen etwas kostet, was ich mitbringen muss und was mich erwartet, damit ich ohne Überraschungen hingehe.
- **Quelle:** FB-49, FB-31, FB-15, FB-52, FB-30, FB-22, H-4. Neue Felder gegenüber DR/SM-R (Datenbankschema: im Protokoll markieren).
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK2–AK4 grün; AK1 entfallen und AK2 geändert, weil die Kostenangabe mit Issue #41 entfiel; AKs am 26.12.2026 nachgezogen)
- **Akzeptanzkriterien:**
  - AK1 (entfallen durch Issue #41): Die Angabe „Kostenlos“ wird nicht mehr angezeigt.
  - AK2 (geändert durch Issue #41): Gegeben ein Treffen, für das noch Kosten gespeichert sind (3,50 €). Wenn die Details angezeigt werden, dann steht dort kein Betrag.
  - AK3: Gegeben Mitbringen „Hallenschuhe, Wasser“. Wenn die Details angezeigt werden, dann steht dort „Mitbringen: Hallenschuhe, Wasser“; bei leerem Feld „Mitbringen: nichts Besonderes“.
  - AK4: Gegeben Beschreibung „Lockeres Spiel, Neue sind willkommen“. Wenn die Details angezeigt werden, dann steht der Text unter „Was erwartet dich?“ als reiner Text (eingegebenes `<b>` erscheint wörtlich, SM-R23).

### Teilziel 3.2 Wer ist dabei

#### F-14 Organisator im Treffen erkennen
- **User Story:** Als Sportinteressierte möchte ich sehen, wer ein Treffen organisiert, damit ich nicht zu völlig Unbekannten an einen unbekannten Ort gehe.
- **Quelle:** SM-R05; FB-51, FB-38, FB-15.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (AK2 grün; AK1 nur „Organisiert von …“, ohne Anzahl organisierter Treffen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Organisator mit Anzeigename `Max`, der 3 weitere vergangene Treffen organisiert hat. Wenn die Details angezeigt werden, dann steht dort „Organisiert von Max · 4 Treffen organisiert“.
  - AK2: Gegeben derselbe Organisator. Wenn die Details angezeigt werden, dann erscheinen weder E-Mail noch andere Kontaktdaten.

### Teilziel 3.3 Teilen und Anfahrt

#### F-15 Link zu einem Treffen teilen
- **User Story:** Als Organisator möchte ich einen Link zu meinem Treffen kopieren, damit meine bestehende WhatsApp-Gruppe sich direkt dort anmelden kann.
- **Quelle:** SM-R27; FB-21.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (nur AK3 (unbekannter Link) umgesetzt und grün; „Link kopieren“ fehlt)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen `t-volleyball-1`. Wenn „Link kopieren“ gewählt wird, dann enthält die Zwischenablage `<Basis-URL>/treffen/t-volleyball-1` und „Link kopiert“ erscheint.
  - AK2: Gegeben dieser Link. Wenn er in einem neuen Browser ohne Anmeldung geöffnet wird, dann erscheinen die Details von `t-volleyball-1`.
  - AK3: Gegeben ein Link `/treffen/gibt-es-nicht`. Wenn er geöffnet wird, dann erscheint „Treffen nicht gefunden“ mit Link zur Übersicht.

#### F-16 Route zum Treffpunkt in Karten-App öffnen
- **User Story:** Als Teilnehmerin möchte ich die Route zum Treffpunkt öffnen, damit ich den Ort finde.
- **Quelle:** DR-2.5.2.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen bei 54.7749 N, 9.4500 O. Wenn „Route öffnen“ gewählt wird, dann öffnet sich in neuem Tab eine OpenStreetMap-Routen-URL mit diesen Zielkoordinaten.

## E-4 Treffen organisieren
Wer Mitspieler sucht, stellt selbst ein Treffen ein und behält es bis zum Termin im Griff. Ziel: Z2. Hypothese H-3a. Besondere Vorsicht: Rechte (RLS) – im Protokoll markieren.

Teilziele:
- 4.1 Erstellen: Treffen mit Sportart, Ort, Zeit, Plätzen und Niveau veröffentlichen. (F-17, F-51, F-52, F-57, F-59)
- 4.2 Bearbeiten und Absagen: Angaben ändern oder das Treffen absagen. (F-18, F-19)
- 4.3 Teilnehmende verwalten: Sehen, wer kommt, und bei Bedarf Personen entfernen. (F-20, F-21)

### Teilziel 4.1 Erstellen

#### F-17 Treffen erstellen
- **User Story:** Als Organisatorin möchte ich ein Treffen mit Sportart, Ort, Zeit, Plätzen und Niveau veröffentlichen, damit mir fehlende Mitspieler beitreten.
- **Quelle:** DR-3.1.1–3.1.5, SM-R07, SM-R23, NFR-2; FB-05, FB-37, FB-22, FB-13, FB-54, FB-53.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK5 grün, Höchstdauer 12 h (BUG-04) ergänzt)
- **Akzeptanzkriterien:**
  - AK1: Gegeben jetzt = 2026-11-25 10:00, angemeldete Person `lea`. Wenn sie Titel „Volleyball am Abend“, Volleyball, Treffpunkt „Halle Sandberg, Eingang Nord“, Kartenpunkt, 2026-11-26 18:00–20:00, Kapazität 8, Niveau „Alle Niveaus“, Kosten 0 eingibt und veröffentlicht, dann erscheint das Treffen in der Liste mit „7 von 8 Plätzen frei“ und `lea` ist erste Teilnehmerin.
  - AK2: Gegeben dasselbe Formular ohne Treffpunkttext. Wenn veröffentlicht wird, dann wird nichts gespeichert, das Feld Treffpunkt ist als fehlerhaft markiert und darunter steht „Bitte den Treffpunkt mit 5–200 Zeichen beschreiben.“ (Wortlaut am 06.12.2026 an die App angepasst).
  - AK3: Gegeben Beginn 2026-11-25 09:00 (vor jetzt). Wenn veröffentlicht wird, dann erscheint „Der Termin muss in der Zukunft liegen“; bei Ende 17:00 vor Beginn 18:00 erscheint „Das Ende muss nach dem Beginn liegen“.
  - AK4: Gegeben Kapazität 1 oder 51. Wenn veröffentlicht wird, dann erscheint „Die maximale Teilnehmerzahl muss zwischen 2 und 50 liegen.“ und nichts wird gespeichert (Wortlaut am 06.12.2026 an die App angepasst).
  - AK5: Gegeben die Übersicht auf 360 px Breite. Wenn sie angezeigt wird, dann ist „Treffen erstellen“ ohne Scrollen sichtbar und als aktiver Button gestaltet (Kontrast mind. 4,5:1).
- **Änderungen:** 08.12.2026: Endzeit folgt dem Beginn, Fehler mit Sprung zum Feld und klarerer Treffpunkt-Hinweis, siehe F-57 (AK2 zusätzlich Fokus im Feld „Treffpunkt“; AK3 Meldung „Ende nach Beginn“ nur noch durch Eingabe am Feld „Ende“).

#### F-57 Erstellen-Assistent: Endzeit und sichtbare Fehler
- **User Story:** Als Organisatorin möchte ich, dass das Ende beim Verschieben des Beginns mitwandert und ich Fehler sofort finde, damit ich ein Treffen ohne Suchen und ohne falsche Angaben veröffentliche.
- **Quelle:** FB-59, FB-61, FB-62 (Nutzertest NT1), KI-gestützter Probelauf 08.12.2026; freigegeben am 08.12.2026 von Renat Schentler, am selben Tag verkleinert (Überblick → F-59). Art „ändern“: ändert F-17 (AK2, AK3).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK9 grün, gemergt am 09.12.2026 mit #36; `specs/F-57/spec.md`, Issue #32)
- **Akzeptanzkriterien:** vollständig in `specs/F-57/spec.md` (Kernpunkte: Ende wandert mit dem Beginn, Treffpunkt bleibt Pflicht mit klarerem Hinweis, Sprung und Fokus zum ersten fehlerhaften Feld).

#### F-59 Überblick vor dem Veröffentlichen
- **User Story:** Als Organisatorin möchte ich vor dem Veröffentlichen alle Angaben in einem Überblick sehen und dort ändern können, damit ich Ort, Datum und Uhrzeit abschließend prüfe.
- **Quelle:** FB-60 (Nutzertest NT1); aus F-57 ausgegliedert am 08.12.2026 von Renat Schentler.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen (keine Spec, kein Issue)

#### F-51 Eigene Sportart beim Erstellen eines Treffens
- **User Story:** Als Organisatorin möchte ich beim Erstellen eines Treffens eine eigene Sportart eingeben können, wenn meine Sportart nicht in der Auswahl steht, damit ich auch dafür Mitspielende finde.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), nicht validiert; freigegeben am 07.12.2026 (Sammelfreigabe `/aenderung`).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK6 getestet, AK7 lokal geprüft; `specs/F-51/spec.md`, Issue #3)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4: Gegeben „Andere Sportart“ ist gewählt. Wenn „Deine Sportart“ 2–30 Zeichen hat, dann wird sie ohne Rand-Leerzeichen übernommen, „volleyball“ als „Volleyball“; sonst erscheint „Bitte eine Sportart mit 2–30 Zeichen angeben.“
  - AK5, AK6: Gegeben ein Treffen mit eigener Sportart. Wenn Liste, Karte oder Details angezeigt werden, dann steht sie dort mit neutralem Symbol; im Filter gehört sie zu „Weitere“.
  - AK7: Gegeben eine leere Sportart oder eine mit 31 Zeichen. Wenn sie direkt in die Datenbank geschrieben wird, dann lehnt die Regel aus Migration `0007` sie ab.

#### F-52 Treffpunkt über PLZ und Ort suchen, Straße optional
- **User Story:** Als Organisatorin möchte ich beim Erstellen PLZ und Ort (und auf Wunsch die Straße) eingeben, damit die Nadel sofort an die richtige Stelle springt und ich nur noch fein verschieben muss.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), passt zu FB-14; freigegeben am 07.12.2026 (Sammelfreigabe `/aenderung`), Entscheidung ADR-0014.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK9 mit Beispielliste und Testersatz geprüft; die Suche lief nie dokumentiert gegen den echten Dienst Nominatim, Handtest M1 offen; `specs/F-52/spec.md`, Issue #4)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK3: Gegeben „24103“ und „Kiel“. Wenn „Suchen“ gewählt wird, dann springen Karte und Nadel dorthin und lassen sich verschieben; die Straße ist freiwillig und wird nie gespeichert.
  - AK4–AK6: Gegeben eine leere Eingabe, ein unbekannter Ort oder ein nicht erreichbarer Dienst. Wenn gesucht wird, dann erscheint je eine eigene Meldung und der Punkt bleibt unverändert.
  - AK7–AK9: Gegeben mehrere Suchen. Wenn sie laufen, dann geht höchstens eine Anfrage pro Sekunde an den Dienst, nur auf Knopfdruck; der Demo-Modus sucht in einer Beispielliste ohne Netz.

### Teilziel 4.2 Bearbeiten und Absagen

#### F-18 Eigenes Treffen absagen
- **User Story:** Als Organisator möchte ich mein Treffen absagen, damit niemand umsonst zum Treffpunkt kommt.
- **Quelle:** DR-3.3.2, SM-R09, SM-R21; FB-20, FB-41.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1 E2E, AK2 Unit/Integration, AK3 Supabase-Integration (echte DB, 285/285) grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `max` organisiert ein kommendes Treffen mit 4 Teilnehmenden. Wenn er „Treffen absagen“ bestätigt, dann ist der Status „Abgesagt“, das Treffen verschwindet aus Liste und Karte und erscheint bei den 4 Teilnehmenden unter „Meine Treffen“ als „Abgesagt“.
  - AK2: Gegeben ein abgesagtes Treffen. Wenn jemand beitreten will, dann wird das abgelehnt.
  - AK3: Gegeben `lea` ist nicht Organisatorin. Wenn sie per direktem Datenbankaufruf (Supabase-Client mit ihrem Token) das Treffen absagen will, dann lehnt die RLS-Regel ab und der Status bleibt unverändert (Integrationstest).

#### F-19 Eigenes Treffen bearbeiten
- **User Story:** Als Organisator möchte ich Zeit, Ort und Plätze meines Treffens ändern, damit es zu geänderten Bedingungen passt.
- **Quelle:** DR-3.3.1, SM-R08; FB-19, FB-57.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit Kapazität 10 und 6 Teilnehmenden. Wenn der Organisator die Kapazität auf 12 ändert, dann zeigt es „6 von 12 Plätzen frei“.
  - AK2: Gegeben dasselbe Treffen. Wenn er die Kapazität auf 5 ändert, dann wird nicht gespeichert und „Mindestens 6 – so viele sind schon angemeldet“ erscheint.
  - AK3: Gegeben ein bereits begonnenes Treffen. Wenn er es bearbeiten will, dann ist „Bearbeiten“ nicht verfügbar.
  - AK4: Gegeben eine andere Person als der Organisator. Wenn sie die Änderung per Datenbankaufruf versucht, dann lehnt die RLS-Regel ab.

### Teilziel 4.3 Teilnehmende verwalten

#### F-20 Teilnehmerliste sehen
- **User Story:** Als Organisatorin möchte ich sehen, wer zugesagt hat, damit ich ohne Rückfragen weiß, wer kommt.
- **Quelle:** SM-R13; FB-18, FB-37, FB-56, FB-38 (nur Namen).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (AK1/AK2 Unit und Supabase-Integration grün; AK3 ohne eigenen Test)
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit Teilnehmenden `Lea`, `Max`, `Tom`. Wenn die Organisatorin oder eine Teilnehmende die Details öffnet, dann sieht sie die drei Anzeigenamen.
  - AK2: Gegeben eine nicht teilnehmende Person. Wenn sie die Details öffnet, dann sieht sie nur „3 Teilnehmende“, keine Namen.
  - AK3: Gegeben die Liste. Wenn sie angezeigt wird, dann enthält sie keine E-Mail-Adressen.

#### F-21 Teilnehmende aus eigenem Treffen entfernen
- **User Story:** Als Organisator möchte ich eine Person aus meinem Treffen entfernen, damit der Platz wieder frei wird, wenn sie nicht kommt.
- **Quelle:** FB-55.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit 8 von 8 Plätzen belegt, darunter `Tom`. Wenn der Organisator `Tom` entfernt, dann zeigt es „1 von 8 Plätzen frei“ und `Tom` sieht das Treffen nicht mehr unter „Meine Treffen“.
  - AK2: Gegeben der Organisator selbst. Wenn er sich entfernen will, dann ist das nicht möglich (Hinweis: „Sage das Treffen stattdessen ab“, P3-Regel F02).

## E-5 Teilnahme
Mit einem Klick dabei sein, mit einem Klick wieder abmelden und jederzeit wissen, ob das Treffen stattfindet. Ziel: Z1, Z2. Hypothese H-2.

Teilziele:
- 5.1 Beitreten und Zurückziehen: Zusagen mit Bestätigung, Zusage zurückziehen; kein doppelt vergebener Platz; keine Zusage zu zeitlich überschneidenden Treffen. (F-22, F-23, F-53)
- 5.2 Meine Treffen: Überblick über organisierte und zugesagte Treffen. (F-24, F-54, F-56)
- 5.3 Mindestzahl: Status „Sucht noch Mitspielende“ oder „Findet statt“. (F-25)

### Teilziel 5.1 Beitreten und Zurückziehen

#### F-22 Einem Treffen beitreten („Jetzt teilnehmen“)
- **User Story:** Als Sportinteressierte möchte ich mit einem Klick auf „Jetzt teilnehmen“ beitreten und eine Bestätigung sehen, damit ich sicher weiß, dass ich dabei bin.
- **Quelle:** DR-4.1.1–4.1.4, SM-R10, SM-R11, NFR-5; FB-44, FB-34, FB-19, FB-18, FB-23.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK3, AK5 grün; AK4 am 26.12.2026 mit zwei gleichzeitigen Sitzungen auf PostgreSQL geprüft, 100 von 100 Durchläufen richtig, `docs/testing/supabase-pruefung.md`)
- **Akzeptanzkriterien:**
  - AK1: Gegeben angemeldete `lea`, Treffen mit 4 von 5 Plätzen belegt. Wenn sie „Jetzt teilnehmen“ wählt, dann erscheint „Du bist dabei“ (geändert 23.11.2026 wegen BUG-02, vorher „Du bist angemeldet“), das Treffen zeigt „Ausgebucht“ (5 von 5) und steht unter „Meine Treffen“.
  - AK2: Gegeben ein ausgebuchtes Treffen. Wenn die Details angezeigt werden, dann ist statt „Jetzt teilnehmen“ „Ausgebucht“ zu sehen und kein Beitritt möglich.
  - AK3: Gegeben `lea` ist bereits Teilnehmerin. Wenn der Beitritt erneut ausgelöst wird (Doppelklick oder Wiederholung nach Netzfehler), dann bleibt die Teilnehmerzahl gleich.
  - AK4: Gegeben 1 freier Platz und zwei Personen treten gleichzeitig bei. Wenn beide Anfragen an Supabase gehen, dann wird genau eine angenommen, die andere sieht „Leider gerade ausgebucht“ (Integrationstest, NFR-5).
  - AK5: Gegeben die Liste. Wenn ein Treffen mit freien Plätzen angezeigt wird, dann trägt seine Karte einen sichtbaren Button „Jetzt teilnehmen“.

#### F-53 Keine Teilnahme an zeitlich überschneidenden Treffen
- **User Story:** Als Teilnehmerin möchte ich nicht an zwei Treffen teilnehmen können, die sich zeitlich überschneiden, damit ich keine Zusage gebe, die ich nicht halten kann.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), nicht durch Feedback belegt.
- **Priorität / Größe / Release 1:** Must / M / nein · **Status:** umgesetzt (AK1–AK6 grün; AK7 mit M1 und M2 am 26.12.2026 auf lokalem PostgreSQL geprüft, auf der Live-Datenbank angewendet, aber dort nicht nachgestellt; `specs/F-53/spec.md`, Issue #17)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1: 17:00–18:00 und 17:00–18:00 überschneiden sich, 17:00–18:00 und 18:00–19:00 nicht (direkt anschließend ist erlaubt); abgesagte Treffen zählen nicht.
  - AK2/AK3: Beitritt zu einem überschneidenden Treffen wird abgelehnt mit „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“; die Detailseite zeigt das vorab.
  - AK4: Gleiche Regel beim Erstellen eines Treffens.
  - AK5–AK7: E2E mit Demo-Daten, Fehlercode `EVENT_OVERLAP`, Migration 0006 mit Sperre der Profilzeile.

#### F-23 Teilnahme zurückziehen
- **User Story:** Als Teilnehmerin möchte ich meine Zusage zurückziehen, damit mein Platz frei wird, wenn etwas dazwischenkommt.
- **Quelle:** DR-4.2.1, SM-R12; FB-34, FB-16.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1 E2E, AK2 Unit, AK3 Integration grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` nimmt an einem Treffen mit 5 von 5 teil. Wenn sie „Teilnahme zurückziehen“ bestätigt, dann zeigt es „1 von 5 Plätzen frei“ und es steht nicht mehr unter ihren „Meine Treffen“.
  - AK2: Gegeben jetzt ist nach Beginn des Treffens. Wenn sie zurückziehen will, dann ist das nicht möglich.
  - AK3: Gegeben `tom` nimmt am selben Treffen teil. Wenn `lea` zurückzieht, dann bleibt `tom` Teilnehmer.

### Teilziel 5.2 Meine Treffen

#### F-24 Meine Treffen
- **User Story:** Als Nutzerin möchte ich unter „Meine Treffen“ sehen, was ich organisiere und wo ich zugesagt habe, damit ich den Überblick behalte.
- **Quelle:** DR-4.1.2; FB-57, FB-37.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK4 E2E grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` organisiert Treffen A und nimmt an B teil; C kennt sie nicht. Wenn sie „Meine Treffen“ öffnet, dann sieht sie A mit „Ich organisiere“ und B mit „Angemeldet“, nicht C.
  - AK2: Gegeben B wurde abgesagt. Wenn sie „Meine Treffen“ öffnet, dann steht B mit „Abgesagt“ dort.
  - AK3: Gegeben `lea` hat keine Treffen. Wenn sie „Meine Treffen“ öffnet, dann erscheint „Noch keine Treffen“ mit Link zur Übersicht.
  - AK4 (ergänzt 23.11.2026, Test TC-A-59): Gegeben `lea` organisiert 2 Treffen und nimmt an keinem teil. Wenn sie einem Treffen beitritt und ihr Profil öffnet, dann zeigt es „1“ Treffen dabei und „2“ organisiert, und „Deine Treffen ansehen“ führt zu „Meine Treffen“.

#### F-54 „Meine Treffen“ als Karten mit Kachel „Nächstes Treffen“
- **User Story:** Als Teilnehmerin möchte ich meine Treffen unter „Meine Treffen“ als übersichtliche Karten sehen, damit ich auf einen Blick erkenne, wann, wo und mit wie vielen Leuten ich Sport mache.
- **Quelle:** Annahme (Julien, 08.12.2026), Vorbild Playtomic; die bisherige Liste hob das nächste Treffen nicht hervor.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK3 und AK5–AK11 getestet; AK4 mit der Kostenangabe entfallen, Issue #41; Handtests zu Kontrast und Kartenraster offen; `specs/F-54/spec.md`, Issue #25)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK5, AK9: Gegeben ein eigenes Treffen mit 3 von 8 Teilnehmenden. Wenn „Ich organisiere“ geöffnet wird, dann zeigt die Karte Zeit, Titel, Niveau und Dauer, Ort, „3/8“, „Ich organisiere“ und „Absagen“.
  - AK6–AK8, AK10, AK11: Gegeben kommende Treffen. Wenn die Seite geöffnet wird, dann nennt die Kachel das früheste mit Abstand („in 4 Tagen“); ein leerer Reiter „Ich nehme teil“ schlägt bis zu drei Treffen vor.

#### F-56 Vergangene Treffen nochmal organisieren
- **User Story:** Als Organisatorin möchte ich ein vergangenes Treffen mit einem Klick nochmal organisieren, damit ich ein regelmäßiges Treffen nicht jedes Mal neu einstellen muss, sondern nur das Datum wähle.
- **Quelle:** Annahme (Julien, 08.12.2026); wer jede Woche dasselbe Treffen anbietet, gibt sonst alles neu ein.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK6 getestet; Handtest bis zum Veröffentlichen offen; `specs/F-56/spec.md`)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK5: Gegeben ein beendetes Treffen. Wenn „Vergangen“ geöffnet wird, dann steht es nur dort und trägt „Nochmal organisieren“.
  - AK3, AK4, AK6: Gegeben `tom` wählt das beim „Feierabendkick“. Wenn das Formular öffnet, dann sind alle Angaben außer einer Hallenbuchung übernommen und der nächste gleiche Wochentag ist vorgeschlagen.

### Teilziel 5.3 Mindestzahl

#### F-25 Mindestteilnehmerzahl mit Status „Sucht noch Mitspielende“ / „Findet statt“
- **User Story:** Als Organisatorin möchte ich eine Mindestzahl festlegen, damit alle sehen, ob das Treffen stattfindet.
- **Quelle:** DR-3.2.1, DR-3.2.2 (Benachrichtigungsanteil in F-26/F-27); FB-06, FB-41.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1 E2E, AK2/AK3 Unit grün (vorgezogen, nicht Release 1))
- **Akzeptanzkriterien:**
  - AK1: Gegeben Mindestzahl 4 und 3 Teilnehmende. Wenn die Details angezeigt werden, dann steht dort „Sucht noch Mitspielende (noch 1)“ (Wortlaut am 06.12.2026 an die App angepasst).
  - AK2: Gegeben dasselbe Treffen. Wenn eine vierte Person beitritt, dann steht dort „Findet statt“.
  - AK3: Gegeben Mindestzahl 9 bei Kapazität 8. Wenn veröffentlicht wird, dann erscheint „Mindestzahl darf die Plätze nicht übersteigen“.

## E-6 Benachrichtigungen
Niemand geht umsonst los: Änderungen, Absagen und Zusagen erreichen die richtigen Personen. Ziel: Z2. Kanal ist Annahme (FB-20, FB-36: In-App reicht nicht immer).

Teilziele:
- 6.1 Für Teilnehmende: Hinweis bei Änderung oder Absage, E-Mail bei kurzfristiger Absage. (F-26, F-29)
- 6.2 Für Organisatoren: Hinweis bei Zu- und Absage und wenn die Mindestzahl fehlt. (F-27, F-28)
- 6.3 Nachricht an die Gruppe: Nachricht an alle Teilnehmenden (bewusst zurückgestellt). (F-30)

### Teilziel 6.1 Für Teilnehmende

#### F-26 In-App-Hinweis bei Änderung oder Absage
- **User Story:** Als Teilnehmer möchte ich in der App einen Hinweis bekommen, wenn sich Zeit oder Ort meines Treffens ändert oder es abgesagt wird, damit ich nicht umsonst losgehe.
- **Quelle:** SM-R14, DR-3.3.1, DR-3.3.2; FB-20, FB-36, FB-16.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` nimmt an Treffen A teil. Wenn der Organisator den Beginn von 18:00 auf 19:00 ändert, dann zeigt ihr Glockensymbol 1 neuen Hinweis „Treffen A: Beginn jetzt 19:00 Uhr“ mit Link zu A.
  - AK2: Gegeben A wird abgesagt. Wenn `lea` die App öffnet, dann sieht sie „Treffen A wurde abgesagt“.
  - AK3: Gegeben `tom` ist nicht angemeldet. Wenn A geändert wird, dann erhält `tom` keinen Hinweis.
  - AK4: Gegeben ein gelesener Hinweis. Wenn die Seite neu geladen wird, dann bleibt er in der Liste, aber ohne Neu-Markierung.

#### F-29 E-Mail bei kurzfristiger Absage
- **User Story:** Als Teilnehmerin möchte ich bei einer Absage kurz vor Beginn eine E-Mail bekommen, damit ich es auch ohne geöffnete App erfahre.
- **Quelle:** FB-36, FB-20. Kanal E-Mail statt Push: Annahme (kein kostenloser Push-Dienst festgelegt, C-4).
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit Beginn in 3 Stunden und Teilnehmerin `lea@example.org`. Wenn der Organisator absagt, dann wird genau eine E-Mail „Abgesagt: <Titel>“ an `lea@example.org` versandt (Test mit E-Mail-Attrappe).
  - AK2: Gegeben Beginn in 3 Tagen. Wenn abgesagt wird, dann wird keine E-Mail versandt, nur der In-App-Hinweis aus F-26.

### Teilziel 6.2 Für Organisatoren

#### F-27 Hinweis an Organisator bei Zu- und Absage
- **User Story:** Als Organisatorin möchte ich erfahren, wenn jemand zusagt oder absagt, damit ich weiß, ob mein Treffen angenommen wird.
- **Quelle:** DR-4.3.1 (60-Sekunden-Ziel offen), DR-4.2.1; FB-06, FB-55.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit 3 von 8. Wenn `tom` beitritt, dann erhält die Organisatorin den In-App-Hinweis „Tom ist dabei – 4 von 8“.
  - AK2: Gegeben `tom` zieht zurück. Wenn das gespeichert ist, dann erhält sie „Tom hat abgesagt – 3 von 8“.

#### F-28 Hinweis, wenn Mindestzahl 2 Stunden vor Beginn fehlt
- **User Story:** Als Organisator möchte ich 2 Stunden vor Beginn erinnert werden, wenn die Mindestzahl fehlt, damit ich rechtzeitig absagen kann.
- **Quelle:** DR-3.2.3 (Zeitgrenze Teamfestlegung).
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Beginn 18:00, Mindestzahl 4, 3 Teilnehmende. Wenn die Prüfung um 16:00 läuft, dann erhält der Organisator „Mindestzahl noch nicht erreicht (3 von 4)“.
  - AK2: Gegeben 4 Teilnehmende. Wenn die Prüfung um 16:00 läuft, dann wird kein Hinweis erzeugt.

### Teilziel 6.3 Nachricht an die Gruppe

#### F-30 Nachricht an alle Teilnehmenden
- **User Story:** Als Organisator möchte ich allen Teilnehmenden eine Nachricht schicken, damit ich nicht über WhatsApp organisieren muss.
- **Quelle:** FB-56. **Won't (Version 1)**, weil FB-40 und FB-21 ausdrücklich keinen Chat wollen und WhatsApp behalten, und weil Nachrichten Moderation und zusätzliche Datenschutzregeln brauchen. Erneut prüfen nach dem Nutzertest (P6).
- **Priorität / Größe / Release 1:** Won't / M / nein · **Status:** offen
- **Akzeptanzkriterien:** werden erst bei Aufnahme formuliert.

## E-7 Hallen finden und anfragen
Gruppen finden eine passende Halle, kennen die Kosten vorher und fragen sie ohne Hin und Her an. Eine Anfrage ist keine Buchung; verbindlich wird sie erst durch den Betreiber. Ziel: Z4. Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen: Die Hallenanfrage ist Teil des Geschäftsmodells und wird als Pilot gebaut. Die Belege bleiben schwach: Nur 1 von 4 Befragten nennt Platzsuche als Hauptproblem (FB-07), kein realer Betreiber hat zugesagt (FB-28), Hypothese H-3b ist offen. Hallen und Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28).

**Umsetzung (Hallenpilot, 07.12.2026, ADR-0011, ADR-0012, ADR-0013):** Das Team hat am 07.12.2026 „ganzer Pilot + Extras“
gewählt (F-33/F-34 von Could auf Should, F-35 von Won't auf Should). Der Pilot ist mit `7685d8a` in `develop` gemergt und im
Demo-Modus bedienbar. Er wurde vor dieser Gliederung mit eigenen AKs gebaut; Abweichungen stehen beim Status der Story.
Die Migrationen sind live, das menschliche Lesen von Rechten und Schema steht aus. Die Hochstufung stützt sich nur auf eine Annahme (FB-28, SIM-05
ist eine KI-Simulation); der Pilot wird in den Nutzertests P6/P7 mit echten Personen geprüft. Bestätigen läuft in der App mit
Betreiberkonto, nicht per E-Mail-Link (DR-5.3.1 bleibt Won't). Besondere Vorsicht: Rechte (RLS) und Schema (Migration `0003`).

Teilziele:
- 7.1 Hallen finden: Hallen mit Standort auf Karte und Liste, Filter nach Sportart und Zeit. (F-37, F-38, F-62)
- 7.2 Details und Konditionen: Ausstattung, Öffnungszeiten, Richt- und Mindestpreis, Stornobedingungen vor dem Absenden. (F-39, F-34)
- 7.3 Anfrage und Status: Anfrage stellen, Status verfolgen, stornieren, Hinweis bei Entscheidung. (F-33, F-40, F-41)
- 7.4 Gebuchte Halle nutzen: ein Treffen an eine bestätigte Hallenbuchung koppeln, Hallenkosten bezahlen (nur Demo). (F-50, F-64 bis F-67, F-73 bis F-76, F-78, F-79)

### Teilziel 7.1 Hallen finden

#### F-37 Hallen mit Standort auf Karte und Liste
- **User Story:** Als Gruppenverantwortliche möchte ich Sporthallen mit Standort auf einer Karte und in einer Liste sehen, damit ich weiß, wo meine Gruppe spielen kann.
- **Quelle:** FB-39 (Hallenbuchung ist in der Gruppe praktisch), SM-R15 (Sportstätten und Konditionen); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Hallen und Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-37/spec.md`, Issue #2). AK2a–AK2h getestet. AK1 weicht ab: zwei Testhallen „Halle Demo (Testdaten)“ und „Sporthalle Nord (Testdaten)“ statt drei, Adresse statt Stadtteil. AK3 weicht ab: „(Testdaten)“ im Namen und Schild „Testdaten“ statt „Testdaten – keine echte Halle“. AK4, AK5 und AK6 haben für den Bereich „Hallen“ keinen eigenen Test.
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Testhallen „Halle Demo Nord“, „Halle Demo Mitte“ und „Halle Demo Süd“. Wenn „Hallen“ geöffnet wird, dann zeigt die Karte drei Markierungen und die Liste drei Einträge mit Name, Stadtteil und Richtpreis („ab 25 € pro Stunde“), ohne Sportarten (Fassung 2 vom 07.12.2026: Sportarten entfernt).
  - AK2 (bis 07.12.2026, ersetzt durch AK2a–AK2h): ~~Gegeben die Karte mit „Halle Demo Nord“. Wenn ihre Markierung oder ihr Listeneintrag gewählt wird, dann öffnen sich die Hallendetails (F-39).~~
  - AK2a (Fassung 2, 07.12.2026): Gegeben die Liste der Hallen, keine ist offen. Dann zeigt jede Zeile nur Hallenname, Adresse und den Richtpreis hervorgehoben („25 € / Std.“), keine Sportarten. Wenn „Sporthalle Nord (Testdaten)“ angeklickt wird, dann klappt die Zeile auf und zeigt sofort den Belegungskalender (F-49), darunter „bis <Kapazität> Personen“ und „Betrieben von <Name der Betreiberin>“; keine Liste der Öffnungszeiten; die Seite bleibt `/entdecken`.
  - AK2b: Gegeben eine offene Halle. Wenn dieselbe Zeile erneut angeklickt wird, dann ist sie wieder zugeklappt.
  - AK2c: Gegeben „Sporthalle Nord (Testdaten)“ ist offen. Wenn „Halle Demo (Testdaten)“ angeklickt wird, dann schließt sich nur „Sporthalle Nord (Testdaten)“; „Halle Demo (Testdaten)“ klappt erst beim nächsten Klick auf.
  - AK2d (entfällt seit Fassung 2, 07.12.2026): ~~Knopf „Freie Zeiten ansehen“~~ – der Kalender erscheint beim Aufklappen sofort (AK2a). Der Hinweis „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“ steht beim Kalender.
  - AK2e: Gegeben eine offene Halle mit offenem Kalender. Wenn außerhalb der Hallenliste geklickt wird, dann sind Zeile und Kalender zugeklappt; Klicks innerhalb der offenen Zeile schließen nichts.
  - AK2f: Gegeben die Hallen-Marker auf der Karte. Wenn ein Marker angeklickt wird, dann wirkt das wie ein Klick auf die zugehörige Zeile.
  - AK2g: Gegeben eine offene Halle. Dann führt der Link „Halle anfragen“ zur Seite `/hallen/<id>` mit dem Anfrageformular.
  - AK2h: Gegeben die Liste. Wenn eine Zeile per Tastatur erreicht und Enter gedrückt wird, dann klappt sie auf; Escape klappt sie zu.
  - Änderung 07.12.2026 (Wunsch des Teams, Renat, freigegeben in `/aenderung`, Issue #2): AK2 durch AK2a–AK2h ersetzt; am selben Tag Fassung 2 von AK2a (Zeile ohne Sportarten, Kalender sofort) und AK2d entfällt; Spec `specs/F-37/spec.md`.
  - AK3: Gegeben Testdaten. Wenn die Seite angezeigt wird, dann tragen Seite und jede Halle den Hinweis „Testdaten – keine echte Halle“.
  - AK4: Gegeben die Kartenkacheln laden nicht (Netzwerkfehler simuliert). Wenn die Seite angezeigt wird, dann bleibt die Liste bedienbar und die Karte zeigt „Karte nicht verfügbar“ (wie F-08 AK3).
  - AK5: Gegeben keine Halle ist eingetragen. Wenn „Hallen“ geöffnet wird, dann erscheint „Noch keine Hallen eingetragen“.
  - AK6: Gegeben Bildschirmbreite 360 px. Wenn Karte und Liste angezeigt werden, dann gibt es kein horizontales Scrollen (NFR-3).

#### F-38 Hallen nach Sportart, Datum und Uhrzeit filtern
- **User Story:** Als Gruppenverantwortlicher möchte ich Hallen nach Sportart, Datum und Uhrzeit filtern, damit ich nur Hallen sehe, die für unsere Sportart zu dieser Zeit in Frage kommen.
- **Quelle:** FB-39 (Verfügbarkeit vorher sehen), FB-25 (freie Zeiten nie als garantiert anzeigen); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen (im Hallenpilot nicht gebaut: kein Filter für Hallen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben „Halle Demo Nord“ (Volleyball, Basketball) und „Halle Demo Süd“ (Fußball). Wenn Volleyball gewählt ist, dann zeigen Liste und Karte nur „Halle Demo Nord“.
  - AK2: Gegeben „Halle Demo Nord“ hat eine bestätigte Anfrage am 12.12.2026 18:00–20:00 und „Halle Demo Mitte“ keine. Wenn 12.12.2026, 18:00–19:00 gewählt ist, dann fehlt „Halle Demo Nord“ und „Halle Demo Mitte“ erscheint.
  - AK3: Gegeben „Halle Demo Mitte“ ist 08:00–22:00 geöffnet. Wenn 22:00–23:00 gewählt ist, dann erscheint sie nicht.
  - AK4: Gegeben eine Halle erscheint für eine gewählte Zeit. Wenn sie angezeigt wird, dann steht dabei „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“ (FB-25, wie F-33 AK4).
  - AK5: Gegeben keine Halle passt. Wenn gefiltert wird, dann erscheint „Keine passende Halle gefunden“ mit „Filter zurücksetzen“.

#### F-62 Halle in Entdecken auf Karte fokussieren mit Bildvorschau
- **Anforderung:** Beim Öffnen einer Halle zeigt die Karte ihren Standort und ihre Bilder.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026); Vorbild ist das Verhalten bei Treffen.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK4 getestet; Issue #54)
- **Akzeptanzkriterien:**
  - AK1, AK2: Gegeben eine Halle mit Bildern. Wenn sie in Liste oder Karte geöffnet wird, dann zoomt die Karte auf sie und ein Fenster zeigt das Titelbild zum Weiterblättern.
  - AK3: Gegeben eine Halle ohne Bilder. Wenn das Fenster öffnet, dann zeigt es Name und „Noch keine Bilder“.
  - AK4: Gegeben das offene Fenster. Wenn die Details geschlossen werden, dann schließt es sich mit.

### Teilziel 7.2 Details und Konditionen

#### F-39 Hallendetails mit Ausstattung, Richtpreis und Mindestpreis
- **User Story:** Als Gruppenverantwortliche möchte ich Ausstattung, Öffnungszeiten, Richtpreis und Mindestpreis einer Halle sehen, damit ich die Kosten kenne, bevor ich anfrage.
- **Quelle:** DR-5.4.1 (Richtpreis mit Angebotsvorbehalt), SM-R15; FB-27 (Preis vor dem Absenden), FB-39 (Kosten vorher sehen).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-39/spec.md`, Issue #9). Es fehlen Mindestdauer und Mindestpreis (AK1) und „Preis auf Anfrage“ (AK4, ein Preis ist Pflicht). AK5 weicht ab: Schild „Testdaten“. AK2 und AK3 sind vorhanden. Umgesetzt und getestet sind AK6–AK11 der Spec: kompakte Seite „Halle anfragen“ mit „Auf einen Blick“ und Lage der Halle.
- **Akzeptanzkriterien:**
  - AK1: Gegeben „Halle Demo Nord“ mit 25 € pro Stunde und Mindestdauer 1 Stunde. Wenn die Details geöffnet werden, dann steht dort „Richtpreis 25 € pro Stunde · Mindestbuchung 1 Stunde (ab 25 €)“.
  - AK2: Gegeben die Ausstattung „Umkleide, Duschen, 2 Volleyballnetze“. Wenn die Details geöffnet werden, dann sind alle drei Punkte aufgeführt.
  - AK3: Gegeben Adresse „Teststraße 1, Flensburg“, Sportarten Volleyball und Basketball, geöffnet Mo–Fr 08:00–22:00. Wenn die Details geöffnet werden, dann stehen Adresse, Sportarten und Öffnungszeiten dort.
  - AK4: Gegeben eine Halle ohne hinterlegten Preis. Wenn die Details geöffnet werden, dann steht „Preis auf Anfrage“ und „Anfrage stellen“ bleibt möglich.
  - AK5: Gegeben Testdaten. Wenn die Details geöffnet werden, dann steht „Testdaten – keine echte Halle“ sichtbar über dem Namen.

#### F-34 Preis und Stornobedingungen vor dem Absenden
- **User Story:** Als Gruppenverantwortlicher möchte ich Preis und Stornobedingungen vor dem Absenden sehen, damit es später keine Überraschung gibt.
- **Quelle:** DR-5.4.1, DR-5.4.2, SM-R15; FB-27, FB-39.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK4 getestet, Regeln lokal geprüft; `specs/F-34/spec.md`) · Priorität angehoben (Teamentscheidung vom 06.12.2026 (Renat) und 07.12.2026, ADR-0011, Bestätigung im Teamcall offen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Richtpreis 25 € pro Stunde für 2 Stunden. Wenn die Anfrage vorbereitet wird, dann steht vor dem Absenden „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“.
  - AK2: Gegeben Stornobedingungen sind hinterlegt. Wenn „Anfrage senden“ ohne bestätigtes Häkchen „Hallenregeln und Stornobedingungen gelesen“ gewählt wird, dann wird nicht gesendet.
  - AK3 (Ergänzung aus der Umsetzung): Hallenregeln und Stornobedingungen stehen auf der Seite der Halle oberhalb von „Anfrage senden“.
  - AK4 (Ergänzung aus der Umsetzung): Der beim Absenden gezeigte Richtpreis wird mit der Anfrage gespeichert (18:00–20:00 bei 25 €/Std. → 5000 Cent).

### Teilziel 7.3 Anfrage und Status

#### F-33 Hallenanfrage mit Status „Angefragt“
- **User Story:** Als Gruppenverantwortliche möchte ich eine Halle mit allen nötigen Angaben anfragen und sehen, dass sie noch nicht bestätigt ist, damit wir nicht vor einer belegten Halle stehen.
- **Quelle:** DR-5.1.1, DR-5.1.2, DR-5.2.1, SM-R16, NFR-7; FB-24, FB-25, FB-26, FB-39; Annahme (SIM-05).
- **Priorität / Größe / Release 1:** Should / L / nein · **Status:** umgesetzt (AK1–AK9 getestet, AK10 lokal geprüft; `specs/F-33/spec.md`, Issue #8) · Priorität angehoben (Teamentscheidung vom 06.12.2026 (Renat) und 07.12.2026, ADR-0011, Bestätigung im Teamcall offen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Testhalle „Halle Demo (Testdaten)“. Wenn Datum 2026-12-05, 18:00–20:00, Volleyball, 10 Personen, verantwortlich `Lea`, Kontakt `lea@example.org` abgesendet werden, dann steht die Anfrage mit „Angefragt – noch keine verbindliche Buchung“ unter „Meine Anfragen“.
  - AK2: Gegeben Ende 17:00 vor Beginn 18:00. Wenn abgesendet wird, dann erscheint „Das Ende muss nach dem Beginn liegen“ und nichts wird gespeichert.
  - AK3: Gegeben eine gesendete Anfrage. Wenn ihr Inhalt für den Betreiber erzeugt wird, dann enthält er nur Name und Kontakt der verantwortlichen Person, keine Daten weiterer Teilnehmender (NFR-7).
  - AK4: Gegeben eine angezeigte freie Zeit. Wenn sie angezeigt wird, dann steht dabei „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“.
  - AK5 (Ergänzung aus der Umsetzung): Termin in der Vergangenheit, außerhalb der buchbaren Zeitfenster, nicht angebotene Sportart, mehr Personen als die Kapazität, zu kurzer Name oder ungültiger Kontakt werden mit Meldung am Feld abgelehnt.
  - AK6 (Ergänzung aus der Umsetzung): Gäste sehen statt des Formulars „Zum Anfragen bitte anmelden.“ mit Link zur Anmeldung.
  - AK7 (Fassung 2): Das Formular hat kein Feld „Sportart“; Name und Kontakt kommen fest aus dem Konto („Kommt aus deinem Konto“).
  - AK8: Demo-Konten ohne E-Mail haben den Kontakt „Demo-Konto ohne E-Mail“; eine Anfrage ohne Sportart ist gültig.
  - AK9: Lokal und in Supabase werden Name und Kontakt aus dem Konto gesetzt; die Betreibersicht bleibt gleich.
  - AK10: Migration `0005` macht die Sportart freiwillig und setzt Name und Kontakt in `request_booking` aus dem Konto.
  - Änderung 07.12.2026 (Renat, Sammelfreigabe `/aenderung`, Issue #8): Anfrage ohne Sportart, Person aus dem Konto (AK7–AK10).

#### F-40 Meine Anfragen mit Status und Stornieren
- **User Story:** Als Gruppenverantwortliche möchte ich meine Hallenanfragen mit Status sehen und eine Anfrage oder bestätigte Buchung stornieren, damit ich weiß, woran ich bin, und keine Halle blockiere, die wir nicht mehr brauchen.
- **Quelle:** SM-R19 (Anfrage zurückziehen), DR-5.2.1; FB-24 (Anfrage ist keine Zusage), FB-39 (richtige Bestätigung); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK3, AK5 und AK6 getestet, AK4 lokal geprüft; `specs/F-40/spec.md`)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` hat Anfrage A „Angefragt“, B „Bestätigt“ und C „Abgelehnt“. Wenn sie „Meine Anfragen“ öffnet, dann stehen A, B und C mit diesen Status dort.
  - AK2: Gegeben die offene Anfrage A. Wenn `lea` „Stornieren“ wählt und den Dialog „Anfrage stornieren?“ bestätigt, dann hat A den Status „Storniert“ und ist beim Betreiber nicht mehr offen.
  - AK3: Gegeben die bestätigte Anfrage B, deren Beginn in der Zukunft liegt. Wenn `lea` „Stornieren“ wählt, dann weist der Dialog auf die Stornobedingungen der Halle hin. Bestätigt sie, dann hat B den Status „Storniert“ und die Zeit ist wieder frei. Nach Beginn ist Stornieren nicht mehr möglich.
  - AK4: Gegeben `tom` ist angemeldet. Wenn er per Datenbankaufruf die Anfragen von `lea` lesen will, dann lehnt die RLS-Regel ab (Integrationstest).
  - AK5: Gegeben `lea` hat keine Anfragen. Wenn sie „Meine Anfragen“ öffnet, dann erscheint „Noch keine Anfragen“ mit Link zu „Hallen“.
  - AK6 (Ergänzung 26.12.2026): Jede Anfrage ist eine Karte mit Termin, Halle, Status und Preis; die Gruppe „Kommend“ steht vor „Frühere“ (Einzelheiten in `specs/F-40/spec.md`).
  - Änderung 26.12.2026 (Teamentscheidung vom 26.12.2026 (Renat Schentler)): AK1 ohne Ablehnungsgrund; AK2 mit dem Wortlaut der App; AK3 erlaubt das Stornieren bestätigter Buchungen (vorher ausgeschlossen, SM-R29). Eine schon gezahlte Buchung lässt sich ebenfalls stornieren; eine automatische Erstattung gibt es nicht (Stripe-Demo, F-67).

#### F-41 Hinweis, wenn der Betreiber entschieden hat
- **User Story:** Als Gruppenverantwortlicher möchte ich einen Hinweis bekommen, sobald der Betreiber meine Anfrage bestätigt oder ablehnt, damit ich meiner Gruppe rechtzeitig Bescheid geben kann.
- **Quelle:** FB-24 (verbindlich erst nach Bestätigung), FB-39 (richtige Bestätigung). Nutzt die Hinweisliste aus F-26.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` hat eine Anfrage für „Halle Demo Nord“, Fr 12.12.2026 18:00–20:00. Wenn die Betreiberin bestätigt, dann zeigt das Glockensymbol von `lea` 1 neuen Hinweis „Halle Demo Nord: Anfrage für Fr, 12.12., 18:00–20:00 bestätigt“ mit Link zur Anfrage.
  - AK2: Gegeben dieselbe Anfrage wird abgelehnt. Wenn `lea` die App öffnet, dann sieht sie „Halle Demo Nord: Anfrage abgelehnt“ (ohne Grund, Teamentscheidung vom 26.12.2026 (Renat Schentler)).
  - AK3: Gegeben `tom` hat keine Anfrage bei dieser Halle. Wenn die Betreiberin entscheidet, dann erhält `tom` keinen Hinweis.

### Teilziel 7.4 Gebuchte Halle nutzen

#### F-50 Treffen an bestätigte Hallenbuchung koppeln
- **User Story:** Als Organisatorin möchte ich beim Erstellen eines Treffens meine bestätigte Hallenbuchung als Ort wählen, damit Ort und Zeit stimmen und Teilnehmende sehen, dass die Halle gebucht ist.
- **Quelle:** Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03); SM-R20. Vor dem Abgleich (ADR-0013) als F-38 geführt.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK6 getestet, Regeln lokal geprüft; `specs/F-50/spec.md`)
- **Akzeptanzkriterien:** (Einzelheiten und Werte in `specs/F-50/spec.md`)
  - AK1: Zur Auswahl stehen nur eigene, bestätigte, noch nicht begonnene Buchungen.
  - AK2: Die Wahl übernimmt Hallenname, Adresse, Kartenpunkt, Datum, Beginn und Ende.
  - AK3: Fremde, nicht bestätigte Buchungen oder ein Treffen außerhalb der Buchungszeit werden abgelehnt.
  - AK4: Das Treffen zeigt „Halle gebucht“.
  - AK5: Wird die Buchung storniert, zeigt das Treffen „Halle gebucht“ nicht mehr.
  - AK6: Wer keine bestätigte Buchung hat, sieht im Assistenten keine Auswahl „Gebuchte Halle verwenden“.

**Bezahl-Demo (F-64 bis F-67, F-70 bis F-83, ADR-0015):** Sie läuft nur im Demo-Modus mit Stripe-Testschlüsseln, echtes Geld fließt nicht. Kein Feedback stützt sie, FB-08 spricht dagegen, und das Nicht-Ziel „Bezahlung“ der Vision gilt weiter. Sie zählt deshalb nicht zum Produktumfang; Stakeholder ist das Entwicklungsteam.

#### F-64 Bestätigte Hallenbuchung per Stripe bezahlen (Testmodus, Demo-Modus, ein Zahler)
- **User Story:** Als Gruppenverantwortliche mit einer bestätigten Hallenbuchung möchte ich den Endpreis in der App per Stripe (Testmodus) bezahlen, damit die Kosten der Buchung geklärt sind, ohne dass jemand Geld per Hand weiterleitet.
- **Quelle:** Annahme (Paulo, 09.12.2026); das Team will zeigen, dass eine Buchung bis zur Bezahlung durchläuft.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK27 getestet; AK28, echte Testzahlung, am 26.12.2026 von Renat Schentler durchgeführt, ohne abgelegten Beleg; `specs/F-64/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4: Gegeben kein Stripe-Testschlüssel oder der Supabase-Modus. Wenn „Meine Anfragen“ geöffnet wird, dann ist vom Bezahlen nichts zu sehen.
  - AK5–AK16: Gegeben eine bestätigte Buchung mit Endpreis 50 €. Wenn die anfragende Person zahlt, dann genau 50 €; fremde Personen, bezahlte oder begonnene Buchungen und ungültige Beträge werden mit Meldung abgelehnt.
  - AK17–AK28: Gegeben die Rückkehr von Stripe. Wenn Person und Betrag stimmen, dann ist die Zahlung genau einmal verbucht und „Bezahlt: 50 €“ steht da, sonst wird nichts verbucht.

#### F-65 Voll bezahlen oder Anzahlung n % wählen
- **User Story:** Als organisierende Person einer bestätigten Hallenbuchung möchte ich einmal festlegen, ob in der App der volle Betrag oder nur eine Anzahlung von n % gezahlt wird, damit der Rest wie gewohnt vor Ort bezahlt werden kann.
- **Quelle:** Annahme (Paulo, 09.12.2026); eine Anzahlung sichert die Buchung ohne den ganzen Betrag vorab.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK12 getestet; `specs/F-65/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK7–AK12: Gegeben Endpreis 50 € und Anzahlung 20 %. Wenn `lea` bezahlt, dann steht dort „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“.
  - AK3–AK6: Gegeben 0 oder 100 %, eine Anzahlung unter 0,50 €, eine fremde Person oder eine vorhandene Zahlung. Wenn die Zahlungsart gespeichert wird, dann wird das mit Meldung abgelehnt.

#### F-66 Hallenbetrag auf die Teilnehmenden des Treffens aufteilen
- **User Story:** Als organisierende Person eines Treffens mit bestätigter Hallenbuchung möchte ich den Hallenbetrag auf die Teilnehmenden aufteilen, gleichmäßig oder mit eigenem Betrag je Person, damit jede Person weiß, was sie zahlt.
- **Quelle:** Annahme (Paulo, 09.12.2026); die Demo soll zeigen, dass sich Hallenkosten auf die Gruppe verteilen lassen.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK21 getestet, AK22 durch F-80 entfallen; `specs/F-66/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK3, AK15–AK18: Gegeben 100,01 € und drei Personen. Wenn gleichmäßig geteilt wird, dann zahlen sie 33,34 €, 33,34 € und 33,33 €; die Aufteilung bleibt nach dem Neuladen erhalten.
  - AK4–AK9: Gegeben eigene Beträge, die 110 € statt 120 € ergeben. Wenn gespeichert wird, dann erscheint „Die Anteile ergeben 110 €, die Buchung kostet 120 €. Es fehlen 10 €.“
  - AK10–AK14, AK19–AK21: Gegeben keine Bestätigung, kein passendes Treffen, eine fremde Person oder eine vorhandene Zahlung. Wenn aufgeteilt wird, dann wird das abgelehnt; ändert sich später die Teilnehmerliste, erscheint ein Hinweis.

#### F-67 Eigenen Anteil bezahlen und Stand „x von y bezahlt“
- **User Story:** Als teilnehmende Person eines Treffens mit aufgeteilten Hallenkosten möchte ich meinen Anteil sehen und per Stripe (Testmodus) bezahlen, und als organisierende Person möchte ich sehen, wie viele schon bezahlt haben, damit niemand Geld einsammeln muss.
- **Quelle:** Annahme (Paulo, 09.12.2026); erst wenn Teilnehmende selbst zahlen, nützt die Aufteilung aus F-66.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK14 getestet; `specs/F-67/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4, AK11–AK14: Gegeben zwei Anteile zu 25 €. Wenn `tom` bezahlt, dann steht bei ihm „Dein Hallenanteil: bezahlt“ und bei `lea` „1 von 2 bezahlt“.
  - AK5–AK10: Gegeben kein Anteil, ein bezahlter Anteil, eine stornierte Buchung, ein fremdes Konto oder ein falscher Betrag. Wenn bezahlt wird, dann wird nichts verbucht.

#### F-73 „Verbindlich buchen“: ein Einstieg, Freunde auswählen, Einladungen, „Komplett bezahlt“
- **User Story:** Als Person mit bestätigter Hallenbuchung möchte ich an einer Stelle „Verbindlich buchen“ wählen, ob ich allein (voll oder Anzahlung) oder mit ausgewählten Freunden zahle, damit jede Person ihren Anteil bezahlt und ich sehe, ob alle bezahlt haben.
- **Quelle:** Annahme (Paulo, 12.12.2026) nach dem Test der Demo.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK8 getestet; `specs/F-73/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK2–AK5, AK7: Gegeben `lea` wählt `tom` aus. Wenn sie speichert, dann sieht `tom` eine Einladung mit Halle und Anteil; ohne Auswahl erscheint „Wähle mindestens eine Person.“
  - AK1, AK6, AK8: Gegeben beide haben bezahlt. Wenn sie „Meine Anfragen“ öffnen, dann sehen beide „Komplett bezahlt“.

#### F-78 Zahlungsliste „wer hat was wann bezahlt“
- **User Story:** Als organisierende Person und als Betreiber möchte ich je Buchung sehen, wer wie viel und wann bezahlt hat, damit ich den Stand nachvollziehen kann.
- **Quelle:** Annahme (Paulo, 12.12.2026) nach dem Test der Demo.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK7 getestet; `specs/F-78/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4, AK7: Gegeben `lea` hat bezahlt und `tom` nicht. Wenn `lea` „Meine Anfragen“ öffnet, dann stehen dort „Lea · 25 € · Bezahlt“ mit Zeitpunkt und „Tom · 25 € · Offen“.
  - AK5, AK6: Gegeben eine Zahlung. Wenn eine eingeladene Person die Liste öffnet, dann sieht sie nur ihre Zeile; die Betreiberin sieht Anzeigenamen, aber keine Konto-Kennung und keine E-Mail (NFR-7).

`Tabelle: Kleinere Änderungen an Anfrage und Bezahl-Demo (Annahmen von Paulo, 12.12.2026, Pull Request #66, Einzelheiten in der jeweiligen Spec)`

| Story | Kern der Akzeptanzkriterien | Begründung | Priorität / Größe | Status |
| --- | --- | --- | --- | --- |
| F-74 Status „Bestätigt“, Knopf „Jetzt bezahlen“, Betrag in der Betreiberansicht | Gegeben eine bestätigte Buchung. Wenn „Meine Anfragen“ öffnet, dann stehen dort „Bestätigt“ und „Jetzt bezahlen“; erst der Klick zeigt die Zahlungsarten. | Wunsch nach dem Test der Demo | Could / S | umgesetzt (AK1–AK5 getestet) |
| F-75 Keine doppelte Hallenanfrage mit identischen Angaben (nur Demo-Modus) | Gegeben eine offene oder bestätigte Anfrage. Wenn dieselbe Person sie gleich wiederholt, dann erscheint „Diese Anfrage hast du schon gestellt.“ | gleiche Anfragen ließen sich beliebig oft senden | Should / S | umgesetzt (AK1–AK4 getestet) |
| F-76 Zahlbereich neu gestaltet (reine Gestaltung, ohne eigene AKs) | keine eigenen; die Tests zu F-64 bis F-74 gelten unverändert | nur Aussehen | Could / S | umgesetzt (ohne eigene AKs) |
| F-79 Zahlungen robust verbuchen und nie doppelt auslösen | Gegeben eine begonnene Zahlung. Wenn die Seite neu lädt, dann wird sie bei der Rückkehr genau einmal verbucht; bis dahin steht dort „Zahlung läuft noch.“ | man konnte trotz geleisteter Zahlung erneut zahlen | Should / M | umgesetzt (AK1–AK10 getestet) |

## E-8 Bereich für Hallenbetreiber
Betreiber pflegen ihre Hallen selbst und entscheiden über Anfragen; eine Hallenzeit wird nie doppelt bestätigt. Ziel: Z4. Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Die Betreiberin aus INT-03 will keinen zweiten Kalender pflegen (FB-28); deshalb pflegen Betreiber nur Stammdaten und entscheiden Anfragen, eine Belegung wird nicht gepflegt. Besondere Vorsicht: Rechte (RLS) – im Protokoll markieren.

Teilziele:
- 8.1 Betreiberzugang: Konto mit Betreiberrolle, sieht nur eigene Hallen und Anfragen. (F-42, F-55)
- 8.2 Halle pflegen: Adresse, Sportarten, Ausstattung, Preise, Storno und Öffnungszeiten. (F-43, F-61)
- 8.3 Anfragen entscheiden: Bestätigen oder ablehnen ohne Doppelbestätigung. (F-35, F-70, F-71, Demo-Daten F-72, F-77, F-80 bis F-83)
- 8.4 Belegung im Blick: Belegung je Halle aus den Anfragen abgeleitet, ohne zweiten Kalender. (F-49)

### Teilziel 8.1 Betreiberzugang

#### F-42 Betreiberzugang mit eigener Rolle
- **User Story:** Als Hallenbetreiberin möchte ich mich mit einem Betreiberkonto anmelden und nur meine eigenen Hallen und Anfragen sehen, damit fremde Anfragen und Daten geschützt bleiben.
- **Quelle:** Z4; DR-5.2.2 (nur der Betreiber bestätigt), NFR-7 (Datensparsamkeit); FB-26 (keine Daten aller Mitspielenden); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Hallen und Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28). Besondere Vorsicht: Rechte (RLS) – im Protokoll markieren.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-42/spec.md`). AK4 und AK5 erfüllt, der Datenbankschutz zu AK3 und AK4 ist lokal geprüft. AK1 und AK2 weichen ab: Einstieg „Betreiberbereich“ im Profil statt Menüpunkt „Mein Betrieb“, Route `/betreiber` statt `/betrieb`.
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Konto `betrieb@example.org` mit Betreiberrolle für „Halle Demo Nord“. Wenn es sich anmeldet, dann erscheint der Menüpunkt „Mein Betrieb“ mit „Halle Demo Nord“ und ihren offenen Anfragen.
  - AK2: Gegeben ein Konto ohne Betreiberrolle. Wenn es `/betrieb` direkt öffnet, dann erscheint „Kein Zugriff“ und keine Betreiberdaten.
  - AK3: Gegeben der Betreiber von „Halle Demo Süd“. Wenn er per Datenbankaufruf die Anfragen von „Halle Demo Nord“ lesen will, dann lehnt die RLS-Regel ab (Integrationstest).
  - AK4: Gegeben das Registrierformular. Wenn sich jemand registriert, dann gibt es keine Möglichkeit, sich selbst die Betreiberrolle zu geben; sie wird nur vom Team in der Datenbank vergeben.
  - AK5: Gegeben eine Anfrage mit 10 Personen. Wenn der Betreiber sie öffnet, dann sieht er Name und Kontakt der verantwortlichen Person, Sportart, Gruppengröße und Zeit, aber keine Daten weiterer Personen (NFR-7, wie F-33 AK3).

#### F-55 Betreiberbereich mit Übersichtskacheln und Karten
- **User Story:** Als Hallenbetreiberin möchte ich im Betreiberbereich sofort sehen, wie viele Anfragen offen sind und was diese Woche gebucht ist, damit ich nichts übersehe und den Bereich nicht erst durchscrollen muss.
- **Quelle:** Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54; offene Anfragen fielen bisher nicht auf.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK4, AK6 und AK7 getestet; AK5 gebaut, aber weder automatisch noch mit dokumentiertem Handtest geprüft; `specs/F-55/spec.md`, Issue #26)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK6: Gegeben offene Anfragen. Wenn der Bereich geöffnet wird, dann nennen Kacheln offene Anfragen, Buchungen dieser Woche und Hallen; ein Klick springt dorthin.
  - AK3, AK4, AK7: Gegeben eigene Hallen und Anfragen. Wenn die Karten angezeigt werden, dann nennen sie Kapazität, Richtpreis, Termin und Status; „Bestätigen“ und „Ablehnen“ gibt es nur bei offenen Anfragen.
  - AK5: Gegeben ein Betreiber ohne Halle. Wenn er den Bereich öffnet, dann stehen dort „Noch keine Halle angelegt“ und „Keine offenen Anfragen“.

### Teilziel 8.2 Halle pflegen

#### F-43 Halle pflegen
- **User Story:** Als Hallenbetreiber möchte ich Adresse, Sportarten, Ausstattung, Richtpreis, Mindestdauer, Stornobedingungen und Öffnungszeiten meiner Halle pflegen, damit Gruppen vor der Anfrage richtige Angaben sehen.
- **Quelle:** FB-26 (nötige Angaben), FB-27 (Preis und Stornobedingungen), FB-28 (kein zweiter Kalender: nur Stammdaten, keine Belegung pflegen); SM-R15.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-43/spec.md`, Issue #7). Die Mindestdauer aus der User Story fehlt. AK2–AK4 weichen im Wortlaut ab: eine Meldung je Feld statt „Pflichtfeld“, Richtpreis nur von 0 bis 500 €, Öffnungszeiten als Zeitfenster je Wochentag. AK1, AK5 und AK7–AK11 getestet, AK6 und AK12 lokal geprüft.
- **Akzeptanzkriterien:**
  - AK1: Gegeben „Halle Demo Nord“ mit 25 € pro Stunde. Wenn der Betreiber 30 € speichert, dann zeigen die Hallendetails „Richtpreis 30 € pro Stunde“ (F-39).
  - AK2: Gegeben das Formular ohne Namen oder ohne Adresse. Wenn gespeichert wird, dann wird nichts gespeichert und das leere Feld ist mit „Pflichtfeld“ markiert.
  - AK3: Gegeben der Preis `-5`. Wenn gespeichert wird, dann erscheint „Der Preis muss 0 € oder mehr betragen“ und nichts wird gespeichert.
  - AK4: Gegeben Öffnungszeit von 22:00 bis 08:00. Wenn gespeichert wird, dann erscheint „Das Ende muss nach dem Beginn liegen“.
  - AK5: Gegeben eine offene Anfrage, die mit Richtpreis 50 € gesendet wurde. Wenn der Betreiber den Preis ändert, dann zeigt die Anfrage weiter 50 € (Preis zum Zeitpunkt des Absendens).
  - AK6: Gegeben der Betreiber von „Halle Demo Süd“. Wenn er per Datenbankaufruf „Halle Demo Nord“ ändern will, dann lehnt die RLS-Regel ab (Integrationstest).
  - AK7 (Ergänzung aus der Umsetzung): Eine neu angelegte Halle mit Name, Adresse, Kartenpunkt, Sportarten, Kapazität, Richtpreis, Stornobedingungen, Hallenregeln und Zeitfenstern steht unter „Deine Hallen“ und für alle im Bereich „Hallen“.
  - AK8 (Ergänzung aus der Umsetzung): Weitere Feldregeln werden am Feld gemeldet: Länge von Name und Adresse, mindestens eine Sportart, Kapazität 2–200, Stornobedingungen 10–500 Zeichen, Hallenregeln höchstens 500 Zeichen, mindestens ein Zeitfenster, keine Überschneidung am selben Tag.
  - AK9 (Fassung 2): Ausstattung aus fester Auswahl (Fußballtore, Basketballkörbe, Volleyballnetz, Badmintonfelder, Tischtennisplatten, Umkleiden, Duschen) plus eigene Punkte; je 2–40 Zeichen, höchstens 20, keine Doppelten.
  - AK10: Das Formular zeigt die Auswahl als Kontrollkästchen und „Eigene Ausstattung“; Bedingungen stehen in „Hallenregeln“ (Hinweis am Feld); die Hallenseite zeigt den Abschnitt „Ausstattung“.
  - AK11: Beim Bearbeiten ist die gespeicherte Ausstattung angehakt; lokal und in Supabase wird sie gespeichert und gelesen.
  - AK12: Migration `0004` ergänzt die Spalte `equipment` mit Prüfung und den Parameter `p_equipment` von `save_venue`.
  - Änderung 07.12.2026 (Renat, Sammelfreigabe `/aenderung`, Issue #7): Ausstattung (AK9–AK12).

#### F-61 Hallenbilder hochladen und als Galerie zeigen
- **User Story:** Als Gruppenverantwortliche möchte ich Bilder einer Halle sehen, die der Betreiber hochlädt, damit ich vor der Anfrage weiß, wie sie innen und außen aussieht.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK8 im Demo-Modus getestet, AK5 zusätzlich auf lokalem PostgreSQL geprüft; ein Upload in den echten Dateispeicher von Supabase ist nie gelaufen; Issues #43 und #53)
- **Akzeptanzkriterien:**
  - AK1, AK2, AK6–AK8: Gegeben das Formular einer eigenen Halle. Wenn der Betreiber bis zu 8 Bilder (JPEG, PNG, WebP, je höchstens 5 MB) wählt und speichert, dann sind sie hochgeladen; er kann sie löschen und ein Titelbild festlegen.
  - AK3, AK4: Gegeben die Seite „Halle anfragen“. Wenn sie geöffnet wird, dann zeigt eine Galerie zuerst das Titelbild; ohne Bilder steht dort „Noch keine Bilder“.
  - AK5: Gegeben ein fremdes Konto. Wenn es Bilder ändern will, dann wird das abgelehnt.

### Teilziel 8.3 Anfragen entscheiden

#### F-35 Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung
- **User Story:** Als Betreiber möchte ich Anfragen bestätigen oder ablehnen, damit nur von mir bestätigte Termine verbindlich sind.
- **Quelle:** DR-5.2.2, SM-R17, SM-R18, NFR-6; FB-24 (verbindlich erst nach Bestätigung), FB-28 (keine Kooperationszusage, deshalb Pilot mit Testdaten). DR-5.3.1 (Bestätigen per E-Mail-Link ohne Konto) wird durch das Betreiberkonto aus F-42 ersetzt.
- **Priorität / Größe / Release 1:** Should / L / nein · **Status:** umgesetzt (AK1, AK2, AK4, AK6 und AK7 getestet, AK5 lokal geprüft: 50 von 50 Runden richtig; `specs/F-35/spec.md`) · vorher Won't, angehoben (Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine offene Anfrage für „Halle Demo Nord“, Fr 12.12.2026 18:00–20:00. Wenn die Betreiberin „Bestätigen“ wählt, dann hat die Anfrage den Status „Bestätigt“, und die Gruppenverantwortliche sieht „Bestätigt“ unter „Meine Anfragen“ (F-40).
  - AK2: Gegeben dieselbe offene Anfrage. Wenn die Betreiberin „Ablehnen“ wählt, dann hat die Anfrage den Status „Abgelehnt“.
  - AK3: entfallen (Teamentscheidung vom 26.12.2026 (Renat Schentler)): Einen Ablehnungsgrund gibt es nicht.
  - AK4: Gegeben zwei offene Anfragen für „Halle Demo Nord“ am 12.12.2026, 18:00–20:00 und 19:00–21:00, und die erste ist bestätigt. Wenn die Betreiberin bei der zweiten „Bestätigen“ wählt, dann erscheint „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ und die Anfrage bleibt „Angefragt“ (NFR-6).
  - AK5: Gegeben dieselben zwei Anfragen in zwei gleichzeitigen Sitzungen. Wenn beide gleichzeitig bestätigt werden, dann ist genau eine „Bestätigt“ und die andere bleibt „Angefragt“ mit Hinweis (Integrationstest, NFR-6).
  - AK6: Gegeben eine Anfrage, die die Gruppenverantwortliche inzwischen storniert hat (F-40 AK2). Wenn die Betreiberin ihren Bereich öffnet, dann steht die Anfrage als „Storniert“ dort und hat keine Schaltflächen zum Entscheiden.
  - AK7 (Ergänzung aus der Umsetzung): Nur der Betreiber der Halle entscheidet; eine bereits entschiedene Anfrage lässt sich nicht erneut entscheiden; nach Beginn lässt sich nichts mehr bestätigen.
  - Änderung 26.12.2026 (Teamentscheidung vom 26.12.2026 (Renat Schentler)): kein Ablehnungsgrund (AK2, AK3); AK4 und AK6 beschreiben das Verhalten der App.

#### F-71 Betreiberin legt beim Bestätigen den Endpreis fest
- **User Story:** Als Hallenbetreiberin möchte ich beim Bestätigen einer Anfrage den Endpreis festlegen, damit die Gruppe den verbindlichen Betrag bezahlt und nicht den unverbindlichen Richtpreis.
- **Quelle:** Annahme (Paulo, 09.12.2026); der Richtpreis steht unter Vorbehalt (DR-5.4.1). Teil der Bezahl-Demo (Teilziel 7.4).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK9 und AK11–AK14 getestet, AK10 durch F-80 entfallen; nur Demo-Modus; `specs/F-71/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK3, AK6–AK8, AK11, AK13, AK14: Gegeben eine Anfrage mit Richtpreis 50 €. Wenn die Betreiberin mit 45 € bestätigt, dann sieht `tom` „Endpreis 45 €“; der Richtpreis bleibt gespeichert.
  - AK1, AK2, AK5: Gegeben die Eingabe „-1“ oder „45,555“. Wenn bestätigt wird, dann erscheint eine Meldung am Feld und die Anfrage bleibt offen.
  - AK4, AK9, AK12: Gegeben Bezahlen ist nicht angeboten. Wenn bestätigt wird, dann fragt der Dialog keinen Endpreis ab.

#### F-70 Betreiberin sieht den Zahlungsstand je Buchung
- **User Story:** Als Hallenbetreiberin möchte ich bei jeder bestätigten Buchung sehen, ob sie bezahlt, teilweise bezahlt oder offen ist, damit ich weiß, was vor Ort noch zu klären ist.
- **Quelle:** Annahme (Paulo, 09.12.2026); nur der Zahlungsstand betrifft die Betreiberin. Teil der Bezahl-Demo (Teilziel 7.4).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK10 getestet; `specs/F-70/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK5, AK7, AK8: Gegeben 25 € von 50 € sind bezahlt. Wenn die Betreiberin die Buchung ansieht, dann steht dort „Zahlung: teilweise“; ohne Bestätigung oder Endpreis steht nichts.
  - AK6, AK9, AK10: Gegeben ein fremdes Konto. Wenn es den Stand abruft, dann wird das abgelehnt; auch die Betreiberin sieht weder E-Mail noch Konto-Kennung.

`Tabelle: Kleinere Änderungen im Betreiberbereich und an den Demo-Daten (Annahmen von Paulo, 12. und 13.12.2026, Pull Request #66, nur Demo-Modus, Einzelheiten in der jeweiligen Spec)`

| Story | Kern der Akzeptanzkriterien | Begründung | Priorität / Größe | Status |
| --- | --- | --- | --- | --- |
| F-72 Demo-Konto „Hallenbetreiber“ mit eigener Halle | Gegeben die Anmeldung als „Hallenbetreiber“. Wenn `tom` dessen Halle anfragt, dann lässt sich die Anfrage dort bestätigen. | Testen, ohne Nora zu benutzen | Could / S | umgesetzt (AK1–AK5 getestet) |
| F-77 Halle löschen (Demo-Modus) | Gegeben eine eigene Halle mit offenen Anfragen. Wenn sie nach Rückfrage gelöscht wird, dann ist sie weg und die Anfragen sind „Storniert – Halle wurde gelöscht“. | Testhallen wieder entfernen | Could / S | umgesetzt (AK1–AK6 getestet) |
| F-80 Feste Demo-Buchungen entfernen | Gegeben ein frischer Demo-Modus. Wenn die Anfragen geöffnet werden, dann sind alle Listen leer. | eine fest eingebaute Buchung verwirrte beim Testen | Could / M | umgesetzt (AK1–AK4 getestet) |
| F-81 Selbst gestellte Hallenanfragen bleiben im Browser, „Demo zurücksetzen“ | Gegeben eine eigene Anfrage. Wenn die Seite neu lädt, dann ist sie noch da; „Demo zurücksetzen“ löscht Anfragen und Zahlungen. | der Wechsel zu Stripe lädt die Seite neu | Should / M | umgesetzt (AK1–AK7 getestet) |
| F-82 Betreiberkarte: Zahlungsstatus farbig, Preiszeilen gestaltet | Gegeben bezahlte, teilweise bezahlte und offene Buchungen. Wenn die Karten angezeigt werden, dann ist das Schild grün, gelb oder neutral. | alle Schilder sahen gleich aus | Should / S | umgesetzt (AK1–AK3 getestet) |
| F-83 Bestätigte und bezahlte Hallenbuchungen unter „Meine Treffen“ | Gegeben eine eigene bestätigte, kommende Buchung. Wenn „Ich nehme teil“ geöffnet wird, dann steht sie dort mit Termin und Zahlungsstand, bei gekoppeltem Treffen nicht doppelt. | sie standen nur unter „Meine Anfragen“ | Should / S | umgesetzt (AK1–AK5 getestet) |

### Teilziel 8.4 Belegung im Blick

#### F-49 Belegungskalender je Halle
- **User Story:** Als Gruppenverantwortliche möchte ich sehen, wann eine Halle frei oder belegt ist, und als Betreiberin, welche Zeiten angefragt oder bestätigt sind, damit Anfragen zu freien Zeiten passen.
- **Quelle:** Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03); FB-25 (keine Garantie), NFR-7. Vor dem Abgleich (ADR-0013) als F-37 geführt. Die Belegung wird nicht gepflegt, sondern aus den Anfragen abgeleitet (passt zu FB-28: kein zweiter Kalender).
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK11 getestet, Regeln lokal geprüft; `specs/F-49/spec.md`, Issue #10)
- **Akzeptanzkriterien:** (Einzelheiten und Werte in `specs/F-49/spec.md`)
  - AK1: Gruppen sehen je Tag der nächsten 7 Tage nur „Frei“ und „Belegt“ (bestätigte Buchungen), ohne Namen.
  - AK2: Der Betreiber sieht „Frei“, „Angefragt“ und „Bestätigt“ mit verantwortlicher Person, Gruppengröße und Sportart.
  - AK3: Tage ohne Zeitfenster stehen als „Geschlossen“; der Kalender lässt sich um 7 Tage vor- und zurückblättern.
  - AK4: Die Belegung liefert Gruppen und Gästen nur bestätigte Zeitspannen ohne Personendaten, der Betreiberin auch Anfragen mit Kurzangabe.
  - AK5: Auf der Hallenseite zeigt der Kalender Lea „Belegt“ ohne fremde Namen, Nora „Angefragt“ und „Bestätigt“ mit Namen; Blättern um 7 Tage.
  - AK6 (Fassung 2): Der Kalender ist ein Raster: Zeilen = 7 Tage, Spalten = Stunden von der frühesten Öffnung bis zur spätesten Schließung; Zellen „frei“, „belegt“, „geschlossen“.
  - AK7: Jede Zelle besteht aus zwei halben Stunden und hat eine Beschriftung für Screenreader („Mo 18:00–19:00 belegt“).
  - AK8: Die Betreiberin sieht zusätzlich „angefragt“ und „bestätigt“ mit Kurzangabe; ohne Zeitfenster ist das Raster leer.
  - AK9: Hallenseite und offene Hallenzeile zeigen das Raster mit Legende „Frei · Belegt · Geschlossen“ (Betreiberin zusätzlich „Angefragt“, „Bestätigt“); Blättern bleibt.
  - AK10 (geändert durch F-39): Auf 360 px passt das ganze Raster ohne seitliches Wischen, die Seite scrollt nicht seitlich.
  - AK11: Die Betreiberin sieht unter dem Raster die Liste ihrer Anfragen und Buchungen der 7 Tage mit Namen; Gruppen sehen sie nicht.
  - Änderung 07.12.2026 (Renat, Sammelfreigabe `/aenderung`, Issue #10): Raster statt Textzeilen (AK6–AK10); nach dem Review ergänzt: AK7 stärkster Zustand je halbe Stunde, AK11, Muster statt nur Farbe.

## E-9 Vertrauen, Recht und Bedienbarkeit
SportMate wirkt vom ersten Aufruf an verständlich, verlässlich und seriös: klarer Einstieg, rechtliche Angaben, keine leeren oder technischen Seiten, bedienbar auch ohne Maus. Ziel: Z3, Z5.

Teilziele:
- 9.1 Einstieg: Startseite mit Erklärung und zwei Einstiegen, Demo-Modus ohne Server. (F-31, F-32)
- 9.2 Rechtliches: Impressum und Datenschutzerklärung. (F-44, F-45)
- 9.3 Robustheit und Barrierefreiheit: Fehlerseiten, einheitliche Zustände, Tastatur und Screenreader. (F-46, F-47, F-48)
- 9.4 Vertrauen unter Teilnehmenden: melden und blockieren. (F-63)

### Teilziel 9.1 Einstieg

#### F-31 Startseite mit Erklärung und zwei Einstiegen
- **User Story:** Als neuer Besucher möchte ich auf einer Startseite kurz erfahren, was SportMate ist, damit ich nicht mitten in die Anwendung geworfen werde.
- **Quelle:** FB-58, H-2; Inhalt nach Teamfeedback vom 23.11.2026 am Prototyp aus P3/P4 orientiert.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (Landing unter `/`, Entdecken unter `/entdecken`; AK1–AK9 E2E grün in `e2e/f-31-landing.spec.ts`, Komponententests `landing-view.test.tsx`). AKs am 23.11.2026 zweimal an Teamentscheidungen angepasst.
- **Akzeptanzkriterien:**
  - AK1: Gegeben `/`. Dann zeigt sie „Die Stadt ist das Spielfeld.“ mit einer wechselnden Sportzeile (bei „Bewegung reduzieren“ statisch), „So funktioniert's“ mit „Sportart wählen → Treffen finden → Bin dabei“ (je Titel und ein Satz) und die Einstiege „Treffen entdecken“ / „Treffen erstellen“, ohne Tab-Leiste; Seitentitel „SportMate – Sporttreffen in deiner Nähe“; kein „Flensburg“ im sichtbaren Text.
  - AK2: Gegeben die Startseite. Wenn „Treffen entdecken“ gewählt wird, dann öffnet sich `/entdecken` mit Karte und Trefferliste, „Entdecken“ ist in der Navigation aktiv.
  - AK3: Gegeben die Startseite. Wenn „Treffen erstellen“ gewählt wird, dann erscheint für Gäste die Anmeldung (F-02 AK4), für Angemeldete das Formular unter `/erstellen`.
  - AK4: Gegeben kommende Treffen mit freien Plätzen. Dann zeigt die Kartenvorschau 1–4 davon als Marker; Marker und Treffen-Karte (Titel, Tag/Uhrzeit, freie Plätze) führen zu `/treffen/[id]`. Mit Online-Karte fährt die Kamera nacheinander zu den Treffen und pausiert bei Hover, Fokus und außerhalb des sichtbaren Bereichs.
  - AK5: Gegeben keine kommenden Treffen oder ein Ladefehler. Dann zeigt die Vorschau keine Marker, sondern einen erklärenden Text; beide Einstiege bleiben sichtbar.
  - AK6: Gegeben 360 px Breite bzw. „Bewegung reduzieren“. Dann gibt es keinen horizontalen Überlauf bzw. die Seite lädt ohne Konsolen- oder Seitenfehler.
  - AK7: Der Kopf zeigt Gästen „Anmelden“ (→ `/anmelden`), Angemeldeten „Profil“; das Logo führt von überall zu `/`.
  - AK8: Abschluss „Zusammen geht mehr“ mit Einstieg nach `/entdecken`; die Fußzeile nennt „Hochschulprojekt WS 2026/27“, © OpenStreetMap-Mitwirkende, OpenFreeMap und dass Beispieltreffen fiktiv sind.
  - AK9: Gegeben „Was bringt dich in Bewegung?“ mit allen Sportarten. Wenn eine Sportart gewählt wird, öffnet sich `/entdecken?sport=<Sportart>` mit dieser Sportart vorgewählt, die Liste zeigt nur diese Sportart.

#### F-32 Lokaler Demo-Modus ohne Server
- **User Story:** Als Team möchte ich die App ohne Server mit gekennzeichneten Demodaten starten, damit Präsentationen und Tests unabhängig von Netz und Supabase funktionieren.
- **Quelle:** C-2, Z5, SM-R30; Präsentation 4 („Demodaten werden transparent gekennzeichnet“). Kein Nutzerfeedback.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1 E2E, AK2–AK4 Unit grün; AK4 zusätzlich manuell (TC-M-01))
- **Akzeptanzkriterien:**
  - AK1: Gegeben keine Supabase-Konfiguration. Wenn die App gestartet wird, dann läuft sie im Demo-Modus und zeigt oben dauerhaft „Demo-Modus – Anfragen und Zahlungen bleiben in diesem Browser, Treffen und Hallen springen beim Neuladen zurück“ (Text geändert durch F-81).
  - AK2: Gegeben der Demo-Modus. Wenn die Übersicht geladen wird, dann zeigt sie mindestens 6 Demotreffen mit allen Sportarten aus F-00, darunter mindestens ein ausgebuchtes und eines ohne Altersgruppe.
  - AK3: Gegeben der Demo-Modus. Wenn eine Demo-Person einem Treffen beitritt und die Seite neu lädt, dann ist der Ausgangszustand wiederhergestellt.
  - AK4: Gegeben Supabase-Konfiguration vorhanden. Wenn die App startet, dann erscheint kein Demo-Hinweis und Daten kommen aus Supabase.

### Teilziel 9.2 Rechtliches

#### F-44 Impressum
- **User Story:** Als Besucherin möchte ich ein Impressum finden, damit ich weiß, wer hinter SportMate steht und wie ich das Team erreiche.
- **Quelle:** rechtliche Vorgabe zur Anbieterkennzeichnung öffentlich erreichbarer Websites; genauer Umfang für ein Hochschulprojekt mit der Hochschule klären (offene Frage).
- **Priorität / Größe / Release 1:** Must / S / nein · **Status:** umgesetzt (AK1–AK4 getestet; Umfang für ein Hochschulprojekt mit der Hochschule zu klären, nicht rechtlich geprüft; Issue #70)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine beliebige Seite. Wenn in der Fußzeile „Impressum“ gewählt wird, dann öffnet sich `/impressum`.
  - AK2: Gegeben `/impressum`. Wenn sie angezeigt wird, dann nennt sie Projekt, Hochschule, Lehrveranstaltung, die verantwortlichen Personen (Niklas, Renat, Julien, Paulo) und als Kontakt den Link „SportMate auf GitHub“ (geändert 26.12.2026, Teamentscheidung).
  - AK3: Gegeben eine nicht angemeldete Person im Demo-Modus. Wenn sie `/impressum` öffnet, dann ist die Seite ohne Anmeldung lesbar.
  - AK4: Gegeben Anschrift und E-Mail sind leer (bewusst nicht genannt). Wenn `/impressum` angezeigt wird, dann fehlen ihre Zeilen, ohne Platzhalter. Nur wenn die Personen fehlen, steht dort „Angabe folgt vom Team“ (geändert 26.12.2026, Teamentscheidung).

#### F-45 Datenschutzerklärung
- **User Story:** Als Nutzer möchte ich nachlesen, welche Daten SportMate speichert und an wen sie gehen, damit ich entscheiden kann, ob ich ein Konto anlege.
- **Quelle:** C-1 (DSGVO: Einwilligung und Löschmöglichkeit), Qualitätsziel „Sicherheit und Datenschutz“; SM-R22; FB-14, FB-38 (Standort und persönliche Daten bleiben privat).
- **Priorität / Größe / Release 1:** Must / S / nein · **Status:** teilweise (AK1–AK4 getestet; den Text hat noch kein Mensch geprüft; Issue #70)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine beliebige Seite. Wenn in der Fußzeile „Datenschutz“ gewählt wird, dann öffnet sich `/datenschutz`, auch ohne Anmeldung.
  - AK2: Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann nennt sie die gespeicherten Daten (E-Mail, Anzeigename, Profilangaben, erstellte Treffen, Teilnahmen, Hallenanfragen), die Dienste Supabase (Konto und Datenbank), Vercel (Hosting), OpenFreeMap (Kartenkacheln) und Nominatim (Ortssuche) sowie die Rechte auf Auskunft und Löschung. Solange es „Konto löschen“ (F-04) nicht gibt, läuft die Löschung über den Kontakt (geändert 26.12.2026).
  - AK3: Gegeben das Registrierformular. Wenn es angezeigt wird, dann steht vor „Registrieren“ ein Link zur Datenschutzerklärung.
  - AK4: Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann erklärt sie, dass Suchorte nur für die aktuelle Suche verwendet und nicht gespeichert werden (SM-R22).

### Teilziel 9.3 Robustheit und Barrierefreiheit

#### F-46 Fehlerseiten mit Weg zurück
- **User Story:** Als Besucher möchte ich bei einem falschen Link oder einem Fehler eine verständliche Seite mit einem Weg zurück sehen, damit ich nicht auf einer leeren oder technischen Seite festhänge.
- **Quelle:** Annahme des Teams; ergänzt F-15 AK3 („Treffen nicht gefunden“) für alle übrigen Seiten.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Adresse `/gibt-es-nicht`. Wenn sie geöffnet wird, dann erscheint „Seite nicht gefunden“ mit den Links „Zur Startseite“ und „Treffen entdecken“, und der Server antwortet mit Status 404.
  - AK2: Gegeben ein unerwarteter Fehler beim Anzeigen einer Seite (im Test simuliert). Wenn er auftritt, dann erscheint „Etwas ist schiefgelaufen“ mit „Erneut versuchen“ und „Zur Startseite“, ohne technische Fehlermeldung.
  - AK3: Gegeben Bildschirmbreite 360 px. Wenn eine Fehlerseite angezeigt wird, dann gibt es kein horizontales Scrollen (NFR-3).

#### F-47 Einheitliche Lade-, Leer- und Fehlerzustände
- **User Story:** Als Nutzerin möchte ich überall gleich erkennen, ob etwas lädt, nichts gefunden wurde oder ein Fehler passiert ist, damit ich nie ratlos vor einer leeren Seite stehe.
- **Quelle:** Annahme des Teams; NFR-1 (ohne Hilfe zurechtfinden).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Datenbank antwortet erst nach 2 Sekunden (verzögert simuliert). Wenn „Entdecken“ geöffnet wird, dann erscheint bis zur Antwort „Treffen werden geladen …“ statt einer leeren Liste.
  - AK2: Gegeben die Datenbank antwortet mit einem Fehler. Wenn „Entdecken“, „Meine Treffen“ oder „Hallen“ geöffnet wird, dann erscheint „Das hat nicht geklappt“ mit „Erneut versuchen“; nach erfolgreichem Versuch erscheint die Liste.
  - AK3: Gegeben „Entdecken“, „Meine Treffen“, „Hallen“ und „Meine Anfragen“. Wenn sie geladen werden, dann verwenden alle dieselbe Ladeanzeige, denselben Fehlerbaustein und je einen Leerzustand mit Text und nächstem Schritt.
  - AK4: Gegeben die Ladeanzeige. Wenn ein Screenreader die Seite liest, dann wird „Treffen werden geladen“ angesagt (Rolle `status`).

#### F-48 Barrierearme Bedienung der Kernabläufe
- **User Story:** Als Nutzer mit Tastatur oder Screenreader möchte ich Treffen finden, beitreten und absagen können, damit SportMate auch ohne Maus und ohne perfekte Sicht nutzbar ist.
- **Quelle:** SM-R25 (Tastaturbedienung mit sichtbarem Fokus), NFR-3; Annahme des Teams zum Prüfwerkzeug.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben nur die Tastatur. Wenn ein Treffen gesucht, geöffnet, beigetreten und die Teilnahme zurückgezogen wird, dann gelingt das ohne Maus und der Fokus ist bei jedem Schritt sichtbar (SM-R25).
  - AK2: Gegeben Startseite, Entdecken, Treffendetails, Treffen erstellen und Anmelden. Wenn eine automatische Prüfung mit axe läuft, dann meldet sie keine Verstöße der Stufen „serious“ oder „critical“.
  - AK3: Gegeben Fließtext und Schaltflächen. Wenn ihr Kontrast gemessen wird, dann beträgt er mindestens 4,5:1.
  - AK4: Gegeben die Karte. Wenn ein Screenreader sie erreicht, dann verweist sie auf die gleichwertige Liste der Treffen.

### Teilziel 9.4 Vertrauen unter Teilnehmenden

#### F-63 Teilnehmende melden und blockieren, Sperre ab 3 Meldungen
- **User Story:** Als Organisatorin möchte ich Personen, die sich wiederholt eintragen und nicht erscheinen, melden und blockieren, damit sie meine Treffen nicht mehr belegen.
- **Quelle:** Wunsch des Teams vom 09.12.2026 (Annahme, nicht validiert); Bezug FB-55.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK8 getestet, Regeln lokal geprüft; `specs/F-63/spec.md`, Issue #62)
- **Akzeptanzkriterien:** vollständig in `specs/F-63/spec.md` (Kernpunkte: Blockieren verhindert Beitritt zu eigenen Treffen und entfernt aus kommenden; Liste mit „Freigeben“; Melden mit Grund nur bei gemeinsamem Treffen, einmal je Person; automatische Sperre ab 3 verschiedenen Meldenden).
