# SportMate – Anforderungen

## 1. Überblick

**Problem.** Wer spontan Sport machen will, findet oft keine passende Gruppe; Ort und Termin brauchen zusätzliche
Abstimmung (Präsentation 1, Folie 2; `docs/vision.md`, Abschnitt Problem). Absprachen laufen heute über Freunde und
WhatsApp-Gruppen, die bei vielen Personen unübersichtlich werden; Fremde lernt man so kaum kennen (FB-29).

**Wertversprechen.** SportMate zeigt offene Sporttreffen in Flensburg mit allen Angaben, die man vor dem Mitmachen mit
Fremden braucht (Niveau, Alter, Mitbringen, Treffpunkt, Organisator, freie Plätze). Man tritt mit einem Klick
bei. Wer Mitspieler sucht, stellt ein Treffen in wenigen Schritten ein und sieht automatisch, wer kommt
(`docs/vision.md`, Abschnitt Wertversprechen).

**Umfang.** Die Anforderungen sind in 9 Epics mit 81 Stories (F-01 bis F-83 ohne die zurückgestellten F-68 und F-69) gegliedert; 26 Use Cases beschreiben die
Abläufe dazu (Kapitel 6). Release 1 (Präsentation 5, 25.11.2026) umfasste 14 Stories (13 Must, 1 Should). Am 06.12.2026
wurden die Epics neu gegliedert und um Hallenanfrage, Betreiberbereich, Passwort-Rücksetzung, rechtliche Angaben und
robuste Fehlerzustände ergänzt (Kapitel 10; `docs/backlog.md`). 18 der 81 Stories gehören zu einer Bezahl-Demo, die nicht zum Produktumfang zählt (E-7).

## 2. Vorgehen: Erhebung und Validierung

### 2.1 Methoden und Runden

| Datum | Was wurde gezeigt | Wer (Rolle) | Methode | Ergebnis |
| --- | --- | --- | --- | --- |
| 2026-10-10 | Produktidee (keine Software) | Studentin und Anfängerin (INT-01), Organisator einer Basketball-Freizeitgruppe (INT-02), Betreiberin einer kleinen Sporthalle (INT-03) | halbstrukturierte Interviews, je 7 Fragen | FB-12 – FB-28 |
| 2026-10-11 | Produktidee | 4 Studierende in Flensburg, anonym | Online-Umfrage (Google Forms), 21 Fragen | FB-01 – FB-11 |
| spätestens 2026-10-11 | Produktidee, Idee Hallenbuchung | Studentin, 23, Volleyball (INT-04) | halbstrukturiertes Interview, 14 Fragen | FB-29 – FB-42 |
| spätestens 2026-10-27 | MVP-Demo (Next.js mit Demodaten: Liste, Filter, Karte, Details) | 2 Studenten, 1 Berufstätige, 1 Organisator | Ersteindruck mit Note 1–5 und Änderungswünschen | FB-43 – FB-58 |
| 2026-12-08 | Lauffähige App, Demo-Modus | 1 Studierender (NT1) | Nutzertest, 5 Aufgaben und Fragebogen | FB-59 – FB-67 |
| offen | Lauffähige App | 4 weitere Personen (Ziel 5) | Nutzertest nach Szenario FB-42 | – |

Quelle: `docs/feedback.md`, Abschnitt „Feedback-Runden“; Rohmaterial in `docs/feedback/roh/`.

### 2.2 Status der Quellen (wichtig für die Bewertung)

- Die Interviews INT-01 bis INT-04 gelten laut **verbindlicher Teamentscheidung** (dokumentiert am 23.11.2026) als reale
  Gespräche. Die Befragten antworteten oft nur kurz; das Team hat die Transkripte nachträglich mit KI sprachlich
  ausformuliert. In den Originaldateien und in den Unterlagen zu Präsentation 2 und 3 waren diese Interviews als
  „KI-Simulation“ (SIM-01 bis SIM-04) vermerkt; laut Team ist dieser Vermerk falsch (`docs/feedback.md`,
  „Hinweis zum Status der Quellen“). Die genauen Gesprächsdaten sind offen; die Datumsangaben sind die der Transkripte.
- Die Umfrage (4 Antworten) und die Feedbackrunde zum MVP sind reale Erhebungen.
- Das Interview mit einem Hallenbetreiber (SIM-05) ist eine KI-Simulation. Es zählt nicht als Feedback und wird nur als
  „Annahme (SIM-05)“ genannt.
- Aussagekraft: Die Umfrage hat n = 4 und ist nicht repräsentativ. Niemand hat eine Kontaktmöglichkeit für einen
  Prototyptest hinterlassen (FB-11).

### 2.3 Validierung

| Maßnahme | Wie | Nachweis |
| --- | --- | --- |
| Hypothesen an echten Personen prüfen | fünf Hypothesen H-1 bis H-5 mit Prüfmethode und Status | `docs/vision.md`, Abschnitt Hypothesen |
| Feedbackrunde mit lauffähiger Demo | vier Personen bewerten die MVP-Demo | FB-43 – FB-58 |
| Eindeutige, prüfbare Kriterien | jedes AK im Format Gegeben–Wenn–Dann mit konkreten Werten; Regeln des planner gegen Mehrdeutigkeit | `docs/backlog.md`, `specs/F-XX/spec.md` |
| Freigabe durch Menschen | Vision, Konsequenz je Feedback, Story-Liste je Epic und Spec je Story werden vom Team freigegeben | `docs/prozess.md`, Freigabepunkte 1, 2, 4, 5 |
| Prüfung der Kriterien durch Tests | jedes AK hat einen automatischen Test oder dokumentierten Handtest; der Testname nennt `F-XX AKn` | `docs/testing/testfaelle.md` |
| Nutzertest | 5 Personen, Ziel mindestens 4 von 5 ohne Hilfe in höchstens 2 Minuten (NFR-1) | Runde 1 (08.12.2026): 1 von 1 Person ohne Hilfe, Registrierung nicht getestet; 4 weitere Personen offen |

Stand der Freigaben: Für Vision, Backlog und einige frühe Specs (zum Beispiel F-01 und F-22) ist keine Freigabe dokumentiert. Bei
späteren Specs stehen Datum und Name im Kopf. Alle Feedback-Konsequenzen sind entschieden (Stand 26.12.2026).

## 3. Stakeholder und Ziele

### 3.1 Stakeholder

| Wer | Interesse | Wie eingebunden |
| --- | --- | --- |
| SH1 Sportinteressierte (zuerst Studierende in Flensburg) | spontan Mitspieler und Treffen finden, vorher wissen, worauf sie sich einlassen | Umfrage (4), Interviews INT-01, INT-04, Feedbackrunde MVP (drei Personen) |
| SH2 Organisierende eines Treffens | fehlende Mitspieler gewinnen, Überblick über Zu- und Absagen ohne WhatsApp-Chaos | Interview INT-02, Feedbackrunde MVP (eine Person), Umfrage-Frage 16 |
| SH3 Betreiber von Sportstätten | vollständige Anfragen, keine Doppelbuchung, kein Mehraufwand | Interview INT-03; SIM-05 nur Annahme |
| SH4 Entwicklungsteam (Julien, Renat, Paulo, Niklas) | im Semester umsetzbar, wartbar, testbar | Retros, Board |
| SH5 Lehrende des Software-Projekts | nachvollziehbare Software-Engineering-Artefakte, feste Präsentationstermine | Präsentationen P1–P7 |
| DSGVO (Quelle ohne Person) | Datensparsamkeit, Einwilligung, Löschung | Randbedingung C-1 |

Quelle: `docs/vision.md`, Abschnitt Stakeholder.

### 3.2 Zielbaum

**Oberziel Z0:** Menschen in Flensburg treiben spontan gemeinsam Sport.

Das Oberziel ist in fünf Unterziele zerlegt. Jedes Unterziel wird durch Epics (Teilziele) umgesetzt; ein Epic kann
mehreren Unterzielen dienen. Die Stories je Teilziel stehen in Kapitel 5.

**Z1: Passende Treffen in der Nähe schnell finden.** Neue Personen finden ohne Hilfe in höchstens 2 Minuten ein passendes Treffen und treten bei (NFR-1).

Teilziele (Epics):

- E-2 Treffen entdecken (2.1 Liste und Suche, 2.2 Filter, 2.3 Karte und Ort)
- E-5 Teilnahme (5.1 Beitreten und Zurückziehen, 5.2 Meine Treffen, 5.3 Mindestzahl)

**Z2: Fehlende Mitspieler gewinnen und Sicherheit, dass ein Treffen stattfindet.** Organisierende stellen ein Treffen in wenigen Schritten ein (NFR-2), kein Platz wird doppelt vergeben (NFR-5), und alle erfahren rechtzeitig von Änderungen.

Teilziele (Epics):

- E-4 Treffen organisieren (4.1 Erstellen, 4.2 Bearbeiten und Absagen, 4.3 Teilnehmende verwalten)
- E-5 Teilnahme (5.1 Beitreten und Zurückziehen, 5.2 Meine Treffen, 5.3 Mindestzahl)
- E-6 Benachrichtigungen (6.1 Für Teilnehmende, 6.2 Für Organisatoren, 6.3 Nachricht an die Gruppe)

**Z3: Vertrauen gegenüber Unbekannten.** Aussagekräftige Angaben zu Treffen, Organisator und Betreiber der App senken die Hemmschwelle (H-4); Bewertungen sind zurückgestellt (0 von 4 Nennungen).

Teilziele (Epics):

- E-1 Konto und Profil (1.1 Registrierung und Anmeldung, 1.2 Profil, 1.3 Eigene Daten)
- E-3 Treffen-Details (3.1 Infos zum Treffen, 3.2 Wer ist dabei, 3.3 Teilen und Anfahrt)
- E-9 Vertrauen, Recht und Bedienbarkeit (9.1 Einstieg, 9.2 Rechtliches, 9.3 Robustheit und Barrierefreiheit, 9.4 Vertrauen unter Teilnehmenden)

**Z4: Eine Sportfläche kommt ohne Hin und Her zustande.** Gruppen fragen eine Halle mit bekannten Kosten an; verbindlich wird sie erst durch den Betreiber (Anfrage statt Direktbuchung). Seit 06.12.2026 Teil des Umfangs (Teamentscheidung, Bestätigung im Teamcall offen); H-3b ist offen, Hallen sind Testdaten.

Teilziele (Epics):

- E-7 Hallen finden und anfragen (7.1 Hallen finden, 7.2 Details und Konditionen, 7.3 Anfrage und Status, 7.4 Gebuchte Halle nutzen)
- E-8 Bereich für Hallenbetreiber (8.1 Betreiberzugang, 8.2 Halle pflegen, 8.3 Anfragen entscheiden, 8.4 Belegung im Blick)

**Z5: Lauffähige, betreibbare Web-App (Projektziel).** Web-App auf Vercel mit echtem Konto (Supabase) und lokalem Demo-Modus; jede Must-Story mit mindestens einem automatisierten Test (NFR-8).

Teilziele (Epics):

- E-1 Konto und Profil (1.1 Registrierung und Anmeldung, 1.2 Profil, 1.3 Eigene Daten)
- E-9 Vertrauen, Recht und Bedienbarkeit (9.1 Einstieg, 9.2 Rechtliches, 9.3 Robustheit und Barrierefreiheit, 9.4 Vertrauen unter Teilnehmenden)

Quelle: `docs/vision.md`, Abschnitt Ziele; Zuordnung der Epics: `docs/backlog.md` (Feld „Ziel“ je Epic).

### 3.3 Hypothesen

| ID | Annahme | Prüfung | Status | Beleg |
| --- | --- | --- | --- | --- |
| H-1 | Bedarf: Sportinteressierte in Flensburg haben Schwierigkeiten, passende Mitspieler oder Treffen zu finden. | Umfrage, Interviews | bestätigt (vorläufig, n = 4 + Interviews) | FB-01, FB-02, FB-29, FB-12 |
| H-2 | Bedienbarkeit: Neue Personen finden ohne Hilfe in höchstens 2 Minuten ein Treffen und treten bei. | Nutzertest mit 5 Personen | offen; Gegenhinweise zur MVP-Version, erster positiver Hinweis durch NT1 (1 Person) | FB-44, FB-58, FB-54, FB-11, FB-66 |
| H-3a | Organisierende würden selbst ein Treffen einstellen. | Umfrage, Interviews | als Absicht bestätigt (3 von 4 „Ja“) | FB-05, FB-37, FB-53, FB-21 |
| H-3b | Betreiber sind offen für einen Buchungstest. | Gespräch mit realem Betreiber | offen; keine Kooperationszusage | FB-24, FB-25, FB-28 |
| H-4 | Klare Angaben senken die Hemmschwelle, mit Fremden Sport zu machen. | Interviews, Feedbackrunde | bestätigt durch mehrere Aussagen | FB-03, FB-12, FB-15, FB-31, FB-49, FB-51 |
| H-5 | Personen bleiben nur, wenn sie regelmäßig passende Treffen finden. | Nutzung nach Pilot | offen (im Semester nicht prüfbar) | FB-41, FB-21, FB-17 |

## 4. Notation

Die Anforderungen sind in mehreren, sich ergänzenden Formen dokumentiert:

| Form | Wo | Warum diese Form |
| --- | --- | --- |
| Vision mit Problem, Zielbaum (Oberziel → Unterziele → Epics → Teilziele), Hypothesen, Stakeholdern | `docs/vision.md` | Gemeinsames Verständnis, Quelle aller Epics; Hypothesen machen prüfbar, was noch Annahme ist |
| User Story „Als … möchte ich …, damit …“ | je Story im Backlog und in der Spec | beschreibt Bedarf aus Nutzersicht und klein genug für eine Umsetzungseinheit (Cohn 2004, laut `docs/management/praktiken.md`) |
| Herkunft je Story | Feld „Quelle“ (FB-xx, H-x, Z-x, DR/NFR/SM-R oder „Annahme“) | macht sichtbar, ob eine Anforderung belegt ist |
| Use Case mit Ziel, Akteuren, nummerierten Schritten und Ausnahmen (a, b) | Kapitel 6, `docs/requirements/use-cases.md` | zeigt den ganzen Ablauf über mehrere Stories hinweg, mit allen Abzweigungen; Use-Case-Diagramme geben den Überblick je Bereich |
| Szenario | Abschnitt „Szenario“ der Spec | konkreter Ablauf mit Personen und Werten, verständlich für Außenstehende |
| Akzeptanzkriterien im Format Gegeben–Wenn–Dann | je Story, nummeriert AK1 … AKn | eindeutig prüfbar mit konkreten Werten; jedes AK wird zu einem Test mit gleichem Namen |
| Messbare Qualitätsanforderungen | NFR-Tabelle mit Prüfmethode | Qualität wird überprüfbar statt Wunsch |
| MoSCoW-Priorität und Größe S/M/L | Backlog-Übersicht | Verhandlung des Umfangs bei festen Terminen |
| Traceability-Tabellen | `docs/requirements/traceability.md`, Feedback-Register | Herkunft und Verbleib jeder Anforderung |
| UML-Anwendungsfalldiagramm | Abschnitt 5.0 (Übersicht) und 6.2 (je Epic) | Überblick für Außenstehende: wer (Akteur) was (Anwendungsfall) mit dem System tut, welche Fälle andere einschließen (`«include»`) oder erweitern (`«extend»`) |

Gemeinsame Begriffe für alle Akzeptanzkriterien (`docs/backlog.md`): Niveaus „Alle Niveaus“, „Anfänger“,
„Fortgeschritten“, „Erfahren“; Altersgruppen „unter 20“, „20–25“, „26–30“, „31–40“, „über 40“, leer = offen für alle;
Kapazität 2–50 Plätze einschließlich organisierender Person; freie Plätze = Kapazität − Teilnehmende; Zeiten in
Europe/Berlin; „jetzt“ ist in jedem Testfall fest vorgegeben; jede Story gilt für den Supabase- und den Demo-Modus, wenn nichts anderes dabeisteht (zum Beispiel bei der Bezahl-Demo).

Beispiel einer vollständigen Spec (F-22, `specs/F-22/spec.md`): Story, Herkunft, Szenario („Lea öffnet ein Treffen mit
4 von 5 belegten Plätzen und tritt bei … Tom erhält ‚Leider gerade ausgebucht.‘“), Akzeptanzkriterien mit Testebene,
Qualitätsanforderung Q1 (NFR-5: keine Überbuchung), Randbedingungen, Nicht enthalten, Entwurf, offene Fragen und
Zuordnung Kriterium → Ebene → Test → Datei.

## 5. Anforderungen je Epic und Story

### 5.0 Anwendungsfalldiagramm

Das Diagramm fasst die Stories als
Anwendungsfälle zusammen und ordnet sie den vier Akteuren zu. Innerhalb der Systemgrenze „SportMate“ steht oben, was in
Release 1 enthalten ist (Status siehe Abschnitt 8.2), unten der Hallenpilot (E-7 und E-8).
Die Hallen darin sind Testdaten. Die Story-IDs stehen im jeweiligen
Anwendungsfall. Die Detaildiagramme je Epic stehen in Abschnitt 6.2.

```mermaid
flowchart LR
  Gast["«actor»<br/>Gast<br/>(ohne Konto)"]
  Mitglied["«actor»<br/>Mitglied<br/>(angemeldet)"]
  Organisator["«actor»<br/>Organisator"]
  Betreiber["«actor»<br/>Betreiber<br/>(Sportstätte)"]
  Mitglied -->|«generalisiert»| Gast
  Organisator -->|«generalisiert»| Mitglied
  Betreiber -->|«generalisiert»| Mitglied

  subgraph SYS["Systemgrenze: SportMate"]
    subgraph R1["Release 1"]
      UC1(("Treffen suchen<br/>und filtern<br/>F-05 bis F-09"))
      UC2(("Treffen-Details<br/>ansehen<br/>F-12 bis F-14"))
      UC3(("Registrieren /<br/>anmelden<br/>F-01"))
      UC4(("Treffen<br/>beitreten<br/>F-22"))
      UC5(("Freie Plätze<br/>prüfen<br/>F-22"))
      UC6(("Teilnahme<br/>zurückziehen<br/>F-23"))
      UC7(("Meine Treffen<br/>ansehen<br/>F-24"))
      UC8(("Treffen<br/>erstellen<br/>F-17"))
      UC9(("Eingaben<br/>prüfen<br/>F-17"))
      UC10(("Treffen<br/>absagen<br/>F-18"))
      UC11(("Teilnehmerliste<br/>sehen<br/>F-20"))
    end
    subgraph R2["Hallenpilot E-7/E-8 (Pilot auf Annahmebasis)"]
      UC12(("Halle<br/>anfragen<br/>F-33"))
      UC13(("Preis und Storno<br/>bestätigen<br/>F-34"))
      UC14(("Halle<br/>pflegen<br/>F-42, F-43, F-61, F-77"))
      UC15(("Anfrage bestätigen<br/>oder ablehnen<br/>F-35"))
      UC16(("Belegungskalender<br/>ansehen<br/>F-49"))
      UC17(("Anfrage<br/>stornieren<br/>F-40"))
      UC18(("Treffen mit gebuchter<br/>Halle erstellen<br/>F-50"))
    end
  end

  Gast --- UC1
  Gast --- UC2
  Gast --- UC3
  Mitglied --- UC4
  Mitglied --- UC6
  Mitglied --- UC7
  Organisator --- UC8
  Organisator --- UC10
  Organisator --- UC11
  Organisator --- UC12
  Organisator --- UC17
  Organisator --- UC16
  Betreiber --- UC14
  Betreiber --- UC15
  Betreiber --- UC16

  UC4 -.->|«include»| UC5
  UC3 -.->|«extend» Gast will beitreten| UC4
  UC8 -.->|«include»| UC9
  UC12 -.->|«include»| UC13
  UC18 -.->|«extend» bestätigte Buchung vorhanden| UC8
```

Abbildung: Anwendungsfalldiagramm SportMate (Release 1 und Hallenpilot)

Abbildungsregeln, weil Mermaid keinen eigenen Diagrammtyp für Anwendungsfälle hat: Akteure sind Rechtecke mit dem
Stereotyp `«actor»` außerhalb der Systemgrenze; Anwendungsfälle sind Kreise (Ersatz für die UML-Ellipse) innerhalb des
Subgraphen „Systemgrenze“; durchgezogene Linien sind Assoziationen; gestrichelte Pfeile mit `«include»` zeigen vom
Basisfall auf den eingeschlossenen Fall, `«extend»` vom erweiternden Fall auf den Basisfall (UML 2). Die Generalisierung
`«generalisiert»` bedeutet: Ein Mitglied kann alles, was ein Gast kann; ein Organisator alles, was ein Mitglied kann
(wer ein Treffen erstellt, braucht ein Konto). „Anmelden“ erweitert „Treffen beitreten“, weil ein Gast beim Drücken von
„Jetzt teilnehmen“ zur Anmeldung geführt wird (F-02, AK in Abschnitt E-1). Der Betreiber ist ein Mitglied mit der Rolle
„Betreiber“; sie wird nur vom Team in der Datenbank vergeben, nicht von der Person selbst (F-42 AK4; im Demo-Modus gibt es
dafür den Umschalter „Demo: als Betreiber ansehen“). „Treffen mit gebuchter Halle
erstellen“ erweitert „Treffen erstellen“, weil der Assistent die Auswahl „Gebuchte Halle verwenden“ nur anbietet, wenn eine
eigene bestätigte Buchung vorliegt (F-50 AK1, AK6). Den Belegungskalender (Raster Tage × Stunden) sehen beide Seiten, aber verschieden:
Gruppen nur „Frei“/„Belegt“/„Geschlossen“, der Betreiber zusätzlich „Angefragt“ und darunter die Liste seiner Anfragen und Buchungen mit Kurzangaben (F-49 AK1/AK2, AK9, AK11).

Was das Diagramm bewusst weglässt: offene Stories (z. B. F-10 Umkreis, F-19 Bearbeiten, F-26 bis F-30 Hinweise), Profil (F-03), Startseite (F-31),
Demo-Modus (F-32) und Bezahl-Demo sowie „Meine Anfragen ansehen“ (F-40) und „Hallen finden“ (F-37, F-39; Detaildiagramme in 6.2).

Die Stories stammen aus `docs/backlog.md` (Stand 26.12.2026). Jedes Epic nennt sein Ziel und seine Teilziele, darunter stehen die Stories. Szenario
und Testzuordnung stehen in der Spec, soweit eine genannt ist (`specs/`). Eine Story ist „umgesetzt“, wenn jedes AK durch einen automatischen Test oder
einen dokumentierten bestandenen Handtest abgedeckt ist. „Teilweise“ nennt den Grund: Ein AK fehlt, weicht ab, ist ungeprüft oder lief nie mit dem
echten Dienst. „Lokal geprüft“ heißt: Die Datenbankregeln wurden am 26.12.2026 auf lokalem PostgreSQL geprüft (`docs/testing/supabase-pruefung.md`);
die Oberfläche der Hallen-, Profil- und Meldefunktionen ist im Supabase-Modus nicht geprüft.

### E-1 Konto und Profil
Wer mitmachen will, braucht ein Konto; stöbern geht ohne. Das Konto bleibt schlank: E-Mail, Passwort, Anzeigename und freiwillige Sportangaben. Ziel: Z3, Z5.

Teilziele:
- 1.1 Registrierung und Anmeldung: Konto anlegen, anmelden, abmelden, Passwort zurücksetzen; ohne Konto stöbern. (F-01, F-02, F-36)
- 1.2 Profil: Anzeigename, Sportarten mit Niveau und Altersgruppe, ohne private Daten preiszugeben. (F-03)
- 1.3 Eigene Daten: Konto und eigene Daten selbst löschen. (F-04)

#### Teilziel 1.1 Registrierung und Anmeldung

##### F-01 Registrieren, anmelden, abmelden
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

##### F-02 Ohne Konto stöbern, Anmeldung erst beim Mitmachen
- **User Story:** Als neue Besucherin möchte ich Treffen ohne Konto ansehen und erst beim Mitmachen zur Anmeldung geleitet werden, damit ich vorher prüfen kann, ob es passende Angebote gibt.
- **Quelle:** DR-1.1.4, SM-R27 (Rücksprung), SM-R21; FB-35.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK4 Akzeptanztests grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine nicht angemeldete Person und 3 kommende Treffen. Wenn sie die Treffenübersicht öffnet, dann sieht sie alle 3 Treffen und deren Details ohne Anmeldeaufforderung.
  - AK2: Gegeben eine nicht angemeldete Person in den Details von Treffen `t-volleyball-1`. Wenn sie „Jetzt teilnehmen“ wählt, dann erscheint die Anmeldung und sie ist nicht Teilnehmerin.
  - AK3: Gegeben AK2. Wenn sie sich erfolgreich anmeldet, dann ist sie zurück in den Details von `t-volleyball-1` (Teilnahme wird nicht automatisch ausgelöst).
  - AK4: Gegeben eine nicht angemeldete Person. Wenn sie „Treffen erstellen“ wählt, dann erscheint die Anmeldung statt des Formulars.

##### F-36 Passwort vergessen und zurücksetzen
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

#### Teilziel 1.2 Profil

##### F-03 Profil mit Anzeigename, Sportarten, Niveau, Altersgruppe
- **User Story:** Als Sportinteressierte möchte ich einen Anzeigenamen sowie meine Sportarten mit Niveau und meine Altersgruppe angeben, damit andere sehen, wer ich bin, ohne private Daten preiszugeben.
- **Quelle:** DR-1.2.1, DR-1.2.2, DR-1.2.3, SM-R02 (Konflikt F07: Umfang öffentlicher Felder); FB-38, FB-35 (kein Pflicht-Langprofil).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK10, AK12 und AK13 getestet, AK11 entfallen; Datenbankregeln lokal geprüft; `specs/F-03/spec.md`, Issue #61)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine angemeldete Person. Wenn sie Anzeigename `Lea`, Sportart Volleyball mit Niveau „Anfänger“ und Altersgruppe „20–25“ speichert, dann zeigt ihr Profil genau diese Werte.
  - AK2: Gegeben das Profilformular. Wenn der Anzeigename `L` (1 Zeichen) lautet, dann wird nicht gespeichert und „2–40 Zeichen“ erscheint.
  - AK3: Gegeben ein gespeichertes Profil. Wenn eine andere Person es ansieht, dann sieht sie Anzeigename, Sportarten mit Niveau und Altersgruppe, aber weder E-Mail noch Geburtsdatum.
  - AK4: Gegeben eine neu registrierte Person ohne Profilangaben. Wenn sie einem Treffen beitreten will, dann ist das ohne Ausfüllen des Profils möglich.
  - AK5–AK13 (Ergänzung vom 09. und 26.12.2026, vollständig in der Spec): Kurztext, Ort, Kennzahlen, öffentliches Profil unter `/profil/<id>` mit Link aus der Teilnehmerliste, eigene Sportarten; AK11 entfallen.

#### Teilziel 1.3 Eigene Daten

##### F-04 Konto und eigene Daten löschen
- **User Story:** Als Nutzerin möchte ich mein Konto löschen, damit meine Daten nicht weiter gespeichert werden.
- **Quelle:** C-1 (DSGVO, Löschmöglichkeit). Kein Feedback, rechtliche Vorgabe.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine angemeldete Person mit Teilnahme an einem kommenden Treffen. Wenn sie „Konto löschen“ bestätigt, dann ist sie abgemeldet, die Anmeldung mit ihren Zugangsdaten schlägt fehl und das Treffen hat einen Teilnehmenden weniger.
  - AK2: Gegeben eine Person, die ein kommendes Treffen organisiert. Wenn sie „Konto löschen“ wählt, dann erscheint der Hinweis „Sage zuerst deine Treffen ab“ und nichts wird gelöscht.

### E-2 Treffen entdecken
Sportinteressierte finden in kurzer Zeit ein passendes Treffen in ihrer Nähe, als Liste oder auf der Karte. Ziel: Z1.

Teilziele:
- 2.1 Liste und Suche: Kommende Treffen mit freien Plätzen, Freitextsuche. (F-05, F-09, F-60)
- 2.2 Filter: Sportart, Zeitraum, Niveau und Altersgruppe mit verständlichem Leerzustand. (F-06, F-07, F-58)
- 2.3 Karte und Ort: Treffen auf der Karte, Suche nach Ort und Umkreis, optional mit Gerätestandort. (F-08, F-10, F-11)

#### Teilziel 2.1 Liste und Suche

##### F-05 Liste kommender Treffen
- **User Story:** Als Sportinteressierter möchte ich alle kommenden Treffen in einer Liste mit freien Plätzen sehen, damit ich schnell ein Treffen finde, bei dem noch Platz ist.
- **Quelle:** SM-R03, DR-2.1.3, DR-2.1.4 (Konflikt F03: begonnene Treffen werden nicht gezeigt); FB-33, FB-46, FB-47, FB-29.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK3, AK5 E2E grün, AK4 Unit (TC-U-14) grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben jetzt = 2026-11-25 10:00 und Treffen A (heute 18:00), B (morgen 12:00), C (gestern 18:00), D (heute 12:00, abgesagt). Wenn die Liste geladen wird, dann zeigt sie genau A, dann B.
  - AK2: Gegeben Treffen A mit Kapazität 10 und 5 Teilnehmenden. Wenn die Liste angezeigt wird, dann steht auf der Karte von A „5 von 10 Plätzen frei“.
  - AK3: Gegeben Treffen A (heute 18:00, ausgebucht 10 von 10) und B (morgen 12:00, 3 frei) und Sortierung „Ausgebuchte zuletzt“ (Standard). Wenn die Liste angezeigt wird, dann steht B vor A und A trägt „Ausgebucht“.
  - AK4: Gegeben jetzt = 2026-11-25 18:00 und Treffen A mit Beginn 18:00. Wenn die Liste geladen wird, dann ist A nicht enthalten.
  - AK5 (ergänzt 23.11.2026, Test TC-A-56): Gegeben die Startseite. Wenn nacheinander „Meine Treffen“, „Treffen erstellen“, „Profil“ und „Entdecken“ in der Tab-Leiste angeklickt werden, dann öffnet sich jeweils das Ziel und „Entdecken“ ist am Ende als aktuelle Seite markiert.

##### F-09 Freitextsuche
- **User Story:** Als Sportinteressierter möchte ich nach einem Wort suchen, damit ich ein Treffen wiederfinde, von dem ich gehört habe.
- **Quelle:** Annahme des Teams, nicht validiert (Suchfeld bereits im Datenmodell F-00).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK2 E2E grün (vorgezogen, nicht Release 1))
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen „Beachvolleyball Solitüde“ und „Feierabendlauf Hafen“. Wenn `hafen` eingegeben wird, dann zeigt die Liste nur „Feierabendlauf Hafen“ (Groß-/Kleinschreibung egal, Suche in Titel, Treffpunkt, Beschreibung).
  - AK2: Gegeben Suchtext `   ` (nur Leerzeichen). Wenn gesucht wird, dann zeigt die Liste alle Treffen.

##### F-60 Stadt der Treffen in Entdecken anzeigen
- **Anforderung:** Jede Treffen-Karte in „Entdecken“ zeigt die Stadt des Treffpunkts statt der ganzen Adresse.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1 und AK2 getestet; Issue #40)
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen in Flensburg. Wenn die Liste angezeigt wird, dann steht auf seiner Karte „Flensburg“.
  - AK2: Gegeben ein Treffen ohne bekannte Stadt. Wenn die Liste angezeigt wird, dann entfällt die Angabe ohne Platzhalter.

#### Teilziel 2.2 Filter

##### F-06 Filter Sportart und Zeitraum mit Leerzustand
- **User Story:** Als Sportinteressierte möchte ich nach Sportarten und Zeitraum filtern, damit ich nicht durch unpassende Treffen scrollen muss.
- **Quelle:** DR-2.2.1, DR-2.2.2, DR-2.2.3, SM-R04, SM-R28; FB-32, FB-43, FB-21.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1, AK2, AK4, AK5 E2E grün, AK2/AK3 zusätzlich Unit/Komponente)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen Fußball, Volleyball, Laufen. Wenn die Sportarten Volleyball und Laufen gewählt sind, dann zeigt die Liste genau Volleyball und Laufen (ODER-Verknüpfung).
  - AK2: Gegeben jetzt = Mittwoch 2026-11-25 10:00 und Treffen am 25.11. 18:00, 26.11. 18:00, 29.11. 10:00, 02.12. 10:00. Wenn „Heute“ gewählt ist, dann nur 25.11.; „Morgen“ nur 26.11.; „Diese Woche“ 25.11., 26.11. und 29.11.
  - AK3: Gegeben dieselben Treffen. Wenn das Datum 2026-12-02 gewählt ist, dann zeigt die Liste nur das Treffen vom 02.12.
  - AK4: Gegeben Sportart Basketball gewählt und kein Basketball-Treffen. Wenn gefiltert wird, dann erscheint „Keine Treffen gefunden“ mit dem Link „Selbst ein Treffen erstellen“.
  - AK5: Gegeben Filter Volleyball + „Heute“. Wenn „Filter zurücksetzen“ gewählt wird, dann zeigt die Liste wieder alle kommenden Treffen.

##### F-07 Filter Niveau und Altersgruppe
- **User Story:** Als Sportinteressierte möchte ich nach Niveau und Altersgruppe filtern, damit ich mit Leuten spiele, die zu mir passen.
- **Quelle:** DR-2.3.1, DR-2.3.2; FB-03 (Alter 3/4, Niveau 2/4), FB-12, FB-50.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK3 E2E grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit Niveau „Anfänger“, „Fortgeschritten“, „Alle Niveaus“. Wenn „Anfänger“ gewählt ist, dann zeigt die Liste „Anfänger“ und „Alle Niveaus“.
  - AK2: Gegeben Treffen mit Altersgruppe „20–25“, „31–40“ und ohne Altersgruppe. Wenn „20–25“ gewählt ist, dann zeigt die Liste „20–25“ und das Treffen ohne Altersgruppe.
  - AK3: Gegeben Niveau „Erfahren“ und Altersgruppe „unter 20“ gewählt, kein passendes Treffen. Wenn gefiltert wird, dann erscheint der Leerzustand aus F-06 AK4.

##### F-58 Altersangabe als Empfehlung
- **User Story:** Als Sportinteressierte möchte ich erkennen, dass die Altersangabe eine Empfehlung ist, damit ich auch außerhalb der Altersgruppe teilnehme, ohne mich ausgeschlossen zu fühlen.
- **Quelle:** FB-63 (Nutzertest NT1); freigegeben am 08.12.2026 von Renat Schentler. Art „ändern“: ändert die Altersanzeige aus F-12 (AK2) und die Auswahl beim Erstellen (F-17); Filter F-07 unverändert.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK5 grün, gemergt am 09.12.2026 mit #34, Kurzform auf Karten mit „Jahre“ #56; `specs/F-58/spec.md`, Issue #33)
- **Akzeptanzkriterien:** vollständig in `specs/F-58/spec.md` (Kernpunkt: „Empfohlen: 20–25 Jahre“ in Liste und Detailansicht).

#### Teilziel 2.3 Karte und Ort

##### F-08 Karte mit denselben Treffen wie die Liste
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

##### F-10 Ortssuche und Umkreis ohne Standortfreigabe
- **User Story:** Als Studentin möchte ich einen Stadtteil eingeben und einen Umkreis wählen, ohne meinen Standort freizugeben, damit ich nur Treffen in erreichbarer Nähe sehe.
- **Quelle:** DR-2.1.2, DR-2.4.1, SM-R06, SM-R22; FB-14, FB-04 (2–10 km), FB-32.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben der Umkreisfilter. Wenn er geöffnet wird, dann bietet er 2, 5, 10 und 20 km an, 5 km ist vorausgewählt.
  - AK2: Gegeben Suchpunkt Flensburg-Mürwik und Treffen in 1,8 km, 4,9 km und 7 km Entfernung, Umkreis 5 km. Wenn gefiltert wird, dann zeigt die Liste die Treffen in 1,8 km und 4,9 km.
  - AK3: Gegeben keine Standortfreigabe. Wenn `Weiche` als Stadtteil gewählt wird, dann wird die Karte auf Weiche zentriert und der Umkreis von dort berechnet.
  - AK4: Gegeben eine Suche mit Suchpunkt. Wenn sie ausgeführt wurde, dann ist der Suchpunkt weder im Konto noch in der Datenbank gespeichert (Integrationstest, SM-R22).

##### F-11 Optional eigenen Gerätestandort verwenden
- **User Story:** Als Sportinteressierter möchte ich für eine einzelne Suche meinen Standort freigeben können, damit ich keinen Ort eintippen muss.
- **Quelle:** DR-2.1.1, SM-R22; FB-14 (nur für eine einzelne Suche, nicht dauerhaft).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Freigabe wird erteilt (Position 54.79 N, 9.43 O simuliert). Wenn „Meinen Standort verwenden“ gewählt wird, dann wird die Karte darauf zentriert.
  - AK2: Gegeben die Freigabe wird verweigert. Wenn „Meinen Standort verwenden“ gewählt wird, dann erscheint „Standort nicht freigegeben – gib einen Ort ein“ und die Ortssuche aus F-10 ist fokussiert.
  - AK3: Gegeben eine Suche mit Gerätestandort. Wenn eine andere Person das Treffen ansieht, dann sieht sie diesen Standort nirgends.

### E-3 Treffen-Details
Vor der Zusage sehen Interessierte alles, was sie für eine sichere Entscheidung brauchen: wann, wo, für wen, und wer organisiert. Ziel: Z3. Hypothese H-4.

Teilziele:
- 3.1 Infos zum Treffen: Treffpunkt, Zeit, Niveau, Altersangabe, freie Plätze und Mitbringen. (F-12, F-13)
- 3.2 Wer ist dabei: Organisator erkennbar, ohne Kontaktdaten preiszugeben. (F-14)
- 3.3 Teilen und Anfahrt: Link teilen und Route zum Treffpunkt öffnen. (F-15, F-16)

#### Teilziel 3.1 Infos zum Treffen

##### F-12 Detailansicht mit Treffpunkt, Niveau, eindeutiger Altersangabe und freien Plätzen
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

##### F-13 Kosten, Mitbringen und „Was erwartet dich?“
- **User Story:** Als Neue in Flensburg möchte ich sehen, ob ein Treffen etwas kostet, was ich mitbringen muss und was mich erwartet, damit ich ohne Überraschungen hingehe.
- **Quelle:** FB-49, FB-31, FB-15, FB-52, FB-30, FB-22, H-4. Neue Felder gegenüber DR/SM-R.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK2–AK4 grün; AK1 entfallen und AK2 geändert, weil die Kostenangabe mit Issue #41 entfiel; AKs am 26.12.2026 nachgezogen)
- **Akzeptanzkriterien:**
  - AK1 (entfallen durch Issue #41): Die Angabe „Kostenlos“ wird nicht mehr angezeigt.
  - AK2 (geändert durch Issue #41): Gegeben ein Treffen, für das noch Kosten gespeichert sind (3,50 €). Wenn die Details angezeigt werden, dann steht dort kein Betrag.
  - AK3: Gegeben Mitbringen „Hallenschuhe, Wasser“. Wenn die Details angezeigt werden, dann steht dort „Mitbringen: Hallenschuhe, Wasser“; bei leerem Feld „Mitbringen: nichts Besonderes“.
  - AK4: Gegeben Beschreibung „Lockeres Spiel, Neue sind willkommen“. Wenn die Details angezeigt werden, dann steht der Text unter „Was erwartet dich?“ als reiner Text (eingegebenes `<b>` erscheint wörtlich, SM-R23).

#### Teilziel 3.2 Wer ist dabei

##### F-14 Organisator im Treffen erkennen
- **User Story:** Als Sportinteressierte möchte ich sehen, wer ein Treffen organisiert, damit ich nicht zu völlig Unbekannten an einen unbekannten Ort gehe.
- **Quelle:** SM-R05; FB-51, FB-38, FB-15.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (AK2 grün; AK1 nur „Organisiert von …“, ohne Anzahl organisierter Treffen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Organisator mit Anzeigename `Max`, der 3 weitere vergangene Treffen organisiert hat. Wenn die Details angezeigt werden, dann steht dort „Organisiert von Max · 4 Treffen organisiert“.
  - AK2: Gegeben derselbe Organisator. Wenn die Details angezeigt werden, dann erscheinen weder E-Mail noch andere Kontaktdaten.

#### Teilziel 3.3 Teilen und Anfahrt

##### F-15 Link zu einem Treffen teilen
- **User Story:** Als Organisator möchte ich einen Link zu meinem Treffen kopieren, damit meine bestehende WhatsApp-Gruppe sich direkt dort anmelden kann.
- **Quelle:** SM-R27; FB-21.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (nur AK3 (unbekannter Link) umgesetzt und grün; „Link kopieren“ fehlt)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen `t-volleyball-1`. Wenn „Link kopieren“ gewählt wird, dann enthält die Zwischenablage `<Basis-URL>/treffen/t-volleyball-1` und „Link kopiert“ erscheint.
  - AK2: Gegeben dieser Link. Wenn er in einem neuen Browser ohne Anmeldung geöffnet wird, dann erscheinen die Details von `t-volleyball-1`.
  - AK3: Gegeben ein Link `/treffen/gibt-es-nicht`. Wenn er geöffnet wird, dann erscheint „Treffen nicht gefunden“ mit Link zur Übersicht.

##### F-16 Route zum Treffpunkt in Karten-App öffnen
- **User Story:** Als Teilnehmerin möchte ich die Route zum Treffpunkt öffnen, damit ich den Ort finde.
- **Quelle:** DR-2.5.2.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen bei 54.7749 N, 9.4500 O. Wenn „Route öffnen“ gewählt wird, dann öffnet sich in neuem Tab eine OpenStreetMap-Routen-URL mit diesen Zielkoordinaten.

### E-4 Treffen organisieren
Wer Mitspieler sucht, stellt selbst ein Treffen ein und behält es bis zum Termin im Griff. Ziel: Z2. Hypothese H-3a.

Teilziele:
- 4.1 Erstellen: Treffen mit Sportart, Ort, Zeit, Plätzen und Niveau veröffentlichen. (F-17, F-51, F-52, F-57, F-59)
- 4.2 Bearbeiten und Absagen: Angaben ändern oder das Treffen absagen. (F-18, F-19)
- 4.3 Teilnehmende verwalten: Sehen, wer kommt, und bei Bedarf Personen entfernen. (F-20, F-21)

#### Teilziel 4.1 Erstellen

##### F-17 Treffen erstellen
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

##### F-57 Erstellen-Assistent: Endzeit und sichtbare Fehler
- **User Story:** Als Organisatorin möchte ich, dass das Ende beim Verschieben des Beginns mitwandert und ich Fehler sofort finde, damit ich ein Treffen ohne Suchen und ohne falsche Angaben veröffentliche.
- **Quelle:** FB-59, FB-61, FB-62 (Nutzertest NT1), KI-gestützter Probelauf 08.12.2026; freigegeben am 08.12.2026 von Renat Schentler, am selben Tag verkleinert (Überblick → F-59). Art „ändern“: ändert F-17 (AK2, AK3).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK9 grün, gemergt am 09.12.2026 mit #36; `specs/F-57/spec.md`, Issue #32)
- **Akzeptanzkriterien:** vollständig in `specs/F-57/spec.md` (Kernpunkte: Ende wandert mit dem Beginn, Treffpunkt bleibt Pflicht mit klarerem Hinweis, Sprung und Fokus zum ersten fehlerhaften Feld).

##### F-59 Überblick vor dem Veröffentlichen
- **User Story:** Als Organisatorin möchte ich vor dem Veröffentlichen alle Angaben in einem Überblick sehen und dort ändern können, damit ich Ort, Datum und Uhrzeit abschließend prüfe.
- **Quelle:** FB-60 (Nutzertest NT1); aus F-57 ausgegliedert am 08.12.2026 von Renat Schentler.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen (keine Spec, kein Issue)

##### F-51 Eigene Sportart beim Erstellen eines Treffens
- **User Story:** Als Organisatorin möchte ich beim Erstellen eines Treffens eine eigene Sportart eingeben können, wenn meine Sportart nicht in der Auswahl steht, damit ich auch dafür Mitspielende finde.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), nicht validiert; freigegeben am 07.12.2026 (Sammelfreigabe `/aenderung`).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK6 getestet, AK7 lokal geprüft; `specs/F-51/spec.md`, Issue #3)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4: Gegeben „Andere Sportart“ ist gewählt. Wenn „Deine Sportart“ 2–30 Zeichen hat, dann wird sie ohne Rand-Leerzeichen übernommen, „volleyball“ als „Volleyball“; sonst erscheint „Bitte eine Sportart mit 2–30 Zeichen angeben.“
  - AK5, AK6: Gegeben ein Treffen mit eigener Sportart. Wenn Liste, Karte oder Details angezeigt werden, dann steht sie dort mit neutralem Symbol; im Filter gehört sie zu „Weitere“.
  - AK7: Gegeben eine leere Sportart oder eine mit 31 Zeichen. Wenn sie direkt in die Datenbank geschrieben wird, dann lehnt die Regel aus Migration `0007` sie ab.

##### F-52 Treffpunkt über PLZ und Ort suchen, Straße optional
- **User Story:** Als Organisatorin möchte ich beim Erstellen PLZ und Ort (und auf Wunsch die Straße) eingeben, damit die Nadel sofort an die richtige Stelle springt und ich nur noch fein verschieben muss.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), passt zu FB-14; freigegeben am 07.12.2026 (Sammelfreigabe `/aenderung`), Entscheidung ADR-0014.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK9 mit Beispielliste und Testersatz geprüft; die Suche lief nie dokumentiert gegen den echten Dienst Nominatim, Handtest M1 offen; `specs/F-52/spec.md`, Issue #4)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK3: Gegeben „24103“ und „Kiel“. Wenn „Suchen“ gewählt wird, dann springen Karte und Nadel dorthin und lassen sich verschieben; die Straße ist freiwillig und wird nie gespeichert.
  - AK4–AK6: Gegeben eine leere Eingabe, ein unbekannter Ort oder ein nicht erreichbarer Dienst. Wenn gesucht wird, dann erscheint je eine eigene Meldung und der Punkt bleibt unverändert.
  - AK7–AK9: Gegeben mehrere Suchen. Wenn sie laufen, dann geht höchstens eine Anfrage pro Sekunde an den Dienst, nur auf Knopfdruck; der Demo-Modus sucht in einer Beispielliste ohne Netz.

#### Teilziel 4.2 Bearbeiten und Absagen

##### F-18 Eigenes Treffen absagen
- **User Story:** Als Organisator möchte ich mein Treffen absagen, damit niemand umsonst zum Treffpunkt kommt.
- **Quelle:** DR-3.3.2, SM-R09, SM-R21; FB-20, FB-41.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1 E2E, AK2 Unit/Integration, AK3 Supabase-Integration (echte DB, 285/285) grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `max` organisiert ein kommendes Treffen mit 4 Teilnehmenden. Wenn er „Treffen absagen“ bestätigt, dann ist der Status „Abgesagt“, das Treffen verschwindet aus Liste und Karte und erscheint bei den 4 Teilnehmenden unter „Meine Treffen“ als „Abgesagt“.
  - AK2: Gegeben ein abgesagtes Treffen. Wenn jemand beitreten will, dann wird das abgelehnt.
  - AK3: Gegeben `lea` ist nicht Organisatorin. Wenn sie per direktem Datenbankaufruf (Supabase-Client mit ihrem Token) das Treffen absagen will, dann lehnt die RLS-Regel ab und der Status bleibt unverändert (Integrationstest).

##### F-19 Eigenes Treffen bearbeiten
- **User Story:** Als Organisator möchte ich Zeit, Ort und Plätze meines Treffens ändern, damit es zu geänderten Bedingungen passt.
- **Quelle:** DR-3.3.1, SM-R08; FB-19, FB-57.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit Kapazität 10 und 6 Teilnehmenden. Wenn der Organisator die Kapazität auf 12 ändert, dann zeigt es „6 von 12 Plätzen frei“.
  - AK2: Gegeben dasselbe Treffen. Wenn er die Kapazität auf 5 ändert, dann wird nicht gespeichert und „Mindestens 6 – so viele sind schon angemeldet“ erscheint.
  - AK3: Gegeben ein bereits begonnenes Treffen. Wenn er es bearbeiten will, dann ist „Bearbeiten“ nicht verfügbar.
  - AK4: Gegeben eine andere Person als der Organisator. Wenn sie die Änderung per Datenbankaufruf versucht, dann lehnt die RLS-Regel ab.

#### Teilziel 4.3 Teilnehmende verwalten

##### F-20 Teilnehmerliste sehen
- **User Story:** Als Organisatorin möchte ich sehen, wer zugesagt hat, damit ich ohne Rückfragen weiß, wer kommt.
- **Quelle:** SM-R13; FB-18, FB-37, FB-56, FB-38 (nur Namen).
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** teilweise (AK1/AK2 Unit und Supabase-Integration grün; AK3 ohne eigenen Test)
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit Teilnehmenden `Lea`, `Max`, `Tom`. Wenn die Organisatorin oder eine Teilnehmende die Details öffnet, dann sieht sie die drei Anzeigenamen.
  - AK2: Gegeben eine nicht teilnehmende Person. Wenn sie die Details öffnet, dann sieht sie nur „3 Teilnehmende“, keine Namen.
  - AK3: Gegeben die Liste. Wenn sie angezeigt wird, dann enthält sie keine E-Mail-Adressen.

##### F-21 Teilnehmende aus eigenem Treffen entfernen
- **User Story:** Als Organisator möchte ich eine Person aus meinem Treffen entfernen, damit der Platz wieder frei wird, wenn sie nicht kommt.
- **Quelle:** FB-55.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Treffen mit 8 von 8 Plätzen belegt, darunter `Tom`. Wenn der Organisator `Tom` entfernt, dann zeigt es „1 von 8 Plätzen frei“ und `Tom` sieht das Treffen nicht mehr unter „Meine Treffen“.
  - AK2: Gegeben der Organisator selbst. Wenn er sich entfernen will, dann ist das nicht möglich (Hinweis: „Sage das Treffen stattdessen ab“, P3-Regel F02).

### E-5 Teilnahme
Mit einem Klick dabei sein, mit einem Klick wieder abmelden und jederzeit wissen, ob das Treffen stattfindet. Ziel: Z1, Z2. Hypothese H-2.

Teilziele:
- 5.1 Beitreten und Zurückziehen: Zusagen mit Bestätigung, Zusage zurückziehen; kein doppelt vergebener Platz; keine Zusage zu zeitlich überschneidenden Treffen. (F-22, F-23, F-53)
- 5.2 Meine Treffen: Überblick über organisierte und zugesagte Treffen. (F-24, F-54, F-56)
- 5.3 Mindestzahl: Status „Sucht noch Mitspielende“ oder „Findet statt“. (F-25)

#### Teilziel 5.1 Beitreten und Zurückziehen

##### F-22 Einem Treffen beitreten („Jetzt teilnehmen“)
- **User Story:** Als Sportinteressierte möchte ich mit einem Klick auf „Jetzt teilnehmen“ beitreten und eine Bestätigung sehen, damit ich sicher weiß, dass ich dabei bin.
- **Quelle:** DR-4.1.1–4.1.4, SM-R10, SM-R11, NFR-5; FB-44, FB-34, FB-19, FB-18, FB-23.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1–AK3, AK5 grün; AK4 am 26.12.2026 mit zwei gleichzeitigen Sitzungen auf PostgreSQL geprüft, 100 von 100 Durchläufen richtig, `docs/testing/supabase-pruefung.md`)
- **Akzeptanzkriterien:**
  - AK1: Gegeben angemeldete `lea`, Treffen mit 4 von 5 Plätzen belegt. Wenn sie „Jetzt teilnehmen“ wählt, dann erscheint „Du bist dabei“ (geändert 23.11.2026 wegen BUG-02, vorher „Du bist angemeldet“), das Treffen zeigt „Ausgebucht“ (5 von 5) und steht unter „Meine Treffen“.
  - AK2: Gegeben ein ausgebuchtes Treffen. Wenn die Details angezeigt werden, dann ist statt „Jetzt teilnehmen“ „Ausgebucht“ zu sehen und kein Beitritt möglich.
  - AK3: Gegeben `lea` ist bereits Teilnehmerin. Wenn der Beitritt erneut ausgelöst wird (Doppelklick oder Wiederholung nach Netzfehler), dann bleibt die Teilnehmerzahl gleich.
  - AK4: Gegeben 1 freier Platz und zwei Personen treten gleichzeitig bei. Wenn beide Anfragen an Supabase gehen, dann wird genau eine angenommen, die andere sieht „Leider gerade ausgebucht“ (Integrationstest, NFR-5).
  - AK5: Gegeben die Liste. Wenn ein Treffen mit freien Plätzen angezeigt wird, dann trägt seine Karte einen sichtbaren Button „Jetzt teilnehmen“.

##### F-53 Keine Teilnahme an zeitlich überschneidenden Treffen
- **User Story:** Als Teilnehmerin möchte ich nicht an zwei Treffen teilnehmen können, die sich zeitlich überschneiden, damit ich keine Zusage gebe, die ich nicht halten kann.
- **Quelle:** Annahme des Teams (Renat Schentler, 07.12.2026), nicht durch Feedback belegt.
- **Priorität / Größe / Release 1:** Must / M / nein · **Status:** umgesetzt (AK1–AK6 grün; AK7 mit M1 und M2 am 26.12.2026 auf lokalem PostgreSQL geprüft, auf der Live-Datenbank angewendet, aber dort nicht nachgestellt; `specs/F-53/spec.md`, Issue #17)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1: 17:00–18:00 und 17:00–18:00 überschneiden sich, 17:00–18:00 und 18:00–19:00 nicht (direkt anschließend ist erlaubt); abgesagte Treffen zählen nicht.
  - AK2/AK3: Beitritt zu einem überschneidenden Treffen wird abgelehnt mit „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“; die Detailseite zeigt das vorab.
  - AK4: Gleiche Regel beim Erstellen eines Treffens.
  - AK5–AK7: E2E mit Demo-Daten, Fehlercode `EVENT_OVERLAP`, Migration 0006 mit Sperre der Profilzeile.

##### F-23 Teilnahme zurückziehen
- **User Story:** Als Teilnehmerin möchte ich meine Zusage zurückziehen, damit mein Platz frei wird, wenn etwas dazwischenkommt.
- **Quelle:** DR-4.2.1, SM-R12; FB-34, FB-16.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1 E2E, AK2 Unit, AK3 Integration grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` nimmt an einem Treffen mit 5 von 5 teil. Wenn sie „Teilnahme zurückziehen“ bestätigt, dann zeigt es „1 von 5 Plätzen frei“ und es steht nicht mehr unter ihren „Meine Treffen“.
  - AK2: Gegeben jetzt ist nach Beginn des Treffens. Wenn sie zurückziehen will, dann ist das nicht möglich.
  - AK3: Gegeben `tom` nimmt am selben Treffen teil. Wenn `lea` zurückzieht, dann bleibt `tom` Teilnehmer.

#### Teilziel 5.2 Meine Treffen

##### F-24 Meine Treffen
- **User Story:** Als Nutzerin möchte ich unter „Meine Treffen“ sehen, was ich organisiere und wo ich zugesagt habe, damit ich den Überblick behalte.
- **Quelle:** DR-4.1.2; FB-57, FB-37.
- **Priorität / Größe / Release 1:** Must / S / ja · **Status:** umgesetzt (AK1–AK4 E2E grün)
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` organisiert Treffen A und nimmt an B teil; C kennt sie nicht. Wenn sie „Meine Treffen“ öffnet, dann sieht sie A mit „Ich organisiere“ und B mit „Angemeldet“, nicht C.
  - AK2: Gegeben B wurde abgesagt. Wenn sie „Meine Treffen“ öffnet, dann steht B mit „Abgesagt“ dort.
  - AK3: Gegeben `lea` hat keine Treffen. Wenn sie „Meine Treffen“ öffnet, dann erscheint „Noch keine Treffen“ mit Link zur Übersicht.
  - AK4 (ergänzt 23.11.2026, Test TC-A-59): Gegeben `lea` organisiert 2 Treffen und nimmt an keinem teil. Wenn sie einem Treffen beitritt und ihr Profil öffnet, dann zeigt es „1“ Treffen dabei und „2“ organisiert, und „Deine Treffen ansehen“ führt zu „Meine Treffen“.

##### F-54 „Meine Treffen“ als Karten mit Kachel „Nächstes Treffen“
- **User Story:** Als Teilnehmerin möchte ich meine Treffen unter „Meine Treffen“ als übersichtliche Karten sehen, damit ich auf einen Blick erkenne, wann, wo und mit wie vielen Leuten ich Sport mache.
- **Quelle:** Annahme (Julien, 08.12.2026), Vorbild Playtomic; die bisherige Liste hob das nächste Treffen nicht hervor.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK3 und AK5–AK11 getestet; AK4 mit der Kostenangabe entfallen, Issue #41; Handtests zu Kontrast und Kartenraster offen; `specs/F-54/spec.md`, Issue #25)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK5, AK9: Gegeben ein eigenes Treffen mit 3 von 8 Teilnehmenden. Wenn „Ich organisiere“ geöffnet wird, dann zeigt die Karte Zeit, Titel, Niveau und Dauer, Ort, „3/8“, „Ich organisiere“ und „Absagen“.
  - AK6–AK8, AK10, AK11: Gegeben kommende Treffen. Wenn die Seite geöffnet wird, dann nennt die Kachel das früheste mit Abstand („in 4 Tagen“); ein leerer Reiter „Ich nehme teil“ schlägt bis zu drei Treffen vor.

##### F-56 Vergangene Treffen nochmal organisieren
- **User Story:** Als Organisatorin möchte ich ein vergangenes Treffen mit einem Klick nochmal organisieren, damit ich ein regelmäßiges Treffen nicht jedes Mal neu einstellen muss, sondern nur das Datum wähle.
- **Quelle:** Annahme (Julien, 08.12.2026); wer jede Woche dasselbe Treffen anbietet, gibt sonst alles neu ein.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK6 getestet; Handtest bis zum Veröffentlichen offen; `specs/F-56/spec.md`)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK5: Gegeben ein beendetes Treffen. Wenn „Vergangen“ geöffnet wird, dann steht es nur dort und trägt „Nochmal organisieren“.
  - AK3, AK4, AK6: Gegeben `tom` wählt das beim „Feierabendkick“. Wenn das Formular öffnet, dann sind alle Angaben außer einer Hallenbuchung übernommen und der nächste gleiche Wochentag ist vorgeschlagen.

#### Teilziel 5.3 Mindestzahl

##### F-25 Mindestteilnehmerzahl mit Status „Sucht noch Mitspielende“ / „Findet statt“
- **User Story:** Als Organisatorin möchte ich eine Mindestzahl festlegen, damit alle sehen, ob das Treffen stattfindet.
- **Quelle:** DR-3.2.1, DR-3.2.2 (Benachrichtigungsanteil in F-26/F-27); FB-06, FB-41.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1 E2E, AK2/AK3 Unit grün (vorgezogen, nicht Release 1))
- **Akzeptanzkriterien:**
  - AK1: Gegeben Mindestzahl 4 und 3 Teilnehmende. Wenn die Details angezeigt werden, dann steht dort „Sucht noch Mitspielende (noch 1)“ (Wortlaut am 06.12.2026 an die App angepasst).
  - AK2: Gegeben dasselbe Treffen. Wenn eine vierte Person beitritt, dann steht dort „Findet statt“.
  - AK3: Gegeben Mindestzahl 9 bei Kapazität 8. Wenn veröffentlicht wird, dann erscheint „Mindestzahl darf die Plätze nicht übersteigen“.

### E-6 Benachrichtigungen
Niemand geht umsonst los: Änderungen, Absagen und Zusagen erreichen die richtigen Personen. Ziel: Z2. Kanal ist Annahme (FB-20, FB-36: In-App reicht nicht immer).

Teilziele:
- 6.1 Für Teilnehmende: Hinweis bei Änderung oder Absage, E-Mail bei kurzfristiger Absage. (F-26, F-29)
- 6.2 Für Organisatoren: Hinweis bei Zu- und Absage und wenn die Mindestzahl fehlt. (F-27, F-28)
- 6.3 Nachricht an die Gruppe: Nachricht an alle Teilnehmenden (bewusst zurückgestellt). (F-30)

#### Teilziel 6.1 Für Teilnehmende

##### F-26 In-App-Hinweis bei Änderung oder Absage
- **User Story:** Als Teilnehmer möchte ich in der App einen Hinweis bekommen, wenn sich Zeit oder Ort meines Treffens ändert oder es abgesagt wird, damit ich nicht umsonst losgehe.
- **Quelle:** SM-R14, DR-3.3.1, DR-3.3.2; FB-20, FB-36, FB-16.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` nimmt an Treffen A teil. Wenn der Organisator den Beginn von 18:00 auf 19:00 ändert, dann zeigt ihr Glockensymbol 1 neuen Hinweis „Treffen A: Beginn jetzt 19:00 Uhr“ mit Link zu A.
  - AK2: Gegeben A wird abgesagt. Wenn `lea` die App öffnet, dann sieht sie „Treffen A wurde abgesagt“.
  - AK3: Gegeben `tom` ist nicht angemeldet. Wenn A geändert wird, dann erhält `tom` keinen Hinweis.
  - AK4: Gegeben ein gelesener Hinweis. Wenn die Seite neu geladen wird, dann bleibt er in der Liste, aber ohne Neu-Markierung.

##### F-29 E-Mail bei kurzfristiger Absage
- **User Story:** Als Teilnehmerin möchte ich bei einer Absage kurz vor Beginn eine E-Mail bekommen, damit ich es auch ohne geöffnete App erfahre.
- **Quelle:** FB-36, FB-20. Kanal E-Mail statt Push: Annahme (kein kostenloser Push-Dienst festgelegt, C-4).
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit Beginn in 3 Stunden und Teilnehmerin `lea@example.org`. Wenn der Organisator absagt, dann wird genau eine E-Mail „Abgesagt: <Titel>“ an `lea@example.org` versandt (Test mit E-Mail-Attrappe).
  - AK2: Gegeben Beginn in 3 Tagen. Wenn abgesagt wird, dann wird keine E-Mail versandt, nur der In-App-Hinweis aus F-26.

#### Teilziel 6.2 Für Organisatoren

##### F-27 Hinweis an Organisator bei Zu- und Absage
- **User Story:** Als Organisatorin möchte ich erfahren, wenn jemand zusagt oder absagt, damit ich weiß, ob mein Treffen angenommen wird.
- **Quelle:** DR-4.3.1 (60-Sekunden-Ziel offen), DR-4.2.1; FB-06, FB-55.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Treffen mit 3 von 8. Wenn `tom` beitritt, dann erhält die Organisatorin den In-App-Hinweis „Tom ist dabei – 4 von 8“.
  - AK2: Gegeben `tom` zieht zurück. Wenn das gespeichert ist, dann erhält sie „Tom hat abgesagt – 3 von 8“.

##### F-28 Hinweis, wenn Mindestzahl 2 Stunden vor Beginn fehlt
- **User Story:** Als Organisator möchte ich 2 Stunden vor Beginn erinnert werden, wenn die Mindestzahl fehlt, damit ich rechtzeitig absagen kann.
- **Quelle:** DR-3.2.3 (Zeitgrenze Teamfestlegung).
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben Beginn 18:00, Mindestzahl 4, 3 Teilnehmende. Wenn die Prüfung um 16:00 läuft, dann erhält der Organisator „Mindestzahl noch nicht erreicht (3 von 4)“.
  - AK2: Gegeben 4 Teilnehmende. Wenn die Prüfung um 16:00 läuft, dann wird kein Hinweis erzeugt.

#### Teilziel 6.3 Nachricht an die Gruppe

##### F-30 Nachricht an alle Teilnehmenden
- **User Story:** Als Organisator möchte ich allen Teilnehmenden eine Nachricht schicken, damit ich nicht über WhatsApp organisieren muss.
- **Quelle:** FB-56. **Won't (Version 1)**, weil FB-40 und FB-21 ausdrücklich keinen Chat wollen und WhatsApp behalten, und weil Nachrichten Moderation und zusätzliche Datenschutzregeln brauchen. Erneut prüfen nach dem Nutzertest (P6).
- **Priorität / Größe / Release 1:** Won't / M / nein · **Status:** offen
- **Akzeptanzkriterien:** werden erst bei Aufnahme formuliert.

### E-7 Hallen finden und anfragen
Gruppen finden eine passende Halle, kennen die Kosten vorher und fragen sie ohne Hin und Her an. Eine Anfrage ist keine Buchung; verbindlich wird sie erst durch den Betreiber. Ziel: Z4. Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen: Die Hallenanfrage ist Teil des Geschäftsmodells und wird als Pilot gebaut. Die Belege bleiben schwach: Nur 1 von 4 Befragten nennt Platzsuche als Hauptproblem (FB-07), kein realer Betreiber hat zugesagt (FB-28), Hypothese H-3b ist offen. Hallen und Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28).

**Umsetzung (Hallenpilot, 07.12.2026, ADR-0011, ADR-0012, ADR-0013):** Das Team hat am 07.12.2026 „ganzer Pilot + Extras“
gewählt (F-33/F-34 von Could auf Should, F-35 von Won't auf Should). Der Pilot ist mit `7685d8a` in `develop` gemergt und im
Demo-Modus bedienbar. Er wurde vor dieser Gliederung mit eigenen AKs gebaut; Abweichungen stehen beim Status der Story.
Die Migrationen sind live, das menschliche Lesen von Rechten und Schema steht aus. Die Hochstufung stützt sich nur auf eine Annahme (FB-28, SIM-05
ist eine KI-Simulation); der Pilot wird in den Nutzertests P6/P7 mit echten Personen geprüft. Bestätigen läuft in der App mit
Betreiberkonto, nicht per E-Mail-Link (DR-5.3.1 bleibt Won't).

Teilziele:
- 7.1 Hallen finden: Hallen mit Standort auf Karte und Liste, Filter nach Sportart und Zeit. (F-37, F-38, F-62)
- 7.2 Details und Konditionen: Ausstattung, Öffnungszeiten, Richt- und Mindestpreis, Stornobedingungen vor dem Absenden. (F-39, F-34)
- 7.3 Anfrage und Status: Anfrage stellen, Status verfolgen, stornieren, Hinweis bei Entscheidung. (F-33, F-40, F-41)
- 7.4 Gebuchte Halle nutzen: ein Treffen an eine bestätigte Hallenbuchung koppeln, Hallenkosten bezahlen (nur Demo). (F-50, F-64 bis F-67, F-73 bis F-76, F-78, F-79)

#### Teilziel 7.1 Hallen finden

##### F-37 Hallen mit Standort auf Karte und Liste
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

##### F-38 Hallen nach Sportart, Datum und Uhrzeit filtern
- **User Story:** Als Gruppenverantwortlicher möchte ich Hallen nach Sportart, Datum und Uhrzeit filtern, damit ich nur Hallen sehe, die für unsere Sportart zu dieser Zeit in Frage kommen.
- **Quelle:** FB-39 (Verfügbarkeit vorher sehen), FB-25 (freie Zeiten nie als garantiert anzeigen); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen (im Hallenpilot nicht gebaut: kein Filter für Hallen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben „Halle Demo Nord“ (Volleyball, Basketball) und „Halle Demo Süd“ (Fußball). Wenn Volleyball gewählt ist, dann zeigen Liste und Karte nur „Halle Demo Nord“.
  - AK2: Gegeben „Halle Demo Nord“ hat eine bestätigte Anfrage am 12.12.2026 18:00–20:00 und „Halle Demo Mitte“ keine. Wenn 12.12.2026, 18:00–19:00 gewählt ist, dann fehlt „Halle Demo Nord“ und „Halle Demo Mitte“ erscheint.
  - AK3: Gegeben „Halle Demo Mitte“ ist 08:00–22:00 geöffnet. Wenn 22:00–23:00 gewählt ist, dann erscheint sie nicht.
  - AK4: Gegeben eine Halle erscheint für eine gewählte Zeit. Wenn sie angezeigt wird, dann steht dabei „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“ (FB-25, wie F-33 AK4).
  - AK5: Gegeben keine Halle passt. Wenn gefiltert wird, dann erscheint „Keine passende Halle gefunden“ mit „Filter zurücksetzen“.

##### F-62 Halle in Entdecken auf Karte fokussieren mit Bildvorschau
- **Anforderung:** Beim Öffnen einer Halle zeigt die Karte ihren Standort und ihre Bilder.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026); Vorbild ist das Verhalten bei Treffen.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK4 getestet; Issue #54)
- **Akzeptanzkriterien:**
  - AK1, AK2: Gegeben eine Halle mit Bildern. Wenn sie in Liste oder Karte geöffnet wird, dann zoomt die Karte auf sie und ein Fenster zeigt das Titelbild zum Weiterblättern.
  - AK3: Gegeben eine Halle ohne Bilder. Wenn das Fenster öffnet, dann zeigt es Name und „Noch keine Bilder“.
  - AK4: Gegeben das offene Fenster. Wenn die Details geschlossen werden, dann schließt es sich mit.

#### Teilziel 7.2 Details und Konditionen

##### F-39 Hallendetails mit Ausstattung, Richtpreis und Mindestpreis
- **User Story:** Als Gruppenverantwortliche möchte ich Ausstattung, Öffnungszeiten, Richtpreis und Mindestpreis einer Halle sehen, damit ich die Kosten kenne, bevor ich anfrage.
- **Quelle:** DR-5.4.1 (Richtpreis mit Angebotsvorbehalt), SM-R15; FB-27 (Preis vor dem Absenden), FB-39 (Kosten vorher sehen).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-39/spec.md`, Issue #9). Es fehlen Mindestdauer und Mindestpreis (AK1) und „Preis auf Anfrage“ (AK4, ein Preis ist Pflicht). AK5 weicht ab: Schild „Testdaten“. AK2 und AK3 sind vorhanden. Umgesetzt und getestet sind AK6–AK11 der Spec: kompakte Seite „Halle anfragen“ mit „Auf einen Blick“ und Lage der Halle.
- **Akzeptanzkriterien:**
  - AK1: Gegeben „Halle Demo Nord“ mit 25 € pro Stunde und Mindestdauer 1 Stunde. Wenn die Details geöffnet werden, dann steht dort „Richtpreis 25 € pro Stunde · Mindestbuchung 1 Stunde (ab 25 €)“.
  - AK2: Gegeben die Ausstattung „Umkleide, Duschen, 2 Volleyballnetze“. Wenn die Details geöffnet werden, dann sind alle drei Punkte aufgeführt.
  - AK3: Gegeben Adresse „Teststraße 1, Flensburg“, Sportarten Volleyball und Basketball, geöffnet Mo–Fr 08:00–22:00. Wenn die Details geöffnet werden, dann stehen Adresse, Sportarten und Öffnungszeiten dort.
  - AK4: Gegeben eine Halle ohne hinterlegten Preis. Wenn die Details geöffnet werden, dann steht „Preis auf Anfrage“ und „Anfrage stellen“ bleibt möglich.
  - AK5: Gegeben Testdaten. Wenn die Details geöffnet werden, dann steht „Testdaten – keine echte Halle“ sichtbar über dem Namen.

##### F-34 Preis und Stornobedingungen vor dem Absenden
- **User Story:** Als Gruppenverantwortlicher möchte ich Preis und Stornobedingungen vor dem Absenden sehen, damit es später keine Überraschung gibt.
- **Quelle:** DR-5.4.1, DR-5.4.2, SM-R15; FB-27, FB-39.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** umgesetzt (AK1–AK4 getestet, Regeln lokal geprüft; `specs/F-34/spec.md`) · Priorität angehoben (Teamentscheidung vom 06.12.2026 (Renat) und 07.12.2026, ADR-0011, Bestätigung im Teamcall offen)
- **Akzeptanzkriterien:**
  - AK1: Gegeben Richtpreis 25 € pro Stunde für 2 Stunden. Wenn die Anfrage vorbereitet wird, dann steht vor dem Absenden „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“.
  - AK2: Gegeben Stornobedingungen sind hinterlegt. Wenn „Anfrage senden“ ohne bestätigtes Häkchen „Hallenregeln und Stornobedingungen gelesen“ gewählt wird, dann wird nicht gesendet.
  - AK3 (Ergänzung aus der Umsetzung): Hallenregeln und Stornobedingungen stehen auf der Seite der Halle oberhalb von „Anfrage senden“.
  - AK4 (Ergänzung aus der Umsetzung): Der beim Absenden gezeigte Richtpreis wird mit der Anfrage gespeichert (18:00–20:00 bei 25 €/Std. → 5000 Cent).

#### Teilziel 7.3 Anfrage und Status

##### F-33 Hallenanfrage mit Status „Angefragt“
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

##### F-40 Meine Anfragen mit Status und Stornieren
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

##### F-41 Hinweis, wenn der Betreiber entschieden hat
- **User Story:** Als Gruppenverantwortlicher möchte ich einen Hinweis bekommen, sobald der Betreiber meine Anfrage bestätigt oder ablehnt, damit ich meiner Gruppe rechtzeitig Bescheid geben kann.
- **Quelle:** FB-24 (verbindlich erst nach Bestätigung), FB-39 (richtige Bestätigung). Nutzt die Hinweisliste aus F-26.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben `lea` hat eine Anfrage für „Halle Demo Nord“, Fr 12.12.2026 18:00–20:00. Wenn die Betreiberin bestätigt, dann zeigt das Glockensymbol von `lea` 1 neuen Hinweis „Halle Demo Nord: Anfrage für Fr, 12.12., 18:00–20:00 bestätigt“ mit Link zur Anfrage.
  - AK2: Gegeben dieselbe Anfrage wird abgelehnt. Wenn `lea` die App öffnet, dann sieht sie „Halle Demo Nord: Anfrage abgelehnt“ (ohne Grund, Teamentscheidung vom 26.12.2026 (Renat Schentler)).
  - AK3: Gegeben `tom` hat keine Anfrage bei dieser Halle. Wenn die Betreiberin entscheidet, dann erhält `tom` keinen Hinweis.

#### Teilziel 7.4 Gebuchte Halle nutzen

##### F-50 Treffen an bestätigte Hallenbuchung koppeln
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

##### F-64 Bestätigte Hallenbuchung per Stripe bezahlen (Testmodus, Demo-Modus, ein Zahler)
- **User Story:** Als Gruppenverantwortliche mit einer bestätigten Hallenbuchung möchte ich den Endpreis in der App per Stripe (Testmodus) bezahlen, damit die Kosten der Buchung geklärt sind, ohne dass jemand Geld per Hand weiterleitet.
- **Quelle:** Annahme (Paulo, 09.12.2026); das Team will zeigen, dass eine Buchung bis zur Bezahlung durchläuft.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK27 getestet; AK28, echte Testzahlung, am 26.12.2026 von Renat Schentler durchgeführt, ohne abgelegten Beleg; `specs/F-64/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4: Gegeben kein Stripe-Testschlüssel oder der Supabase-Modus. Wenn „Meine Anfragen“ geöffnet wird, dann ist vom Bezahlen nichts zu sehen.
  - AK5–AK16: Gegeben eine bestätigte Buchung mit Endpreis 50 €. Wenn die anfragende Person zahlt, dann genau 50 €; fremde Personen, bezahlte oder begonnene Buchungen und ungültige Beträge werden mit Meldung abgelehnt.
  - AK17–AK28: Gegeben die Rückkehr von Stripe. Wenn Person und Betrag stimmen, dann ist die Zahlung genau einmal verbucht und „Bezahlt: 50 €“ steht da, sonst wird nichts verbucht.

##### F-65 Voll bezahlen oder Anzahlung n % wählen
- **User Story:** Als organisierende Person einer bestätigten Hallenbuchung möchte ich einmal festlegen, ob in der App der volle Betrag oder nur eine Anzahlung von n % gezahlt wird, damit der Rest wie gewohnt vor Ort bezahlt werden kann.
- **Quelle:** Annahme (Paulo, 09.12.2026); eine Anzahlung sichert die Buchung ohne den ganzen Betrag vorab.
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK12 getestet; `specs/F-65/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK7–AK12: Gegeben Endpreis 50 € und Anzahlung 20 %. Wenn `lea` bezahlt, dann steht dort „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“.
  - AK3–AK6: Gegeben 0 oder 100 %, eine Anzahlung unter 0,50 €, eine fremde Person oder eine vorhandene Zahlung. Wenn die Zahlungsart gespeichert wird, dann wird das mit Meldung abgelehnt.

##### F-66 Hallenbetrag auf die Teilnehmenden des Treffens aufteilen
- **User Story:** Als organisierende Person eines Treffens mit bestätigter Hallenbuchung möchte ich den Hallenbetrag auf die Teilnehmenden aufteilen, gleichmäßig oder mit eigenem Betrag je Person, damit jede Person weiß, was sie zahlt.
- **Quelle:** Annahme (Paulo, 09.12.2026); die Demo soll zeigen, dass sich Hallenkosten auf die Gruppe verteilen lassen.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK21 getestet, AK22 durch F-80 entfallen; `specs/F-66/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK3, AK15–AK18: Gegeben 100,01 € und drei Personen. Wenn gleichmäßig geteilt wird, dann zahlen sie 33,34 €, 33,34 € und 33,33 €; die Aufteilung bleibt nach dem Neuladen erhalten.
  - AK4–AK9: Gegeben eigene Beträge, die 110 € statt 120 € ergeben. Wenn gespeichert wird, dann erscheint „Die Anteile ergeben 110 €, die Buchung kostet 120 €. Es fehlen 10 €.“
  - AK10–AK14, AK19–AK21: Gegeben keine Bestätigung, kein passendes Treffen, eine fremde Person oder eine vorhandene Zahlung. Wenn aufgeteilt wird, dann wird das abgelehnt; ändert sich später die Teilnehmerliste, erscheint ein Hinweis.

##### F-67 Eigenen Anteil bezahlen und Stand „x von y bezahlt“
- **User Story:** Als teilnehmende Person eines Treffens mit aufgeteilten Hallenkosten möchte ich meinen Anteil sehen und per Stripe (Testmodus) bezahlen, und als organisierende Person möchte ich sehen, wie viele schon bezahlt haben, damit niemand Geld einsammeln muss.
- **Quelle:** Annahme (Paulo, 09.12.2026); erst wenn Teilnehmende selbst zahlen, nützt die Aufteilung aus F-66.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK14 getestet; `specs/F-67/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1–AK4, AK11–AK14: Gegeben zwei Anteile zu 25 €. Wenn `tom` bezahlt, dann steht bei ihm „Dein Hallenanteil: bezahlt“ und bei `lea` „1 von 2 bezahlt“.
  - AK5–AK10: Gegeben kein Anteil, ein bezahlter Anteil, eine stornierte Buchung, ein fremdes Konto oder ein falscher Betrag. Wenn bezahlt wird, dann wird nichts verbucht.

##### F-73 „Verbindlich buchen“: ein Einstieg, Freunde auswählen, Einladungen, „Komplett bezahlt“
- **User Story:** Als Person mit bestätigter Hallenbuchung möchte ich an einer Stelle „Verbindlich buchen“ wählen, ob ich allein (voll oder Anzahlung) oder mit ausgewählten Freunden zahle, damit jede Person ihren Anteil bezahlt und ich sehe, ob alle bezahlt haben.
- **Quelle:** Annahme (Paulo, 12.12.2026) nach dem Test der Demo.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** umgesetzt (AK1–AK8 getestet; `specs/F-73/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK2–AK5, AK7: Gegeben `lea` wählt `tom` aus. Wenn sie speichert, dann sieht `tom` eine Einladung mit Halle und Anteil; ohne Auswahl erscheint „Wähle mindestens eine Person.“
  - AK1, AK6, AK8: Gegeben beide haben bezahlt. Wenn sie „Meine Anfragen“ öffnen, dann sehen beide „Komplett bezahlt“.

##### F-78 Zahlungsliste „wer hat was wann bezahlt“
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

### E-8 Bereich für Hallenbetreiber
Betreiber pflegen ihre Hallen selbst und entscheiden über Anfragen; eine Hallenzeit wird nie doppelt bestätigt. Ziel: Z4. Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Die Betreiberin aus INT-03 will keinen zweiten Kalender pflegen (FB-28); deshalb pflegen Betreiber nur Stammdaten und entscheiden Anfragen, eine Belegung wird nicht gepflegt.

Teilziele:
- 8.1 Betreiberzugang: Konto mit Betreiberrolle, sieht nur eigene Hallen und Anfragen. (F-42, F-55)
- 8.2 Halle pflegen: Adresse, Sportarten, Ausstattung, Preise, Storno und Öffnungszeiten. (F-43, F-61)
- 8.3 Anfragen entscheiden: Bestätigen oder ablehnen ohne Doppelbestätigung. (F-35, F-70, F-71, Demo-Daten F-72, F-77, F-80 bis F-83)
- 8.4 Belegung im Blick: Belegung je Halle aus den Anfragen abgeleitet, ohne zweiten Kalender. (F-49)

#### Teilziel 8.1 Betreiberzugang

##### F-42 Betreiberzugang mit eigener Rolle
- **User Story:** Als Hallenbetreiberin möchte ich mich mit einem Betreiberkonto anmelden und nur meine eigenen Hallen und Anfragen sehen, damit fremde Anfragen und Daten geschützt bleiben.
- **Quelle:** Z4; DR-5.2.2 (nur der Betreiber bestätigt), NFR-7 (Datensparsamkeit); FB-26 (keine Daten aller Mitspielenden); Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Hallen und Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (`specs/F-42/spec.md`). AK4 und AK5 erfüllt, der Datenbankschutz zu AK3 und AK4 ist lokal geprüft. AK1 und AK2 weichen ab: Einstieg „Betreiberbereich“ im Profil statt Menüpunkt „Mein Betrieb“, Route `/betreiber` statt `/betrieb`.
- **Akzeptanzkriterien:**
  - AK1: Gegeben ein Konto `betrieb@example.org` mit Betreiberrolle für „Halle Demo Nord“. Wenn es sich anmeldet, dann erscheint der Menüpunkt „Mein Betrieb“ mit „Halle Demo Nord“ und ihren offenen Anfragen.
  - AK2: Gegeben ein Konto ohne Betreiberrolle. Wenn es `/betrieb` direkt öffnet, dann erscheint „Kein Zugriff“ und keine Betreiberdaten.
  - AK3: Gegeben der Betreiber von „Halle Demo Süd“. Wenn er per Datenbankaufruf die Anfragen von „Halle Demo Nord“ lesen will, dann lehnt die RLS-Regel ab (Integrationstest).
  - AK4: Gegeben das Registrierformular. Wenn sich jemand registriert, dann gibt es keine Möglichkeit, sich selbst die Betreiberrolle zu geben; sie wird nur vom Team in der Datenbank vergeben.
  - AK5: Gegeben eine Anfrage mit 10 Personen. Wenn der Betreiber sie öffnet, dann sieht er Name und Kontakt der verantwortlichen Person, Sportart, Gruppengröße und Zeit, aber keine Daten weiterer Personen (NFR-7, wie F-33 AK3).

##### F-55 Betreiberbereich mit Übersichtskacheln und Karten
- **User Story:** Als Hallenbetreiberin möchte ich im Betreiberbereich sofort sehen, wie viele Anfragen offen sind und was diese Woche gebucht ist, damit ich nichts übersehe und den Bereich nicht erst durchscrollen muss.
- **Quelle:** Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54; offene Anfragen fielen bisher nicht auf.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK4, AK6 und AK7 getestet; AK5 gebaut, aber weder automatisch noch mit dokumentiertem Handtest geprüft; `specs/F-55/spec.md`, Issue #26)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK1, AK2, AK6: Gegeben offene Anfragen. Wenn der Bereich geöffnet wird, dann nennen Kacheln offene Anfragen, Buchungen dieser Woche und Hallen; ein Klick springt dorthin.
  - AK3, AK4, AK7: Gegeben eigene Hallen und Anfragen. Wenn die Karten angezeigt werden, dann nennen sie Kapazität, Richtpreis, Termin und Status; „Bestätigen“ und „Ablehnen“ gibt es nur bei offenen Anfragen.
  - AK5: Gegeben ein Betreiber ohne Halle. Wenn er den Bereich öffnet, dann stehen dort „Noch keine Halle angelegt“ und „Keine offenen Anfragen“.

#### Teilziel 8.2 Halle pflegen

##### F-43 Halle pflegen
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

##### F-61 Hallenbilder hochladen und als Galerie zeigen
- **User Story:** Als Gruppenverantwortliche möchte ich Bilder einer Halle sehen, die der Betreiber hochlädt, damit ich vor der Anfrage weiß, wie sie innen und außen aussieht.
- **Quelle:** Annahme (Renat Schentler, 09.12.2026).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** teilweise (AK1–AK8 im Demo-Modus getestet, AK5 zusätzlich auf lokalem PostgreSQL geprüft; ein Upload in den echten Dateispeicher von Supabase ist nie gelaufen; Issues #43 und #53)
- **Akzeptanzkriterien:**
  - AK1, AK2, AK6–AK8: Gegeben das Formular einer eigenen Halle. Wenn der Betreiber bis zu 8 Bilder (JPEG, PNG, WebP, je höchstens 5 MB) wählt und speichert, dann sind sie hochgeladen; er kann sie löschen und ein Titelbild festlegen.
  - AK3, AK4: Gegeben die Seite „Halle anfragen“. Wenn sie geöffnet wird, dann zeigt eine Galerie zuerst das Titelbild; ohne Bilder steht dort „Noch keine Bilder“.
  - AK5: Gegeben ein fremdes Konto. Wenn es Bilder ändern will, dann wird das abgelehnt.

#### Teilziel 8.3 Anfragen entscheiden

##### F-35 Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung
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

##### F-71 Betreiberin legt beim Bestätigen den Endpreis fest
- **User Story:** Als Hallenbetreiberin möchte ich beim Bestätigen einer Anfrage den Endpreis festlegen, damit die Gruppe den verbindlichen Betrag bezahlt und nicht den unverbindlichen Richtpreis.
- **Quelle:** Annahme (Paulo, 09.12.2026); der Richtpreis steht unter Vorbehalt (DR-5.4.1). Teil der Bezahl-Demo (Teilziel 7.4).
- **Priorität / Größe / Release 1:** Could / S / nein · **Status:** umgesetzt (AK1–AK9 und AK11–AK14 getestet, AK10 durch F-80 entfallen; nur Demo-Modus; `specs/F-71/spec.md`, Pull Request #66)
- **Akzeptanzkriterien (Kurzfassung, vollständig in der Spec):**
  - AK3, AK6–AK8, AK11, AK13, AK14: Gegeben eine Anfrage mit Richtpreis 50 €. Wenn die Betreiberin mit 45 € bestätigt, dann sieht `tom` „Endpreis 45 €“; der Richtpreis bleibt gespeichert.
  - AK1, AK2, AK5: Gegeben die Eingabe „-1“ oder „45,555“. Wenn bestätigt wird, dann erscheint eine Meldung am Feld und die Anfrage bleibt offen.
  - AK4, AK9, AK12: Gegeben Bezahlen ist nicht angeboten. Wenn bestätigt wird, dann fragt der Dialog keinen Endpreis ab.

##### F-70 Betreiberin sieht den Zahlungsstand je Buchung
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

#### Teilziel 8.4 Belegung im Blick

##### F-49 Belegungskalender je Halle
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

### E-9 Vertrauen, Recht und Bedienbarkeit
SportMate wirkt vom ersten Aufruf an verständlich, verlässlich und seriös: klarer Einstieg, rechtliche Angaben, keine leeren oder technischen Seiten, bedienbar auch ohne Maus. Ziel: Z3, Z5.

Teilziele:
- 9.1 Einstieg: Startseite mit Erklärung und zwei Einstiegen, Demo-Modus ohne Server. (F-31, F-32)
- 9.2 Rechtliches: Impressum und Datenschutzerklärung. (F-44, F-45)
- 9.3 Robustheit und Barrierefreiheit: Fehlerseiten, einheitliche Zustände, Tastatur und Screenreader. (F-46, F-47, F-48)
- 9.4 Vertrauen unter Teilnehmenden: melden und blockieren. (F-63)

#### Teilziel 9.1 Einstieg

##### F-31 Startseite mit Erklärung und zwei Einstiegen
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

##### F-32 Lokaler Demo-Modus ohne Server
- **User Story:** Als Team möchte ich die App ohne Server mit gekennzeichneten Demodaten starten, damit Präsentationen und Tests unabhängig von Netz und Supabase funktionieren.
- **Quelle:** C-2, Z5, SM-R30; Präsentation 4 („Demodaten werden transparent gekennzeichnet“). Kein Nutzerfeedback.
- **Priorität / Größe / Release 1:** Must / M / ja · **Status:** umgesetzt (AK1 E2E, AK2–AK4 Unit grün; AK4 zusätzlich manuell (TC-M-01))
- **Akzeptanzkriterien:**
  - AK1: Gegeben keine Supabase-Konfiguration. Wenn die App gestartet wird, dann läuft sie im Demo-Modus und zeigt oben dauerhaft „Demo-Modus – Anfragen und Zahlungen bleiben in diesem Browser, Treffen und Hallen springen beim Neuladen zurück“ (Text geändert durch F-81).
  - AK2: Gegeben der Demo-Modus. Wenn die Übersicht geladen wird, dann zeigt sie mindestens 6 Demotreffen mit allen Sportarten aus F-00, darunter mindestens ein ausgebuchtes und eines ohne Altersgruppe.
  - AK3: Gegeben der Demo-Modus. Wenn eine Demo-Person einem Treffen beitritt und die Seite neu lädt, dann ist der Ausgangszustand wiederhergestellt.
  - AK4: Gegeben Supabase-Konfiguration vorhanden. Wenn die App startet, dann erscheint kein Demo-Hinweis und Daten kommen aus Supabase.

#### Teilziel 9.2 Rechtliches

##### F-44 Impressum
- **User Story:** Als Besucherin möchte ich ein Impressum finden, damit ich weiß, wer hinter SportMate steht und wie ich das Team erreiche.
- **Quelle:** rechtliche Vorgabe zur Anbieterkennzeichnung öffentlich erreichbarer Websites; genauer Umfang für ein Hochschulprojekt mit der Hochschule klären (offene Frage).
- **Priorität / Größe / Release 1:** Must / S / nein · **Status:** umgesetzt (AK1–AK4 getestet; Umfang für ein Hochschulprojekt mit der Hochschule zu klären, nicht rechtlich geprüft; Issue #70)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine beliebige Seite. Wenn in der Fußzeile „Impressum“ gewählt wird, dann öffnet sich `/impressum`.
  - AK2: Gegeben `/impressum`. Wenn sie angezeigt wird, dann nennt sie Projekt, Hochschule, Lehrveranstaltung, die verantwortlichen Personen (Niklas, Renat, Julien, Paulo) und als Kontakt den Link „SportMate auf GitHub“ (geändert 26.12.2026, Teamentscheidung).
  - AK3: Gegeben eine nicht angemeldete Person im Demo-Modus. Wenn sie `/impressum` öffnet, dann ist die Seite ohne Anmeldung lesbar.
  - AK4: Gegeben Anschrift und E-Mail sind leer (bewusst nicht genannt). Wenn `/impressum` angezeigt wird, dann fehlen ihre Zeilen, ohne Platzhalter. Nur wenn die Personen fehlen, steht dort „Angabe folgt vom Team“ (geändert 26.12.2026, Teamentscheidung).

##### F-45 Datenschutzerklärung
- **User Story:** Als Nutzer möchte ich nachlesen, welche Daten SportMate speichert und an wen sie gehen, damit ich entscheiden kann, ob ich ein Konto anlege.
- **Quelle:** C-1 (DSGVO: Einwilligung und Löschmöglichkeit), Qualitätsziel „Sicherheit und Datenschutz“; SM-R22; FB-14, FB-38 (Standort und persönliche Daten bleiben privat).
- **Priorität / Größe / Release 1:** Must / S / nein · **Status:** teilweise (AK1–AK4 getestet; den Text hat noch kein Mensch geprüft; Issue #70)
- **Akzeptanzkriterien:**
  - AK1: Gegeben eine beliebige Seite. Wenn in der Fußzeile „Datenschutz“ gewählt wird, dann öffnet sich `/datenschutz`, auch ohne Anmeldung.
  - AK2: Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann nennt sie die gespeicherten Daten (E-Mail, Anzeigename, Profilangaben, erstellte Treffen, Teilnahmen, Hallenanfragen), die Dienste Supabase (Konto und Datenbank), Vercel (Hosting), OpenFreeMap (Kartenkacheln) und Nominatim (Ortssuche) sowie die Rechte auf Auskunft und Löschung. Solange es „Konto löschen“ (F-04) nicht gibt, läuft die Löschung über den Kontakt (geändert 26.12.2026).
  - AK3: Gegeben das Registrierformular. Wenn es angezeigt wird, dann steht vor „Registrieren“ ein Link zur Datenschutzerklärung.
  - AK4: Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann erklärt sie, dass Suchorte nur für die aktuelle Suche verwendet und nicht gespeichert werden (SM-R22).

#### Teilziel 9.3 Robustheit und Barrierefreiheit

##### F-46 Fehlerseiten mit Weg zurück
- **User Story:** Als Besucher möchte ich bei einem falschen Link oder einem Fehler eine verständliche Seite mit einem Weg zurück sehen, damit ich nicht auf einer leeren oder technischen Seite festhänge.
- **Quelle:** Annahme des Teams; ergänzt F-15 AK3 („Treffen nicht gefunden“) für alle übrigen Seiten.
- **Priorität / Größe / Release 1:** Should / S / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Adresse `/gibt-es-nicht`. Wenn sie geöffnet wird, dann erscheint „Seite nicht gefunden“ mit den Links „Zur Startseite“ und „Treffen entdecken“, und der Server antwortet mit Status 404.
  - AK2: Gegeben ein unerwarteter Fehler beim Anzeigen einer Seite (im Test simuliert). Wenn er auftritt, dann erscheint „Etwas ist schiefgelaufen“ mit „Erneut versuchen“ und „Zur Startseite“, ohne technische Fehlermeldung.
  - AK3: Gegeben Bildschirmbreite 360 px. Wenn eine Fehlerseite angezeigt wird, dann gibt es kein horizontales Scrollen (NFR-3).

##### F-47 Einheitliche Lade-, Leer- und Fehlerzustände
- **User Story:** Als Nutzerin möchte ich überall gleich erkennen, ob etwas lädt, nichts gefunden wurde oder ein Fehler passiert ist, damit ich nie ratlos vor einer leeren Seite stehe.
- **Quelle:** Annahme des Teams; NFR-1 (ohne Hilfe zurechtfinden).
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben die Datenbank antwortet erst nach 2 Sekunden (verzögert simuliert). Wenn „Entdecken“ geöffnet wird, dann erscheint bis zur Antwort „Treffen werden geladen …“ statt einer leeren Liste.
  - AK2: Gegeben die Datenbank antwortet mit einem Fehler. Wenn „Entdecken“, „Meine Treffen“ oder „Hallen“ geöffnet wird, dann erscheint „Das hat nicht geklappt“ mit „Erneut versuchen“; nach erfolgreichem Versuch erscheint die Liste.
  - AK3: Gegeben „Entdecken“, „Meine Treffen“, „Hallen“ und „Meine Anfragen“. Wenn sie geladen werden, dann verwenden alle dieselbe Ladeanzeige, denselben Fehlerbaustein und je einen Leerzustand mit Text und nächstem Schritt.
  - AK4: Gegeben die Ladeanzeige. Wenn ein Screenreader die Seite liest, dann wird „Treffen werden geladen“ angesagt (Rolle `status`).

##### F-48 Barrierearme Bedienung der Kernabläufe
- **User Story:** Als Nutzer mit Tastatur oder Screenreader möchte ich Treffen finden, beitreten und absagen können, damit SportMate auch ohne Maus und ohne perfekte Sicht nutzbar ist.
- **Quelle:** SM-R25 (Tastaturbedienung mit sichtbarem Fokus), NFR-3; Annahme des Teams zum Prüfwerkzeug.
- **Priorität / Größe / Release 1:** Could / M / nein · **Status:** offen
- **Akzeptanzkriterien:**
  - AK1: Gegeben nur die Tastatur. Wenn ein Treffen gesucht, geöffnet, beigetreten und die Teilnahme zurückgezogen wird, dann gelingt das ohne Maus und der Fokus ist bei jedem Schritt sichtbar (SM-R25).
  - AK2: Gegeben Startseite, Entdecken, Treffendetails, Treffen erstellen und Anmelden. Wenn eine automatische Prüfung mit axe läuft, dann meldet sie keine Verstöße der Stufen „serious“ oder „critical“.
  - AK3: Gegeben Fließtext und Schaltflächen. Wenn ihr Kontrast gemessen wird, dann beträgt er mindestens 4,5:1.
  - AK4: Gegeben die Karte. Wenn ein Screenreader sie erreicht, dann verweist sie auf die gleichwertige Liste der Treffen.

#### Teilziel 9.4 Vertrauen unter Teilnehmenden

##### F-63 Teilnehmende melden und blockieren, Sperre ab 3 Meldungen
- **User Story:** Als Organisatorin möchte ich Personen, die sich wiederholt eintragen und nicht erscheinen, melden und blockieren, damit sie meine Treffen nicht mehr belegen.
- **Quelle:** Wunsch des Teams vom 09.12.2026 (Annahme, nicht validiert); Bezug FB-55.
- **Priorität / Größe / Release 1:** Should / M / nein · **Status:** umgesetzt (AK1–AK8 getestet, Regeln lokal geprüft; `specs/F-63/spec.md`, Issue #62)
- **Akzeptanzkriterien:** vollständig in `specs/F-63/spec.md` (Kernpunkte: Blockieren verhindert Beitritt zu eigenen Treffen und entfernt aus kommenden; Liste mit „Freigeben“; Melden mit Grund nur bei gemeinsamem Treffen, einmal je Person; automatische Sperre ab 3 verschiedenen Meldenden).

## 6. Use Cases

Die Use Cases beschreiben die wichtigsten Abläufe aus Sicht der Akteure, geordnet nach den Epics aus Kapitel 5. Eine
Story beschreibt einen Nutzen, ein Use Case den ganzen Ablauf mit allen Abzweigungen. Die Schritte sind nummeriert;
Ausnahmen stehen als a), b) beim betroffenen Schritt. Meldungstexte und Grenzwerte stammen aus den
Akzeptanzkriterien der genannten Stories. „Stand“: umgesetzt (alle beteiligten Stories umgesetzt), teilweise oder
geplant. Quelle: `docs/requirements/use-cases.md` (Stand 26.12.2026).

### 6.1 Akteure

Tabelle: Akteure der Use Cases

| Akteur | Beschreibung |
| --- | --- |
| Gast | Besucht SportMate ohne Konto; darf stöbern, aber nicht mitmachen. |
| Sportinteressierte | Angemeldete Person, die Treffen sucht und beitritt. Nach dem Beitritt: Teilnehmende. |
| Organisator | Angemeldete Person, die ein Treffen erstellt hat und es verwaltet. |
| Gruppenverantwortliche | Angemeldete Person, die für ihre Gruppe eine Halle anfragt. |
| Hallenbetreiber | Konto mit Betreiberrolle; pflegt eigene Hallen und entscheidet Anfragen. Im Pilot mit Testdaten. |
| Zeitsteuerung | Regelmäßige Prüfung im System, zum Beispiel 2 Stunden vor Beginn eines Treffens. |

### 6.2 Use-Case-Diagramme

Je ein Diagramm fasst zusammengehörige Epics zusammen. Gestrichelt umrandete Use Cases sind geplant, graue Kästen
verweisen auf ein anderes Diagramm. „«include»“: der Ablauf enthält den anderen immer; „«extend»“: er zweigt nur bei
Bedarf ab. Die Diagramme stehen im Katalog `docs/diagramme/` und sind hier unverändert übernommen.

#### Konto, Einstieg und Bedienbarkeit (Epic 1 und 9)

```mermaid
flowchart LR
  gast(["👤 Gast"])
  person(["👤 Sportinteressierte"])
  subgraph system["SportMate"]
    uc11("UC 1.1 Registrieren<br/>F-01")
    uc12("UC 1.2 Anmelden und abmelden<br/>F-01, F-02")
    uc13("UC 1.3 Passwort zurücksetzen<br/>F-36 (geplant)")
    uc14("UC 1.4 Profil pflegen<br/>F-03")
    uc15("UC 1.5 Konto löschen<br/>F-04 (geplant)")
    uc91("UC 9.1 SportMate kennenlernen<br/>F-31, F-32")
    rechtliches("Impressum und Datenschutz lesen<br/>F-44, F-45")
    uc92("UC 9.2 Mit Fehlern und Wartezeiten umgehen<br/>F-46–F-48 (geplant)")
  end
  gast --- uc11
  gast --- uc12
  gast --- uc13
  gast --- uc91
  gast --- uc92
  uc91 -. "«include»" .-> rechtliches
  uc11 -. "«include»" .-> rechtliches
  uc13 -. "«extend»" .-> uc12
  uc12 --- person
  uc14 --- person
  uc15 --- person
  uc92 --- person
  classDef geplant stroke-dasharray: 5 4
  class uc13,uc15,uc92 geplant
```

Abbildung: Use Cases Konto, Einstieg und Bedienbarkeit (Epic 1 und 9)

Links steht der Gast ohne Konto, rechts die angemeldete Person. Abgerundete Kästen sind
Use Cases mit den zugehörigen Stories; gestrichelt umrandete sind geplant und noch nicht gebaut. „«include»“ heißt:
der Ablauf enthält den anderen immer (die Datenschutzerklärung ist bei der Registrierung verlinkt), „«extend»“ heißt:
er zweigt nur bei Bedarf ab (Passwort vergessen während der Anmeldung).

#### Treffen finden (Epic 2 und 3)

```mermaid
flowchart LR
  gast(["👤 Gast"])
  person(["👤 Sportinteressierte"])
  teilnehmende(["👤 Teilnehmende"])
  subgraph system["SportMate"]
    uc21("UC 2.1 Treffen in der Liste finden und filtern<br/>F-05, F-06, F-07, F-09, F-60")
    uc22("UC 2.2 Treffen auf der Karte finden<br/>F-08")
    uc23("UC 2.3 Treffen in der Nähe suchen<br/>F-10, F-11 (geplant)")
    uc31("UC 3.1 Treffendetails ansehen<br/>F-12–F-14, F-20, F-25")
    teilen("UC 3.2 Link teilen<br/>F-15")
    route("UC 3.2 Route öffnen<br/>F-16 (geplant)")
    beitreten("UC 5.1 Beitreten<br/>siehe req-04")
  end
  gast --- uc21
  gast --- uc22
  gast --- uc23
  gast --- uc31
  uc21 --- person
  uc22 --- person
  uc31 --- person
  teilen --- teilnehmende
  route --- teilnehmende
  uc23 -. "«extend»" .-> uc21
  uc31 -. "«extend»" .-> uc21
  uc31 -. "«extend»" .-> uc22
  teilen -. "«extend»" .-> uc31
  route -. "«extend»" .-> uc31
  beitreten -. "«extend»" .-> uc31
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class uc23,route geplant
  class beitreten verweis
```

Abbildung: Use Cases Treffen finden (Epic 2 und 3)

Stöbern geht ohne Konto, deshalb ist der Gast an fast allen Abläufen beteiligt. Aus Liste
und Karte gelangt man zu den Details; von dort zweigen Teilen, Route und Beitreten ab. Gestrichelt umrandet: geplant.
Der graue Kasten verweist auf das Diagramm req-04, in dem das Beitreten ausführlich steht.

#### Treffen organisieren, Teilnahme und Benachrichtigungen (Epic 4 bis 6)

```mermaid
flowchart LR
  organisator(["👤 Organisator"])
  person(["👤 Sportinteressierte /<br/>Teilnehmende"])
  zeit(["⏱ Zeitsteuerung"])
  subgraph system["SportMate"]
    uc41("UC 4.1 Treffen erstellen<br/>F-17, F-25, F-51–F-53, F-57")
    uc42("UC 4.2 Treffen bearbeiten<br/>F-19 (geplant)")
    uc43("UC 4.3 Treffen absagen<br/>F-18")
    uc44("UC 4.4 Teilnehmende verwalten<br/>F-20, F-21")
    uc51("UC 5.1 Einem Treffen beitreten<br/>F-22, F-25, F-53")
    uc52("UC 5.2 Teilnahme zurückziehen<br/>F-23")
    uc53("UC 5.3 Eigene Treffen überblicken<br/>F-24, F-54, F-56, F-83")
    uc61("UC 6.1 Über Änderung oder Absage informieren<br/>F-26, F-29 (geplant)")
    uc62("UC 6.2 Organisator informieren<br/>F-27, F-28 (geplant)")
    anmelden("UC 1.2 Anmelden<br/>siehe req-02")
  end
  organisator --- uc41
  organisator --- uc42
  organisator --- uc43
  organisator --- uc44
  organisator --- uc53
  uc51 --- person
  uc52 --- person
  uc53 --- person
  uc62 --- zeit
  uc41 -. "«include»" .-> anmelden
  uc51 -. "«include»" .-> anmelden
  uc42 -. "«include»" .-> uc61
  uc43 -. "«include»" .-> uc61
  uc51 -. "«include»" .-> uc62
  uc52 -. "«include»" .-> uc62
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class uc42,uc61,uc62 geplant
  class anmelden verweis
```

Abbildung: Use Cases Treffen organisieren, Teilnahme und Benachrichtigungen (Epic 4 bis 6)

Links der Organisator, rechts die Personen, die beitreten, und die Zeitsteuerung, die zwei
Stunden vor Beginn die Mindestzahl prüft. Erstellen und Beitreten setzen eine Anmeldung voraus. Jede Änderung, Absage,
Zusage oder Absage einer Person löst automatisch einen Hinweis aus (geplant, gestrichelt).

#### Hallen finden, anfragen und entscheiden (Epic 7 und 8)

```mermaid
flowchart LR
  gruppe(["👤 Gruppenverantwortliche"])
  gast(["👤 Gast"])
  betreiber(["👤 Hallenbetreiber"])
  subgraph system["SportMate (Hallenpilot, Hallen als Testdaten)"]
    uc71("UC 7.1 Passende Halle finden<br/>F-37, F-38, F-39, F-62")
    uc72("UC 7.2 Halle anfragen<br/>F-33, F-34, F-75")
    uc73("UC 7.3 Anfrage verfolgen und stornieren<br/>F-40, F-41")
    uc81("UC 8.1 Halle pflegen<br/>F-42, F-43, F-61, F-77")
    uc82("UC 8.2 Anfrage entscheiden<br/>F-35, F-41, F-42, F-55")
    anmelden("UC 1.2 Anmelden<br/>siehe req-02")
    rolle("Betreiberzugang prüfen<br/>F-42")
    uc49("Belegung ansehen<br/>F-49")
    uc50("Treffen mit gebuchter Halle erstellen<br/>F-50, erweitert UC 4.1")
  end
  gast --- uc71
  gruppe --- uc71
  gruppe --- uc72
  gruppe --- uc73
  gruppe --- uc49
  gruppe --- uc50
  uc49 --- betreiber
  uc81 --- betreiber
  uc82 --- betreiber
  uc72 -. "«extend»" .-> uc71
  uc72 -. "«include»" .-> anmelden
  uc81 -. "«include»" .-> rolle
  uc82 -. "«include»" .-> rolle
  uc72 -- "offene Anfrage" --> uc82
  uc82 -- "Hinweis zur Entscheidung" --> uc73
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class anmelden verweis
```

Abbildung: Use Cases Hallen finden, anfragen und entscheiden (Epic 7 und 8)

Links die Gruppe, die eine Halle sucht, rechts der Betreiber. Eine Anfrage ist nie eine
verbindliche Buchung: Sie bleibt „Angefragt“, bis der Betreiber sie bestätigt oder ablehnt. Die
durchgezogenen Pfeile zeigen, wie die Anfrage zwischen beiden Seiten weiterläuft. Offen sind der
Filter (F-38) und der Hinweis zur Entscheidung (F-41). Die Hallen sind gekennzeichnete Testdaten.

### Epic 1: Konto und Profil

#### Use Case 1.1: Registrieren

- **Ziel:** Ein neues Konto anlegen, um Treffen zu erstellen und ihnen beizutreten.
- **Akteure:** Gast
- **Stories:** F-01, F-45 · **Stand:** teilweise (F-45: Text noch nicht von einem Menschen geprüft)
- **Ablauf im Entwurf:** design-07 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist nicht angemeldet.
- **Schritte:**
  1. Der Gast wählt „Anmelden“ und wechselt zu „Registrieren“.
  2. Er gibt E-Mail und Passwort ein; vor dem Absenden ist die Datenschutzerklärung verlinkt.
  3. Das System prüft die Eingaben.
     - a) Passwort kürzer als 8 Zeichen: Hinweis „Mindestens 8 Zeichen“, kein Konto wird angelegt.
     - b) E-Mail wird bereits verwendet: Hinweis „Diese E-Mail wird bereits verwendet“, kein zweites Konto.
  4. Das System legt das Konto an und meldet die Person an.
- **Ergebnis:** Die Person ist angemeldet; die Kopfzeile zeigt „Profil“ statt „Anmelden“.

#### Use Case 1.2: Anmelden, abmelden und zurück zum Treffen

- **Ziel:** Mit dem eigenen Konto weitermachen, auch wenn die Anmeldung erst beim Mitmachen verlangt wird.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-01, F-02 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** design-07 (design, Kapitel 5)
- **Vorbedingung:** Ein Konto existiert.
- **Schritte:**
  1. Der Gast sieht sich ein Treffen an und wählt „Jetzt teilnehmen“ oder „Treffen erstellen“.
  2. Das System zeigt die Anmeldung statt der Aktion.
  3. Der Gast gibt E-Mail und Passwort ein.
     - a) Falsches Passwort: Hinweis „E-Mail oder Passwort falsch“, die Person bleibt abgemeldet.
     - b) Passwort vergessen: weiter mit Use Case 1.3.
  4. Das System meldet die Person an und führt sie zurück zur vorherigen Seite; eine Teilnahme wird nicht automatisch ausgelöst.
  5. Später wählt die Person „Abmelden“; „Treffen erstellen“ führt danach wieder zur Anmeldung.
     - a) Eine angemeldete Person öffnet die Anmeldeseite: Hinweis „Du bist bereits angemeldet“ mit Link zum Profil.
- **Ergebnis:** Die Person ist angemeldet und an der Stelle, an der sie mitmachen wollte.

#### Use Case 1.3: Passwort zurücksetzen

- **Ziel:** Nach einem vergessenen Passwort wieder ins eigene Konto kommen.
- **Akteure:** Gast
- **Stories:** F-36 · **Stand:** geplant
- **Ablauf im Entwurf:** design-21 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist nicht angemeldet; die App läuft nicht im Demo-Modus.
- **Schritte:**
  1. Der Gast wählt auf der Anmeldeseite „Passwort vergessen“ und gibt seine E-Mail ein.
  2. Das System zeigt immer dieselbe Meldung „Wenn ein Konto zu dieser E-Mail existiert, haben wir dir einen Link geschickt“.
     - a) Es gibt kein Konto zu dieser E-Mail: Es wird keine E-Mail versandt; die Meldung verrät das nicht.
     - b) Demo-Modus: Hinweis „Im Demo-Modus nicht verfügbar“.
  3. Der Gast öffnet den Link aus der E-Mail.
     - a) Link älter als 60 Minuten oder schon benutzt: Hinweis „Der Link ist abgelaufen – fordere einen neuen an“.
  4. Er gibt ein neues Passwort ein.
     - a) Kürzer als 8 Zeichen: Hinweis „Mindestens 8 Zeichen“, nichts wird gespeichert.
  5. Das System speichert das neue Passwort; das alte gilt nicht mehr.
- **Ergebnis:** Die Anmeldung gelingt mit dem neuen Passwort.

#### Use Case 1.4: Profil pflegen

- **Ziel:** Anderen zeigen, wer man ist und was man spielt, ohne private Daten preiszugeben.
- **Akteure:** Sportinteressierte
- **Stories:** F-03 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** design-22 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Profil“.
  2. Sie gibt Anzeigenamen, Sportarten mit Niveau und Altersgruppe an.
  3. Das System prüft die Angaben.
     - a) Anzeigename kürzer als 2 oder länger als 40 Zeichen: Hinweis „2–40 Zeichen“, nichts wird gespeichert.
  4. Das System speichert das Profil.
- **Ergebnis:** Andere sehen Anzeigename, Sportarten mit Niveau und Altersgruppe, aber weder E-Mail noch Geburtsdatum.
  Ein leeres Profil hindert niemanden am Beitreten.

#### Use Case 1.5: Konto löschen

- **Ziel:** Das eigene Konto mit allen Daten entfernen.
- **Akteure:** Sportinteressierte
- **Stories:** F-04 · **Stand:** geplant
- **Ablauf im Entwurf:** design-23 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person wählt im Profil „Konto löschen“.
  2. Das System fragt nach einer Bestätigung.
  3. Die Person bestätigt.
     - a) Sie organisiert noch ein kommendes Treffen: Hinweis „Sage zuerst deine Treffen ab“, nichts wird gelöscht.
  4. Das System entfernt Konto und Teilnahmen und meldet die Person ab.
- **Ergebnis:** Die Anmeldung mit den alten Zugangsdaten schlägt fehl; Treffen, an denen sie teilnahm, haben einen Platz mehr frei.

### Epic 2: Treffen entdecken

#### Use Case 2.1: Treffen in der Liste finden und filtern

- **Ziel:** Schnell ein passendes kommendes Treffen mit freien Plätzen finden.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-05, F-06, F-07, F-09 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** design-04 (design, Kapitel 5)
- **Vorbedingung:** keine; Stöbern geht ohne Konto.
- **Schritte:**
  1. Die Person öffnet „Entdecken“.
  2. Das System zeigt kommende Treffen mit „x von y Plätzen frei“; ausgebuchte stehen zuletzt, begonnene und abgesagte fehlen.
  3. Die Person wählt Sportarten (oder „Weitere“ für Treffen mit eigener Sportart), Zeitraum („Heute“, „Morgen“, „Diese Woche“ oder ein Datum), Niveau oder Altersgruppe
     oder gibt ein Suchwort ein.
  4. Das System zeigt nur passende Treffen; Treffen mit „Alle Niveaus“ oder ohne Altersgruppe passen immer.
     - a) Kein Treffen passt: „Keine Treffen gefunden“ mit Link „Selbst ein Treffen erstellen“.
     - b) Suchwort besteht nur aus Leerzeichen: Das System zeigt alle Treffen.
  5. Die Person wählt ein Treffen und gelangt zu den Details (Use Case 3.1).
     - a) „Filter zurücksetzen“: Die Liste zeigt wieder alle kommenden Treffen.
- **Ergebnis:** Die Person hat ein passendes Treffen gefunden oder weiß, dass es keines gibt, und kann selbst eines erstellen.

#### Use Case 2.2: Treffen auf der Karte finden

- **Ziel:** Erkennen, wo die Treffen stattfinden.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-08 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** design-20 (design, Kapitel 5)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person öffnet „Entdecken“; die Karte zeigt dieselben Treffen wie die Liste, auch nach dem Filtern.
  2. Liegen Treffen nah beieinander, fasst das System sie zu einer Gruppe mit Anzahl zusammen.
     - a) Die Person wählt eine Gruppe: Die Treffen erscheinen einzeln; „Alle Treffen auf der Karte zeigen“ stellt die Gesamtansicht wieder her.
  3. Die Person wählt eine Markierung; die Details des Treffens öffnen sich.
     - a) Die Kartenkacheln laden nicht: Die Karte zeigt „Karte nicht verfügbar“, die Liste bleibt bedienbar.
- **Ergebnis:** Die Person kennt den Ort des Treffens.

#### Use Case 2.3: Treffen in der Nähe eines Ortes suchen

- **Ziel:** Nur Treffen in erreichbarer Nähe sehen, ohne den eigenen Standort preiszugeben.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-10, F-11 · **Stand:** geplant
- **Ablauf im Entwurf:** design-24 (design, Kapitel 5)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person gibt einen Stadtteil ein, zum Beispiel „Weiche“, oder wählt „Meinen Standort verwenden“.
     - a) Standortfreigabe verweigert: Hinweis „Standort nicht freigegeben – gib einen Ort ein“, die Ortssuche ist ausgewählt.
  2. Sie wählt einen Umkreis von 2, 5, 10 oder 20 km; vorausgewählt sind 5 km.
  3. Das System zentriert die Karte auf den Ort und zeigt nur Treffen im Umkreis.
- **Ergebnis:** Die Person sieht Treffen in ihrer Nähe. Der Suchort wird weder im Konto noch in der Datenbank gespeichert.

### Epic 3: Treffen-Details

#### Use Case 3.1: Treffendetails ansehen und entscheiden

- **Ziel:** Vor der Zusage alles wissen, was für eine sichere Entscheidung nötig ist.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-12, F-13, F-14, F-20, F-25 · **Stand:** teilweise
- **Ablauf im Entwurf:** design-16 (design, Kapitel 5)
- **Vorbedingung:** Ein Treffen wurde in Liste, Karte oder über einen Link gewählt.
- **Schritte:**
  1. Das System zeigt Sportart, Tag und Uhrzeit, Treffpunkt, Niveau, Altersangabe, freie Plätze und den Status
     „Sucht noch Mitspielende (noch n)“ oder „Findet statt“.
  2. Es zeigt, was mitzubringen ist, und „Was erwartet dich?“.
  3. Es zeigt, wer organisiert, mit Anzahl organisierter Treffen, aber ohne Kontaktdaten.
  4. Teilnehmende und der Organisator sehen die Anzeigenamen aller Teilnehmenden; andere sehen nur die Anzahl.
     - a) Treffen ausgebucht: „Ausgebucht“ statt freier Plätze, kein Beitritt möglich.
     - b) Treffen abgesagt: „Abgesagt“, keine Schaltfläche zum Teilnehmen.
  5. Die Person entscheidet sich und tritt bei (Use Case 5.1) oder geht zurück zur Übersicht.
- **Ergebnis:** Die Person kann ohne Rückfrage über ihre Teilnahme entscheiden.

#### Use Case 3.2: Treffen teilen und Route öffnen

- **Ziel:** Ein Treffen an die eigene Gruppe weitergeben und den Treffpunkt finden.
- **Akteure:** Organisator, Teilnehmende, Gast
- **Stories:** F-15, F-16 · **Stand:** teilweise (F-16 geplant)
- **Ablauf im Entwurf:** design-16 (design, Kapitel 5)
- **Vorbedingung:** Die Details eines Treffens sind geöffnet.
- **Schritte:**
  1. Die Person wählt „Link kopieren“; das System kopiert den Link und meldet „Link kopiert“.
  2. Eine andere Person öffnet den Link ohne Anmeldung und sieht die Details.
     - a) Das Treffen gibt es nicht: „Treffen nicht gefunden“ mit Link zur Übersicht.
  3. Eine Teilnehmende wählt „Route öffnen“; in einem neuen Tab öffnet sich eine Routenplanung zum Treffpunkt.
- **Ergebnis:** Die Gruppe findet das Treffen und den Weg dorthin.

### Epic 4: Treffen organisieren

#### Use Case 4.1: Treffen erstellen

- **Ziel:** Ein Treffen veröffentlichen, damit fehlende Mitspieler beitreten.
- **Akteure:** Organisator
- **Stories:** F-17, F-25, F-51, F-52, F-53, F-57, F-59 · **Stand:** teilweise (F-52: Test gegen den echten Ortssuchdienst offen; F-59 geplant)
- **Ablauf im Entwurf:** design-05 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist angemeldet; sonst zuerst Use Case 1.2.
- **Schritte:**
  1. Der Organisator wählt „Treffen erstellen“.
  2. Er gibt Titel, Sportart (eine der festen oder „Andere Sportart“ mit eigenem Namen), Treffpunkt mit Kartenpunkt (auf Wunsch über PLZ, Ort und optional Straße mit „Suchen“, F-52), Datum, Beginn und Ende, Kapazität, Mindestzahl, Niveau,
     Altersgruppe, Mitbringen und Beschreibung ein.
  3. Er wählt „Veröffentlichen“; das System prüft die Angaben.
     - a) Treffpunkt fehlt: Feld markiert mit „Bitte den Treffpunkt mit 5–200 Zeichen beschreiben.“, nichts wird gespeichert.
     - b) Beginn liegt in der Vergangenheit: „Der Termin muss in der Zukunft liegen“.
     - c) Ende vor Beginn: „Das Ende muss nach dem Beginn liegen“.
     - d) Kapazität unter 2 oder über 50: „Die maximale Teilnehmerzahl muss zwischen 2 und 50 liegen.“
     - e) Mindestzahl größer als Kapazität: „Mindestzahl darf die Plätze nicht übersteigen“.
     - f) Das neue Treffen überschneidet sich zeitlich mit einem eigenen, nicht abgesagten Treffen: Das Formular zeigt „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“ als Fehler, nichts wird gespeichert; direkt anschließend ist erlaubt (F-53).
     - g) „Andere Sportart“ ist gewählt, der Name hat weniger als 2 oder mehr als 30 Zeichen: Feld markiert mit „Bitte eine Sportart mit 2–30 Zeichen angeben.“, Schritt 2 öffnet sich nicht. Leerzeichen am Rand werden entfernt; eine Schreibweise einer festen Sportart („volleyball“) wird zur festen Sportart (F-51).
     - h) Ortssuche (F-52): Eingabe leer oder PLZ ohne 5 Ziffern: „Bitte PLZ (5 Ziffern) oder Ort angeben.“; Ort nicht gefunden: „Ort nicht gefunden – prüfe PLZ und Ort.“; Dienst nicht erreichbar: „Suche gerade nicht möglich – verschiebe die Karte selbst.“ In allen Fällen bleibt der Punkt unverändert und die Karte lässt sich von Hand verschieben.
  4. Das System speichert das Treffen; der Organisator zählt als erster Teilnehmender.
- **Ergebnis:** Das Treffen erscheint in Liste und Karte und unter „Meine Treffen“ mit „Ich organisiere“.

#### Use Case 4.2: Treffen bearbeiten

- **Ziel:** Ein Treffen an geänderte Bedingungen anpassen.
- **Akteure:** Organisator
- **Stories:** F-19, F-26 · **Stand:** geplant
- **Ablauf im Entwurf:** design-25 (design, Kapitel 5)
- **Vorbedingung:** Der Organisator ist angemeldet; das Treffen hat noch nicht begonnen.
- **Schritte:**
  1. Der Organisator öffnet sein Treffen und wählt „Bearbeiten“.
     - a) Das Treffen hat schon begonnen: „Bearbeiten“ ist nicht verfügbar.
  2. Er ändert Zeit, Ort oder Plätze und speichert.
     - a) Kapazität kleiner als die Zahl der Angemeldeten: „Mindestens n – so viele sind schon angemeldet“, nichts wird gespeichert.
  3. Das System speichert die Änderung; Teilnehmende erhalten einen Hinweis (Use Case 6.1).
- **Ergebnis:** Alle sehen die neuen Angaben. Andere Personen können das Treffen nicht ändern; die Datenbank lehnt das ab.

#### Use Case 4.3: Treffen absagen

- **Ziel:** Verhindern, dass jemand umsonst zum Treffpunkt kommt.
- **Akteure:** Organisator
- **Stories:** F-18, F-26, F-29 · **Stand:** teilweise (Hinweise geplant)
- **Ablauf im Entwurf:** design-17 (design, Kapitel 5)
- **Vorbedingung:** Der Organisator ist angemeldet; das Treffen ist kommend.
- **Schritte:**
  1. Der Organisator wählt „Treffen absagen“.
  2. Das System fragt nach einer Bestätigung; er bestätigt.
  3. Das System setzt den Status auf „Abgesagt“ und entfernt das Treffen aus Liste und Karte.
  4. Teilnehmende erhalten einen Hinweis, bei Absage weniger als 24 Stunden vor Beginn zusätzlich eine E-Mail (Use Case 6.1).
- **Ergebnis:** Das Treffen steht bei allen Teilnehmenden unter „Meine Treffen“ als „Abgesagt“; niemand kann mehr beitreten.

#### Use Case 4.4: Teilnehmende verwalten

- **Ziel:** Wissen, wer kommt, und einen Platz freigeben, wenn jemand nicht kommt.
- **Akteure:** Organisator
- **Stories:** F-20, F-21 · **Stand:** teilweise (F-21 geplant)
- **Ablauf im Entwurf:** design-28 (design, Kapitel 5)
- **Vorbedingung:** Der Organisator ist angemeldet.
- **Schritte:**
  1. Der Organisator öffnet sein Treffen und sieht die Anzeigenamen aller Teilnehmenden, ohne E-Mail-Adressen.
  2. Er wählt bei einer Person „Entfernen“ und bestätigt.
     - a) Er wählt sich selbst: nicht möglich, Hinweis „Sage das Treffen stattdessen ab“.
  3. Das System entfernt die Person; ein Platz wird frei.
- **Ergebnis:** Die entfernte Person sieht das Treffen nicht mehr unter „Meine Treffen“.

### Epic 5: Teilnahme

#### Use Case 5.1: Einem Treffen beitreten

- **Ziel:** Sicher wissen, dass man dabei ist.
- **Akteure:** Sportinteressierte
- **Stories:** F-22, F-25, F-27, F-53 · **Stand:** teilweise
- **Ablauf im Entwurf:** design-06 (design, Kapitel 5)
- **Vorbedingung:** Das Treffen ist kommend und nicht abgesagt.
- **Schritte:**
  1. Die Person wählt in der Liste oder in den Details „Jetzt teilnehmen“.
     - a) Nicht angemeldet: Use Case 1.2, danach zurück zum Treffen.
     - b) Ausgebucht: Statt „Jetzt teilnehmen“ steht „Ausgebucht“.
     - c) Das Treffen überschneidet sich zeitlich mit einem eigenen, nicht abgesagten Treffen: Statt „Jetzt teilnehmen“ steht in den Details „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“; ein Klick in der Liste zeigt dieselbe Meldung als Fehler. Direkt anschließende Treffen (Ende = Beginn) sind erlaubt (F-53).
  2. Das System trägt die Person ein und zeigt „Du bist dabei“.
     - a) Zwei Personen wollen gleichzeitig den letzten Platz: Genau eine bekommt ihn, die andere sieht „Leider gerade ausgebucht“.
     - b) Doppelklick oder Wiederholung nach Netzfehler: Die Teilnehmerzahl bleibt gleich.
  3. Das System aktualisiert freie Plätze und Status; ist die Mindestzahl erreicht, steht dort „Findet statt“.
  4. Der Organisator erhält einen Hinweis (Use Case 6.2).
- **Ergebnis:** Das Treffen steht unter „Meine Treffen“ mit „Angemeldet“.

#### Use Case 5.2: Teilnahme zurückziehen

- **Ziel:** Den eigenen Platz freigeben, wenn etwas dazwischenkommt.
- **Akteure:** Teilnehmende
- **Stories:** F-23, F-27 · **Stand:** teilweise (F-27 geplant)
- **Ablauf im Entwurf:** design-08 (design, Kapitel 5)
- **Vorbedingung:** Die Person nimmt am Treffen teil; es hat noch nicht begonnen.
- **Schritte:**
  1. Die Person wählt „Teilnahme zurückziehen“ und bestätigt.
     - a) Das Treffen hat schon begonnen: Zurückziehen ist nicht möglich.
  2. Das System entfernt nur diese Person; ein Platz wird frei.
  3. Der Organisator erhält einen Hinweis (Use Case 6.2).
- **Ergebnis:** Das Treffen steht nicht mehr unter ihren „Meine Treffen“.

#### Use Case 5.3: Eigene Treffen überblicken

- **Ziel:** Wissen, was man organisiert und wo man zugesagt hat.
- **Akteure:** Sportinteressierte, Organisator
- **Stories:** F-24, F-54, F-56, F-83 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** design-18 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Meine Treffen“.
  2. Das System zeigt organisierte Treffen mit „Ich organisiere“ und zugesagte mit „Angemeldet“, abgesagte mit „Abgesagt“.
     - a) Keine Treffen: „Noch keine Treffen“ mit Link zur Übersicht.
  3. Vergangene Treffen stehen unter „Vergangen“ und lassen sich mit „Nochmal organisieren“ als Vorlage nutzen.
  4. Das Profil zeigt die Anzahl der Treffen, bei denen sie dabei ist und die sie organisiert.
- **Ergebnis:** Die Person hat den Überblick über ihre Treffen.

### Epic 6: Benachrichtigungen

#### Use Case 6.1: Über Änderung oder Absage informiert werden

- **Ziel:** Nicht umsonst losgehen.
- **Akteure:** Teilnehmende, Organisator
- **Stories:** F-26, F-29 · **Stand:** geplant
- **Ablauf im Entwurf:** design-26 (design, Kapitel 5)
- **Vorbedingung:** Die Person nimmt an einem Treffen teil.
- **Schritte:**
  1. Der Organisator ändert Zeit oder Ort oder sagt ab (Use Case 4.2 oder 4.3).
  2. Das System erzeugt für jede teilnehmende Person einen Hinweis, zum Beispiel „Treffen A: Beginn jetzt 19:00 Uhr“ mit Link.
     - a) Absage weniger als 24 Stunden vor Beginn: zusätzlich genau eine E-Mail „Abgesagt: <Titel>“.
  3. Beim nächsten Öffnen zeigt das Glockensymbol die Zahl neuer Hinweise.
  4. Die Person öffnet den Hinweis; er bleibt in der Liste, aber ohne Neu-Markierung.
- **Ergebnis:** Alle Teilnehmenden kennen die Änderung; Personen ohne Teilnahme erhalten nichts.

#### Use Case 6.2: Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren

- **Ziel:** Wissen, ob das eigene Treffen angenommen wird, und rechtzeitig reagieren.
- **Akteure:** Organisator, Zeitsteuerung
- **Stories:** F-27, F-28 · **Stand:** geplant
- **Ablauf im Entwurf:** design-27 (design, Kapitel 5)
- **Vorbedingung:** Der Organisator hat ein kommendes Treffen.
- **Schritte:**
  1. Eine Person tritt bei oder zieht zurück (Use Case 5.1 oder 5.2).
  2. Das System erzeugt einen Hinweis, zum Beispiel „Tom ist dabei – 4 von 8“ oder „Tom hat abgesagt – 3 von 8“.
  3. Zwei Stunden vor Beginn prüft die Zeitsteuerung die Mindestzahl.
     - a) Mindestzahl erreicht: kein Hinweis.
  4. Fehlt die Mindestzahl, erhält der Organisator „Mindestzahl noch nicht erreicht (3 von 4)“.
- **Ergebnis:** Der Organisator kann rechtzeitig absagen oder weiter werben.

### Epic 7: Hallen finden und anfragen

Im Pilot sind alle Hallen gekennzeichnete Testdaten („(Testdaten)“ im Namen).

#### Use Case 7.1: Passende Halle finden

- **Ziel:** Eine Halle finden, die zu Sportart und Zeit der Gruppe passt, und die Kosten vorher kennen.
- **Akteure:** Gruppenverantwortliche, Gast
- **Stories:** F-37, F-38, F-39, F-49, F-62 · **Stand:** teilweise (Mindestbuchung und „Preis auf Anfrage“ fehlen; Filter F-38, Schritte 2 und 3, geplant)
- **Ablauf im Entwurf:** design-29 (design, Kapitel 5)
- **Vorbedingung:** keine; Stöbern geht ohne Konto.
- **Schritte:**
  1. Die Person öffnet „Hallen“; das System zeigt Hallen auf Karte und Liste mit Name, Adresse und hervorgehobenem Richtpreis.
     - a) Keine Halle eingetragen: „Noch keine Hallen eingetragen“.
     - b) Kartenkacheln laden nicht: „Karte nicht verfügbar“, die Liste bleibt bedienbar.
  2. Sie wählt Sportart, Datum und Uhrzeit.
  3. Das System zeigt nur Hallen, die die Sportart anbieten, zu der Zeit geöffnet sind und keine bestätigte
     Anfrage zur gleichen Zeit haben; dabei steht „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“.
     - a) Keine Halle passt: „Keine passende Halle gefunden“ mit „Filter zurücksetzen“.
  4. Sie wählt eine Halle; das System zeigt Adresse, Sportarten, Öffnungszeiten, Ausstattung, Richtpreis pro Stunde
     und Mindestbuchung.
     - a) Kein Preis hinterlegt: „Preis auf Anfrage“; eine Anfrage bleibt möglich.
- **Ergebnis:** Die Person kennt eine passende Halle mit Kosten und kann sie anfragen (Use Case 7.2).

#### Use Case 7.2: Halle anfragen

- **Ziel:** Für die Gruppe eine Halle anfragen und wissen, dass die Anfrage noch nicht verbindlich ist.
- **Akteure:** Gruppenverantwortliche; beteiligt: Hallenbetreiber
- **Stories:** F-33, F-34, F-39, F-75 · **Stand:** teilweise (F-39)
- **Ablauf im Entwurf:** design-30 (design, Kapitel 5)
- **Vorbedingung:** Eine Halle ist gewählt (Use Case 7.1).
- **Schritte:**
  1. Die Person wählt „Halle anfragen“. Die Hallenseite zeigt dabei Ausstattung und Hallenregeln unter „Auf einen Blick“ und in einem Kartenausschnitt „Lage der Halle“, wo die Halle liegt (F-39 Fassung 2, 08.12.2026).
     - a) Nicht angemeldet: Use Case 1.2, danach zurück zum Formular.
  2. Sie gibt Datum, Beginn, Ende und Gruppengröße ein; Name und Kontakt der verantwortlichen Person kommen fest aus ihrem Konto (F-33 Fassung 2, 08.12.2026; die Sportart wird nicht mehr abgefragt).
     - a) Ende vor Beginn: „Das Ende muss nach dem Beginn liegen“, nichts wird gespeichert.
  3. Das System zeigt den Richtpreis für die gewählte Dauer, zum Beispiel „Richtpreis 50 € – endgültiger Preis laut
     Angebot des Betreibers“, und die Stornobedingungen; für die Hallenregeln verweist der Kasten auf „Auf einen Blick“ (F-39).
  4. Sie bestätigt „Hallenregeln und Stornobedingungen gelesen“ und sendet ab.
     - a) Häkchen fehlt: Es wird nicht gesendet.
  5. Das System speichert die Anfrage mit „Angefragt – noch keine verbindliche Buchung“ und dem Preis zum Zeitpunkt des Absendens.
- **Ergebnis:** Die Anfrage steht unter „Meine Anfragen“. Der Betreiber sieht nur Name und Kontakt der verantwortlichen
  Person, Gruppengröße, Zeit und, falls angegeben, die Sportart, keine Daten weiterer Personen.

#### Use Case 7.3: Anfrage verfolgen und stornieren

- **Ziel:** Wissen, woran man ist, und keine Halle blockieren, die man nicht mehr braucht.
- **Akteure:** Gruppenverantwortliche
- **Stories:** F-40, F-41 · **Stand:** teilweise (Hinweis F-41, Schritt 2, geplant)
- **Ablauf im Entwurf:** design-31 (design, Kapitel 5)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Meine Anfragen“; das System zeigt jede Anfrage mit Status „Angefragt“, „Bestätigt“,
     „Abgelehnt“ oder „Storniert“.
     - a) Keine Anfragen: „Noch keine Anfragen“ mit Link zu „Hallen“.
  2. Entscheidet der Betreiber, erhält sie einen Hinweis, zum Beispiel „Halle Demo Nord: Anfrage für Fr, 12.12.,
     18:00–20:00 bestätigt“.
  3. Bei einer offenen oder bestätigten Anfrage wählt sie „Stornieren“ und bestätigt den Dialog „Anfrage stornieren?“, der auf
     die Stornobedingungen der Halle hinweist.
     - a) Der Termin hat schon begonnen: Stornieren ist nicht mehr möglich.
  4. Das System setzt den Status auf „Storniert“; die Zeit ist wieder frei.
- **Ergebnis:** Die Gruppe kennt den Stand; stornierte Anfragen erscheinen beim Betreiber nicht mehr als offen.
  Andere Personen können die Anfragen nicht lesen.

### Epic 8: Bereich für Hallenbetreiber

#### Use Case 8.1: Halle pflegen

- **Ziel:** Gruppen sehen vor der Anfrage richtige Angaben.
- **Akteure:** Hallenbetreiber
- **Stories:** F-42, F-43, F-61, F-77 · **Stand:** teilweise (Mindestdauer fehlt; Bild-Upload nie mit dem echten Speicher ausgeführt)
- **Ablauf im Entwurf:** design-32 (design, Kapitel 5)
- **Vorbedingung:** Ein Konto mit Betreiberrolle ist angemeldet; die Rolle vergibt nur das Team.
- **Schritte:**
  1. Der Betreiber öffnet den „Betreiberbereich“ und wählt seine Halle.
     - a) Konto ohne Betreiberrolle: „Kein Zugriff“.
  2. Er ändert Adresse, Sportarten, Ausstattung (feste Auswahl und eigene Punkte, F-43 seit 08.12.2026), Bilder, Richtpreis, Stornobedingungen oder Öffnungszeiten und speichert; Bedingungen wie „keine Straßenschuhe“ stehen in den Hallenregeln.
     - a) Name oder Adresse fehlt: Meldung am Feld, nichts wird gespeichert.
     - b) Preis unter 0 € oder über 500 €: „Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.“
     - c) Ende eines Zeitfensters vor dem Beginn: „Ein Zeitfenster muss nach seinem Beginn enden.“
  3. Das System speichert die Angaben.
- **Ergebnis:** Die Hallendetails zeigen die neuen Angaben. Offene Anfragen behalten ihren Preis vom Absenden.
  Betreiber anderer Hallen können nichts ändern.

#### Use Case 8.2: Anfrage entscheiden

- **Ziel:** Nur selbst bestätigte Termine sind verbindlich; eine Hallenzeit wird nie doppelt vergeben.
- **Akteure:** Hallenbetreiber; beteiligt: Gruppenverantwortliche
- **Stories:** F-35, F-41, F-42, F-49, F-55 · **Stand:** teilweise (Leerzustand in F-55 ungeprüft; Hinweis F-41 geplant)
- **Ablauf im Entwurf:** design-33 (design, Kapitel 5)
- **Vorbedingung:** Der Betreiber ist angemeldet; es gibt eine offene Anfrage für seine Halle.
- **Schritte:**
  1. Der Betreiber öffnet den „Betreiberbereich“; das System zeigt die offenen Anfragen seiner Hallen mit Zeit, Sportart,
     Gruppengröße sowie Name und Kontakt der verantwortlichen Person.
  2. Er öffnet eine Anfrage.
     - a) Die Anfrage wurde inzwischen storniert: Sie steht als „Storniert“ da, ohne Schaltflächen zum Entscheiden.
  3. Er wählt „Bestätigen“ oder „Ablehnen“.
     - a) Die Zeit überschneidet sich mit einer bestätigten Anfrage: Beim Bestätigen erscheint „In dieser Zeit ist die Halle
       bereits bestätigt vergeben.“, die Anfrage bleibt „Angefragt“.
     - b) Zwei sich überschneidende Anfragen werden gleichzeitig bestätigt: Genau eine wird bestätigt, die andere bleibt „Angefragt“.
  4. Das System speichert die Entscheidung; die Gruppenverantwortliche erhält einen Hinweis (Use Case 7.3).
- **Ergebnis:** Die Anfrage ist „Bestätigt“ oder „Abgelehnt“.

### Epic 9: Vertrauen, Recht und Bedienbarkeit

#### Use Case 9.1: SportMate kennenlernen

- **Ziel:** Beim ersten Besuch verstehen, was SportMate ist, und den passenden Einstieg finden.
- **Akteure:** Gast
- **Stories:** F-31, F-32, F-44, F-45 · **Stand:** teilweise (F-45: Text noch nicht von einem Menschen geprüft)
- **Ablauf im Entwurf:** design-19 (design, Kapitel 5)
- **Vorbedingung:** keine
- **Schritte:**
  1. Der Gast öffnet die Startseite; sie zeigt, was SportMate ist, die Schritte „Sportart wählen → Treffen finden → Bin dabei“
     und eine Kartenvorschau mit echten kommenden Treffen.
     - a) Keine kommenden Treffen oder Ladefehler: ein erklärender Text statt Markierungen; beide Einstiege bleiben sichtbar.
     - b) Ohne Server-Konfiguration: Die App läuft im Demo-Modus mit dauerhaftem Hinweis „Demo-Modus“.
  2. Er wählt eine Sportart und landet in „Entdecken“ mit dieser Sportart vorgewählt.
     - a) Er wählt „Treffen erstellen“: als Gast zuerst die Anmeldung (Use Case 1.2).
  3. In der Fußzeile findet er Impressum und Datenschutzerklärung, lesbar ohne Anmeldung.
- **Ergebnis:** Der Gast weiß, was SportMate bietet und wer dahintersteht, und ist im passenden Bereich.

#### Use Case 9.2: Mit Fehlern und Wartezeiten umgehen

- **Ziel:** Nie ratlos vor einer leeren oder technischen Seite stehen.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-46, F-47, F-48 · **Stand:** geplant
- **Ablauf im Entwurf:** design-34 (design, Kapitel 5)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person öffnet eine Seite mit Liste, zum Beispiel „Entdecken“, „Meine Treffen“, „Hallen“ oder „Meine Anfragen“.
  2. Während des Ladens zeigt das System eine einheitliche Ladeanzeige, die auch ein Screenreader ansagt.
     - a) Die Daten kommen nicht: „Das hat nicht geklappt“ mit „Erneut versuchen“.
     - b) Es gibt keine Einträge: ein Leerzustand mit Text und nächstem Schritt.
  3. Die Person öffnet einen falschen Link.
     - a) Seite unbekannt: „Seite nicht gefunden“ mit „Zur Startseite“ und „Treffen entdecken“.
     - b) Unerwarteter Fehler: „Etwas ist schiefgelaufen“ mit „Erneut versuchen“, ohne technische Fehlermeldung.
  4. Alle Schritte gelingen auch nur mit der Tastatur, mit sichtbarem Fokus.
- **Ergebnis:** Die Person weiß in jeder Lage, was passiert und wie es weitergeht.

### Zuordnung Use Case → Stories

Tabelle: Zuordnung Use Case → Stories

| Use Case | Stories | Stand |
| --- | --- | --- |
| 1.1 Registrieren | F-01, F-45 | teilweise |
| 1.2 Anmelden, abmelden und zurück zum Treffen | F-01, F-02 | umgesetzt |
| 1.3 Passwort zurücksetzen | F-36 | geplant |
| 1.4 Profil pflegen | F-03 | umgesetzt |
| 1.5 Konto löschen | F-04 | geplant |
| 2.1 Treffen in der Liste finden und filtern | F-05, F-06, F-07, F-09 | umgesetzt |
| 2.2 Treffen auf der Karte finden | F-08 | umgesetzt |
| 2.3 Treffen in der Nähe eines Ortes suchen | F-10, F-11 | geplant |
| 3.1 Treffendetails ansehen und entscheiden | F-12, F-13, F-14, F-20, F-25 | teilweise |
| 3.2 Treffen teilen und Route öffnen | F-15, F-16 | teilweise |
| 4.1 Treffen erstellen | F-17, F-25, F-51, F-52, F-53, F-57, F-59 | teilweise |
| 4.2 Treffen bearbeiten | F-19, F-26 | geplant |
| 4.3 Treffen absagen | F-18, F-26, F-29 | teilweise |
| 4.4 Teilnehmende verwalten | F-20, F-21 | teilweise |
| 5.1 Einem Treffen beitreten | F-22, F-25, F-27, F-53 | teilweise |
| 5.2 Teilnahme zurückziehen | F-23, F-27 | teilweise |
| 5.3 Eigene Treffen überblicken | F-24, F-54, F-56, F-83 | umgesetzt |
| 6.1 Über Änderung oder Absage informiert werden | F-26, F-29 | geplant |
| 6.2 Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren | F-27, F-28 | geplant |
| 7.1 Passende Halle finden | F-37, F-38, F-39, F-49, F-62 | teilweise |
| 7.2 Halle anfragen | F-33, F-34, F-39, F-75 | teilweise |
| 7.3 Anfrage verfolgen und stornieren | F-40, F-41 | teilweise |
| 8.1 Halle pflegen | F-42, F-43, F-61, F-77 | teilweise |
| 8.2 Anfrage entscheiden | F-35, F-41, F-42, F-49, F-55 | teilweise |
| 9.1 SportMate kennenlernen | F-31, F-32, F-44, F-45 | teilweise |
| 9.2 Mit Fehlern und Wartezeiten umgehen | F-46, F-47, F-48 | geplant |

Stories ohne eigenen Use Case: F-30 (Nachricht an die Gruppe, Won't), F-50 (Erweiterung von 4.1), F-58 und F-60 (Anzeige in 2.1 und 3.1), F-63 (melden und blockieren, Erweiterung von 4.4) sowie
die Bezahl-Demo F-64 bis F-67, F-70 bis F-74, F-76 und F-78 bis F-82, die nicht zum Produktumfang zählt.

## 7. Qualitätsanforderungen und Randbedingungen

### 7.1 Qualitätsziele (Reihenfolge nach Bedeutung)

1. **Bedienbarkeit:** Die Feedbackrunde zeigt, dass schon kleine Unklarheiten (Teilnahme-Button, Altersangabe, Einstieg)
   den Ablauf stoppen (FB-44, FB-45, FB-58).
2. **Zuverlässigkeit:** Organisierende brauchen eine verlässliche Teilnehmerzahl (FB-18, FB-19); ein Treffen, das
   ausfällt oder überbucht ist, kostet Vertrauen (FB-41).
3. **Sicherheit und Datenschutz:** Nur Berechtigte ändern Treffen; Standort und persönliche Daten bleiben privat
   (FB-14, FB-38, DSGVO).
4. **Wartbarkeit:** Messung durch SE-Eval und Tests auf mehreren Ebenen.

### 7.2 Messbare Qualitätsanforderungen

| ID | Merkmal | Anforderung | Prüfung | Stand 26.12.2026 |
| --- | --- | --- | --- | --- |
| NFR-1 | Bedienbarkeit | Neue Nutzer finden ohne Hilfe in höchstens 2 Minuten ein passendes Treffen und treten bei. | Nutzertest, erfüllt bei mind. 4 von 5 Personen | offen (bisher 1 von 1 Person, Ziel 5) |
| NFR-2 | Bedienbarkeit | Ein Treffen ist in höchstens 6 Eingabeschritten erstellt. | Klickpfad zählen | offen; Messdefinition „Eingabeschritt“ offen |
| NFR-3 | Kompatibilität | Alle Kernabläufe ab 360 px Breite ohne horizontales Scrollen bedienbar. | Playwright mit 360-px-Viewport | Akzeptanztests F-08 AK4 und F-17 AK5 vorhanden |
| NFR-4 | Performance | Karte mit bis zu 100 Treffen über 4G in höchstens 3 Sekunden geladen. | Lighthouse | offen, nicht gemessen |
| NFR-5 | Zuverlässigkeit | Ein Platz wird auch bei gleichzeitigem Beitritt nie doppelt vergeben. | Paralleltest mit 2 Clients gegen Supabase | lokal geprüft am 26.12.2026: 100 von 100 Durchläufen mit zwei gleichzeitigen Sitzungen richtig |
| NFR-6 | Zuverlässigkeit | Eine Hallenzeit hat nie zweimal den Status „Bestätigt“. | Unit/E2E im Demo-Modus; Exclusion-Constraint manuell gegen die DB | im Demo-Modus getestet (F-35 AK4); Datenbank lokal geprüft: 50 von 50 gleichzeitige Bestätigungen richtig (F-35 AK5) |
| NFR-7 | Datenschutz | An Betreiber gehen nur Name und Kontakt der verantwortlichen Person. | Inhalt der Anfrage prüfen | im Demo-Modus getestet (F-33 AK3, F-49 AK1); Regeln der Datenbank lokal geprüft (F-33, F-49) |
| NFR-8 | Wartbarkeit | Jede Must-Story hat mindestens einen automatisierten Test. | CI-Bericht | Akzeptanztests für alle Release-1-Must-Stories vorhanden (`docs/testing/testfaelle.md`) |
| SM-R25 | Zugänglichkeit | Suchen, Details, Anmelden, Absagen per Tastatur mit sichtbarem Fokus. | Playwright-Tastaturtest | teilweise: Fokus in Dialogen getestet (REV-05 behoben), vollständiger Tastaturtest offen (F-48) |
| SM-R22 | Datenschutz | Suchkoordinaten werden nur für die aktuelle Suche verarbeitet, nicht im Konto gespeichert. | Code-Review, Integrationstest | offen (Umkreissuche F-10 nicht umgesetzt) |

Quelle der Anforderungen: `docs/vision.md` (aus `P3/traceability.csv`, Werte sind Teamfestlegungen). Spalte „Stand“:
`docs/testing/testbericht.md`, `docs/testing/supabase-pruefung.md`.

### 7.3 Randbedingungen

- **C-1 Recht:** DSGVO – personenbezogene Daten nur mit Einwilligung und Löschmöglichkeit; Geburtsdatum nie öffentlich.
- **C-2 Technik:** Next.js mit TypeScript, Vitest, Playwright; Supabase (Auth E-Mail/Passwort, Postgres mit RLS);
  Hosting auf Vercel; zusätzlich lokaler Demo-Modus ohne Server.
- **C-3 Zeit:** Iterationen von zwei Wochen; feste Präsentationstermine (P5 „Qualität & Tests“ am 25.11.2026; P6/P7 laut Kursplan).
- **C-4 Ressourcen:** 4 Teammitglieder, kein Budget (Free-Tarife von Supabase und Vercel).
- **C-5 Prozess:** Tests zuerst, eine Story = ein Branch = ein Pull Request, Review durch eine zweite Person.
- **A-1 Annahme:** Nicht alle geben den Standort frei; die Suche muss ohne Standortfreigabe funktionieren (FB-14).

## 8. Priorisierung und bewusst nicht Gebautes

### 8.1 Regeln

Priorisiert wird nach MoSCoW. Abwägung laut Vision: **Umfang weicht vor Qualität** – lieber wenige Kernabläufe
(finden, Details, beitreten, erstellen) verlässlich und getestet als viele halbfertige Funktionen (FB-40: „dass die
grundlegenden Sachen gut funktionieren“). Bei Zeitnot wird zuerst Could, dann Should verschoben. Nur kostenfreie Dienste.

### 8.2 Übersicht mit Umsetzungsstand

Release 1: alle 14 Stories umgesetzt. Insgesamt sind 52 von 81 Stories umgesetzt, 11 teilweise und 18 offen. Maßstab und Einzelheiten je Story: Kapitel 5.

Tabelle: Stories mit Priorität und Umsetzungsstand

| Epic | Story | Priorität | Release 1 | Status (Stand 26.12.2026) | Grund / Hinweis |
| --- | --- | --- | --- | --- | --- |
| E-1 Konto und Profil | F-01 Registrieren, anmelden, abmelden | Must | ja | umgesetzt | – |
| E-1 | F-02 Ohne Konto stöbern, Anmeldung erst beim Mitmachen | Must | ja | umgesetzt | – |
| E-1 | F-36 Passwort vergessen und zurücksetzen | Should | nein | offen | – |
| E-1 | F-03 Profil mit Anzeigename, Sportarten, Niveau, Altersgruppe | Should | nein | umgesetzt | – |
| E-1 | F-04 Konto und eigene Daten löschen | Could | nein | offen | – |
| E-2 Treffen entdecken | F-05 Liste kommender Treffen | Must | ja | umgesetzt | – |
| E-2 | F-09 Freitextsuche | Could | nein | umgesetzt | – |
| E-2 | F-06 Filter Sportart und Zeitraum mit Leerzustand | Must | ja | umgesetzt | – |
| E-2 | F-07 Filter Niveau und Altersgruppe | Must | ja | umgesetzt | – |
| E-2 | F-08 Karte mit denselben Treffen wie die Liste | Should | ja | umgesetzt | – |
| E-2 | F-10 Ortssuche und Umkreis ohne Standortfreigabe | Should | nein | offen | – |
| E-2 | F-11 Optional eigenen Gerätestandort verwenden | Could | nein | offen | – |
| E-2 | F-58 Altersangabe als Empfehlung | Should | nein | umgesetzt | – |
| E-2 | F-60 Stadt der Treffen in Entdecken anzeigen | Should | nein | umgesetzt | – |
| E-3 Treffen-Details | F-12 Detailansicht mit Treffpunkt, Niveau, eindeutiger Altersangabe und freien Plätzen | Must | ja | umgesetzt | – |
| E-3 | F-13 Kosten, Mitbringen und „Was erwartet dich?“ | Must | ja | umgesetzt | – |
| E-3 | F-14 Organisator im Treffen erkennen | Should | nein | teilweise | Anzahl organisierter Treffen fehlt (AK1) |
| E-3 | F-15 Link zu einem Treffen teilen | Should | nein | teilweise | „Link kopieren“ fehlt (AK1, AK2) |
| E-3 | F-16 Route zum Treffpunkt in Karten-App öffnen | Could | nein | offen | – |
| E-4 Treffen organisieren | F-17 Treffen erstellen | Must | ja | umgesetzt | – |
| E-4 | F-18 Eigenes Treffen absagen | Must | ja | umgesetzt | – |
| E-4 | F-19 Eigenes Treffen bearbeiten | Should | nein | offen | – |
| E-4 | F-20 Teilnehmerliste sehen | Should | nein | teilweise | AK3 ohne eigenen Test |
| E-4 | F-21 Teilnehmende aus eigenem Treffen entfernen | Could | nein | offen | – |
| E-4 | F-51 Eigene Sportart beim Erstellen eines Treffens | Should | nein | umgesetzt | – |
| E-4 | F-52 Treffpunkt über PLZ und Ort suchen, Straße optional | Should | nein | teilweise | nie dokumentiert gegen den echten Dienst Nominatim geprüft |
| E-4 | F-57 Erstellen-Assistent: Endzeit und sichtbare Fehler | Should | nein | umgesetzt | – |
| E-4 | F-59 Überblick vor dem Veröffentlichen | Should | nein | offen | keine Spec |
| E-5 Teilnahme | F-22 Einem Treffen beitreten („Jetzt teilnehmen“) | Must | ja | umgesetzt | – |
| E-5 | F-53 Keine Teilnahme an zeitlich überschneidenden Treffen | Must | nein | umgesetzt | – |
| E-5 | F-23 Teilnahme zurückziehen | Must | ja | umgesetzt | – |
| E-5 | F-24 Meine Treffen | Must | ja | umgesetzt | – |
| E-5 | F-54 „Meine Treffen“ als Karten mit Kachel „Nächstes Treffen“ | Should | nein | umgesetzt | – |
| E-5 | F-56 Vergangene Treffen nochmal organisieren | Should | nein | umgesetzt | – |
| E-5 | F-25 Mindestteilnehmerzahl mit Status „Sucht noch Mitspielende“ / „Findet statt“ | Should | nein | umgesetzt | – |
| E-6 Benachrichtigungen | F-26 In-App-Hinweis bei Änderung oder Absage | Should | nein | offen | – |
| E-6 | F-29 E-Mail bei kurzfristiger Absage | Could | nein | offen | – |
| E-6 | F-27 Hinweis an Organisator bei Zu- und Absage | Could | nein | offen | – |
| E-6 | F-28 Hinweis, wenn Mindestzahl 2 Stunden vor Beginn fehlt | Could | nein | offen | – |
| E-6 | F-30 Nachricht an alle Teilnehmenden | Won't | nein | offen | – |
| E-7 Hallen finden und anfragen | F-37 Hallen mit Standort auf Karte und Liste | Should | nein | teilweise | AK1 und AK3 weichen ab; AK4–AK6 ohne eigenen Test |
| E-7 | F-38 Hallen nach Sportart, Datum und Uhrzeit filtern | Should | nein | offen | – |
| E-7 | F-39 Hallendetails mit Ausstattung, Richtpreis und Mindestpreis | Should | nein | teilweise | Mindestpreis und „Preis auf Anfrage“ fehlen (AK1, AK4) |
| E-7 | F-34 Preis und Stornobedingungen vor dem Absenden | Should | nein | umgesetzt | – |
| E-7 | F-33 Hallenanfrage mit Status „Angefragt“ | Should | nein | umgesetzt | – |
| E-7 | F-40 Meine Anfragen mit Status und Stornieren | Should | nein | umgesetzt | – |
| E-7 | F-41 Hinweis, wenn der Betreiber entschieden hat | Could | nein | offen | – |
| E-7 | F-50 Treffen an bestätigte Hallenbuchung koppeln | Could | nein | umgesetzt | – |
| E-7 | F-64 Bestätigte Hallenbuchung per Stripe bezahlen (Testmodus, Demo-Modus, ein Zahler) | Could | nein | umgesetzt | Handtest zu AK28 ohne abgelegten Beleg |
| E-7 | F-65 Voll bezahlen oder Anzahlung n % wählen | Could | nein | umgesetzt | – |
| E-7 | F-66 Hallenbetrag auf die Teilnehmenden des Treffens aufteilen | Could | nein | umgesetzt | – |
| E-7 | F-67 Eigenen Anteil bezahlen und Stand „x von y bezahlt“ | Could | nein | umgesetzt | – |
| E-7 | F-73 „Verbindlich buchen“: ein Einstieg, Freunde auswählen, Einladungen, „Komplett bezahlt“ | Could | nein | umgesetzt | – |
| E-7 | F-74 Status „Bestätigt“, Knopf „Jetzt bezahlen“, Betrag in der Betreiberansicht | Could | nein | umgesetzt | – |
| E-7 | F-75 Keine doppelte Hallenanfrage mit identischen Angaben (nur Demo-Modus) | Should | nein | umgesetzt | – |
| E-7 | F-76 Zahlbereich neu gestaltet (reine Gestaltung, ohne eigene AKs) | Could | nein | umgesetzt | reine Gestaltung ohne eigene AKs |
| E-7 | F-78 Zahlungsliste „wer hat was wann bezahlt“ | Could | nein | umgesetzt | – |
| E-7 | F-79 Zahlungen robust verbuchen und nie doppelt auslösen | Should | nein | umgesetzt | – |
| E-7 | F-62 Halle in Entdecken auf Karte fokussieren mit Bildvorschau | Should | nein | umgesetzt | – |
| E-8 Bereich für Hallenbetreiber | F-42 Betreiberzugang mit eigener Rolle | Should | nein | teilweise | AK1 und AK2 weichen ab (Name und Adresse des Bereichs) |
| E-8 | F-43 Halle pflegen | Should | nein | teilweise | Mindestdauer fehlt, Meldungen weichen ab |
| E-8 | F-35 Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung | Should | nein | umgesetzt | AK5 lokal geprüft |
| E-8 | F-55 Betreiberbereich mit Übersichtskacheln und Karten | Should | nein | teilweise | AK5 (Leerzustand) ungeprüft |
| E-8 | F-49 Belegungskalender je Halle | Could | nein | umgesetzt | – |
| E-8 | F-71 Betreiberin legt beim Bestätigen den Endpreis fest | Could | nein | umgesetzt | – |
| E-8 | F-70 Betreiberin sieht den Zahlungsstand je Buchung | Could | nein | umgesetzt | – |
| E-8 | F-72 Demo-Konto „Hallenbetreiber“ mit eigener Halle | Could | nein | umgesetzt | – |
| E-8 | F-77 Halle löschen (Demo-Modus) | Could | nein | umgesetzt | – |
| E-8 | F-80 Feste Demo-Buchungen entfernen | Could | nein | umgesetzt | – |
| E-8 | F-81 Selbst gestellte Hallenanfragen bleiben im Browser, „Demo zurücksetzen“ | Should | nein | umgesetzt | – |
| E-8 | F-82 Betreiberkarte: Zahlungsstatus farbig, Preiszeilen gestaltet | Should | nein | umgesetzt | – |
| E-8 | F-83 Bestätigte und bezahlte Hallenbuchungen unter „Meine Treffen“ | Should | nein | umgesetzt | – |
| E-8 | F-61 Hallenbilder hochladen und als Galerie zeigen | Should | nein | teilweise | Upload nie mit dem echten Speicher ausgeführt |
| E-9 Vertrauen, Recht und Bedienbarkeit | F-31 Startseite mit Erklärung und zwei Einstiegen | Should | nein | umgesetzt | – |
| E-9 | F-32 Lokaler Demo-Modus ohne Server | Must | ja | umgesetzt | – |
| E-9 | F-44 Impressum | Must | nein | umgesetzt | Umfang mit der Hochschule zu klären |
| E-9 | F-45 Datenschutzerklärung | Must | nein | teilweise | Text noch nicht von einem Menschen geprüft |
| E-9 | F-46 Fehlerseiten mit Weg zurück | Should | nein | offen | – |
| E-9 | F-47 Einheitliche Lade-, Leer- und Fehlerzustände | Should | nein | offen | – |
| E-9 | F-48 Barrierearme Bedienung der Kernabläufe | Could | nein | offen | – |
| E-9 | F-63 Teilnehmende melden und blockieren, Sperre ab 3 Meldungen | Should | nein | umgesetzt | – |

### 8.3 Nicht-Ziele (bewusst nicht gebaut)

| Was | Begründung | Quelle |
| --- | --- | --- |
| Bezahlung, Kostenaufteilung, direkte Hallenbuchung | bestehende Lösung per PayPal genügt, kein Bedarf genannt; auch der Hallenpilot E-8 ist eine Anfrage, keine Direktbuchung, und zeigt nur einen Richtpreis. Die Bezahl-Demo mit Stripe-Testmodus (F-64 ff., ADR-0015) ändert das nicht | FB-08, Präsentation 1/2 |
| Verbindliche Hallenreservierung ohne Bestätigung, Kalenderintegration, Belegungspflege durch Betreiber | Betreiberin: „Anfrage ist keine Zusage“, kein zweiter Kalender; gebaut wird nur die Anfrage mit Betreiberentscheidung (E-7, E-8); verbindlich ist eine Buchung erst, wenn der Betreiber sie in der App bestätigt | FB-24, FB-25, FB-28 |
| Bestätigen per E-Mail-Link ohne Konto, E-Mail an Betreiber | kein E-Mail-Dienst, sichere Einmal-Links wären neue Sicherheitsfläche | DR-5.3.1 (Won't), DR-5.1.3 (offen), ADR-0011 |
| Chat, Gruppennachrichten, Social Feed | WhatsApp bleibt; Grundfunktionen wichtiger; Gegenwunsch FB-56 bewusst zurückgestellt | FB-40, FB-17, FB-21 |
| Bewertungen von Personen | 0 von 4 Nennungen in der Umfrage | FB-03 |
| Private Treffen, Warteliste in Version 1 | laut Organisator für den Prototyp nicht nötig | FB-22, FB-18 |
| Native App | mobile Web-App genügt | `docs/vision.md` |

## 9. Nachvollziehbarkeit Feedback → Story

Jede Feedback-Aussage hat eine entschiedene Konsequenz und die betroffenen Stories (`docs/feedback.md`, Register).
Die Zuordnung Kriterium → Test steht in `docs/traceability.md` (erzeugt mit `make trace`) und im Testfallkatalog `docs/testing/testfaelle.md`.

Hinweis zu E-8: Die Konsequenzen zu FB-07, FB-17, FB-28 und FB-39 sahen den Buchungspilot nur als Could vor. Das Team hat am 07.12.2026
bewusst anders entschieden (ADR-0011); das Register vermerkt das bei den vier Einträgen.

| ID | Konsequenz (entschieden) | Stories | Umsetzung (Stand 26.12.2026) |
| --- | --- | --- | --- |
| FB-01 | Kernumfang Finden, Erstellen, Beitreten bleibt Must; stützt H-1 | F-05, F-17, F-22 | umgesetzt (F-05, F-17, F-22) |
| FB-02 | keine Änderung, stützt H-1 | – | – |
| FB-03 | Details und Filter für Alter/Niveau/Plätze/Ort; Bewertungen verworfen, weil 0 von 4 Nennungen | F-07, F-12 | umgesetzt (F-07, F-12) |
| FB-04 | Umkreis 2/5/10/20 km, Standard 5 km | F-10 | offen (F-10) |
| FB-05 | Treffen erstellen Must; stützt H-3a | F-17 | umgesetzt (F-17) |
| FB-06 | Mindestteilnehmerzahl mit Status und Hinweis an Organisator | F-25, F-27 | umgesetzt (F-25); offen (F-27) |
| FB-07 | Buchung ist Nebenproblem (1/4): Buchungspilot nur Could; Priorität überholt durch ADR-0011 (Should, Teamentscheidung ohne Nutzerbeleg) | F-33 | umgesetzt (F-33) |
| FB-08 | verworfen: Bezahlung/Kostenaufteilung in der App, weil bestehende Lösung genügt und kein Bedarf genannt wurde. Die Stripe-Demo (F-64 ff., ADR-0015) ist eine Annahme des Teams, keine Folge dieser Aussage | – | – |
| FB-09 | keine Änderung, kein Vorbild für Wettbewerb ableitbar | – | – |
| FB-10 | stützt Fokus auf Beitreten mit Fremden; H-5 | F-22 | umgesetzt (F-22) |
| FB-11 | keine Story; Nutzertest muss anders rekrutiert werden (erster Test: NT1, 08.12.2026) | – | – |
| FB-12 | Niveau Pflichtangabe und sichtbar; Hinweis „Anfänger willkommen“ | F-12, F-13, F-17 | umgesetzt (F-17, F-12, F-13) |
| FB-13 | Treffpunkttext Pflichtfeld und in Details | F-12, F-17 | umgesetzt (F-17 AK2 Pflichtfeld, F-12 AK1 Treffpunkt in Details) |
| FB-14 | Ortssuche ohne Standort; Standort nur optional und nicht gespeichert (SM-R22) | F-10, F-11 | offen (F-10, F-11) |
| FB-15 | Detailansicht mit allen Angaben | F-12, F-13, F-14 | umgesetzt (F-12, F-13); teilweise (F-14); Kostenangabe am 09.12.2026 entfernt (#47) |
| FB-16 | Zurückziehen Must; Hinweis bei Änderung | F-23, F-26 | umgesetzt (F-23); offen (F-26) |
| FB-17 | Social Feed verworfen (Nicht-Ziel); Buchung Could, Priorität überholt durch ADR-0011 | F-33 | umgesetzt (F-33) |
| FB-18 | Kapazität, Ausgebucht-Zustand, Teilnehmerliste; Warteliste verworfen für Version 1, weil laut Aussage nicht nötig | F-17, F-20, F-22 | umgesetzt (F-17, F-22); teilweise (F-20) |
| FB-19 | atomarer Beitritt (NFR-5); Kapazitätsregel beim Bearbeiten | F-22, F-19 | umgesetzt (F-22); offen (F-19) |
| FB-20 | In-App-Hinweis; Benachrichtigung außerhalb der App als Could | F-26, F-29 | offen (F-26, F-29) |
| FB-21 | Link teilen; Leerzustand mit „Treffen erstellen“; kein Chat | F-15, F-06 | umgesetzt (F-06); teilweise (F-15) |
| FB-22 | Felder beim Erstellen; private Treffen verworfen für Version 1 | F-17, F-13 | umgesetzt (F-17, F-13) |
| FB-23 | keine eigene Story; Beitritt mit einem Klick (F-22) und Test mit echter Gruppe offen | F-22 | umgesetzt (F-22) |
| FB-24 | Status „Angefragt – noch keine verbindliche Buchung“ | F-33, F-35 | umgesetzt |
| FB-25 | keine Verfügbarkeitsgarantie; Kalenderintegration verworfen (kein Partner) | F-33, F-35 | umgesetzt |
| FB-26 | Pflichtangaben der Anfrage; NFR-7 | F-33 | umgesetzt (F-33) |
| FB-27 | Konditionen vor Absenden | F-34 | umgesetzt (F-34) |
| FB-28 | H-3b nicht bestätigt; „Buchungspilot bleibt Could/Won't“ überholt durch ADR-0011, H-3b weiter offen | F-33, F-34, F-35 | umgesetzt |
| FB-29 | stützt H-1 und Wertversprechen | F-05, F-22 | umgesetzt (F-05, F-22) |
| FB-30 | Niveau inkl. „Alle Niveaus“; Hinweis „Neue willkommen“ | F-12, F-13 | umgesetzt (F-12, F-13) |
| FB-31 | Detailansicht inkl. Kosten und Mitbringen | F-12, F-13 | umgesetzt (F-12, F-13); Kostenangabe am 09.12.2026 entfernt (#47) |
| FB-32 | Filter Sportart und Zeitraum Must, Ort Should | F-06, F-10 | umgesetzt (F-06); offen (F-10) |
| FB-33 | Liste Must, Karte Should | F-05, F-08 | umgesetzt (F-05, F-08) |
| FB-34 | Beitreten mit Bestätigung, Zurückziehen | F-22, F-23 | umgesetzt (F-23, F-22) |
| FB-35 | Stöbern ohne Konto; Profil optional und nachrangig | F-02, F-03 | umgesetzt (F-02, F-03) |
| FB-36 | In-App-Hinweis Should; E-Mail/Push Could | F-26, F-29 | offen (F-26, F-29) |
| FB-37 | Erstellen, Teilnehmerliste, Meine Treffen; stützt H-3a | F-17, F-20, F-24 | umgesetzt (F-17, F-24); teilweise (F-20) |
| FB-38 | Teilnehmerliste nur mit Anzeigenamen; Organisator sichtbar | F-14, F-20, F-03 | umgesetzt (F-03); teilweise (F-14, F-20) |
| FB-39 | Buchungspilot Could, Priorität überholt durch ADR-0011; Konditionen vor Absenden | F-33, F-34 | umgesetzt (F-33, F-34) |
| FB-40 | Chat/Nachrichten Won't; Vorrang Kernabläufe | F-30 | offen (F-30) |
| FB-41 | H-5 (offen); Mindestzahl-Status zeigt Ausfallrisiko | F-25 | umgesetzt (F-25) |
| FB-42 | Szenario für Nutzertest NFR-1/H-2 und E2E-Test | F-22, F-23 | umgesetzt (F-23, F-22) |
| FB-43 | bestätigt Filter | F-06 | umgesetzt (F-06) |
| FB-44 | Teilnahme-Button auf Karte und in Details; Gegenhinweis zu H-2 | F-22 | umgesetzt (F-22 AK5 Button auf der Karte, F-12/F-22 in Details) |
| FB-45 | Altersangabe eindeutig beschriften | F-12 | umgesetzt (F-12 AK2/AK3; seit F-58: „Empfohlen: 20–25 Jahre“ / „Alter: offen für alle“) |
| FB-46 | Platzanzeige in Liste und Details | F-05, F-12 | umgesetzt (F-05 AK2 Liste, F-12 AK1/AK4 Details) |
| FB-47 | Sortierung „Ausgebuchte zuletzt“ | F-05 | umgesetzt (F-05) |
| FB-48 | Karte bleibt (Should, Release 1) | F-08 | umgesetzt (F-08) |
| FB-49 | Kosten, Mitbringen, Teilnahmevoraussetzung in Details | F-13 | umgesetzt (F-13); Kostenangabe am 09.12.2026 entfernt (#47) |
| FB-50 | Niveau bei jedem Treffen Pflicht und sichtbar | F-12, F-17 | umgesetzt (F-17, F-12) |
| FB-51 | Organisator in Details | F-14 | teilweise (F-14) |
| FB-52 | Beschreibung und Treffpunkttext | F-12, F-13 | umgesetzt (F-12, F-13) |
| FB-53 | stützt H-3a | F-17 | umgesetzt (F-17) |
| FB-54 | Button sichtbar gestalten (AK in F-17) | F-17 | umgesetzt (F-17) |
| FB-55 | Kapazität; Entfernen (Could); Hinweis bei Absage (Could) | F-17, F-21, F-27, F-63 | umgesetzt (F-17; F-63: Blockieren entfernt aus kommenden Treffen); offen (F-21, F-27) |
| FB-56 | Teilnehmerliste Should; Nachricht an alle verworfen für Version 1 (Won't), weil andere Befragte WhatsApp behalten wollen und Chat Moderation/Datenschutz erfordert | F-20, F-30 | teilweise (F-20); offen (F-30) |
| FB-57 | Meine Treffen, Bearbeiten | F-24, F-19 | umgesetzt (F-24); offen (F-19) |
| FB-58 | Startseite; Gegenhinweis zu H-2 | F-31 | umgesetzt (F-31) |
| FB-59 | Story geändert: Endzeit folgt dem Beginn | F-57 | umgesetzt (F-57) |
| FB-60 | Neue Story: Zusammenfassung mit Ändern | F-59 | offen (F-59) |
| FB-61 | Story geändert: Treffpunkt bleibt Pflicht, klarerer Hinweistext, Treffpunkt in der Zusammenfassung | F-57 | umgesetzt (F-57: Pflicht und klarerer Hinweis); offen (Treffpunkt in der Zusammenfassung, F-59) |
| FB-62 | Story geändert: fehlende Angaben sichtbar (Sprung zum Feld) statt Felder streichen; genaue Ortsangabe bleibt Pflicht | F-57 | umgesetzt (F-57) |
| FB-63 | Story geändert: Altersangabe als Empfehlung | F-58 | umgesetzt (F-58) |
| FB-64 | keine Änderung, bestätigt F-12, F-13 | F-12, F-13 | – |
| FB-65 | keine Änderung, bestätigt F-25 | F-25 | – |
| FB-66 | keine Änderung, bestätigt F-31 (AK9) | F-31 | – |
| FB-67 | keine Änderung, stützt H-1 | – | – |

## 10. Änderungen an den Anforderungen über die Laufzeit

| Zeitpunkt | Änderung | Auslöser | Quelle |
| --- | --- | --- | --- |
| P1, 30.09.2026 | Erste Version: Profil, Karte mit Sportart- und Zeitfilter, Events erstellen, zu- und absagen; Buchungsanfrage mit Testpartner; später direkte Buchung, Bezahlung, Social Feed | Produktidee | Präsentation 1, Folie 3 |
| P2, 14.10.2026 | Kern Finden/Erstellen/Beitreten bleibt Must; Profil und Filter für Alter und Niveau; Mindestteilnehmerzahl; Bewertungen nicht in Version 1 | Umfrage (FB-01 – FB-11) | Präsentation 2, Folie 7 (laut `docs/feedback.md`) |
| P2/P3 | Niveau als Pflichtangabe und Treffpunkttext, manuelle Ortswahl, Kapazität und atomarer letzter Platz, Absage und In-App-Hinweise, Eventlink als Should, Buchung nur als optionaler Pilot mit Zustand „angefragt“ | Interviews (FB-12 – FB-28) | `Interviews/04_Interviewauswertung_und_Einfluss.md`, D01–D09 (laut `docs/feedback.md`) |
| P3, 27.10.2026 | 81 Altanforderungen (43 DR, 8 NFR, 30 SM-R) mit 13 Konflikten F01–F13; Kapazität 2–50 statt 2–100 (F01); begonnene Treffen verschwinden ab Beginn (F03) | Architekturarbeit P3 | `docs/requirements/traceability.md` |
| bis 27.10.2026 (P4) | Button „Jetzt teilnehmen“, eindeutige Altersangabe, „x von y Plätzen frei“, Ausgebuchte zuletzt, Startseite | Feedbackrunde MVP (FB-43 – FB-58) | `project/docs/architecture/FEEDBACK-01.md`, `LANDINGPAGE.md` (laut `docs/feedback.md`) |
| 23.11.2026 | Neues Backlog mit 35 Stories: F-13 neu (Kosten, Mitbringen, „Was erwartet dich?“), F-31 Startseite, F-30 Nachricht an alle als Won't, Buchungspilot höchstens Could; Profil Should statt Must (FB-35) | Feedbackrunde MVP, Interviews | `docs/backlog.md`, `docs/requirements/traceability.md` |
| 23.11.2026 | Karte als Startbildschirm (Vektorkarte statt Rasterkarte) | Kritik am Prototyp, `docs/design.md` | ADR-0004, ADR-0005 |
| 06.12.2026 | Neue Gliederung: 9 Epics mit Teilzielen, Use Cases je Epic (26) und Use-Case-Diagramme. Hallen in E-7 (finden, anfragen, verfolgen) und E-8 (Betreiberbereich) aufgeteilt, Einstieg und Recht in E-9. Neu F-36 bis F-48 (Passwort zurücksetzen, Hallen auf Karte, Hallenfilter, Hallendetails, Meine Anfragen, Hinweis zur Entscheidung, Betreiberzugang, Halle pflegen, Impressum, Datenschutzerklärung, Fehlerseiten, Lade-/Leer-/Fehlerzustände, Barrierefreiheit); F-35 mit AKs; F-33/F-34 Could → Should, F-35 Won't → Should. Bestätigung im Teamcall offen | Teamentscheidung zum Geschäftsmodell (Hallenanfrage mit Betreiberbestätigung); Lücken beim Abgleich mit der App (keine Fehlerseiten, kein Impressum) | `docs/backlog.md`, `docs/requirements/use-cases.md` |
| 07.12.2026 | Hallenpilot E-8 hochgestuft: F-33/F-34 Could → Should, F-35 Won't → Should (Bestätigung in der App mit Konto statt E-Mail-Link), neu „Halle anbieten“ (Should), „Belegungskalender“ und „Treffen an Hallenbuchung koppeln“ (Could), damals als F-36 bis F-38 geführt (heute F-42/F-43, F-49, F-50); AKs von F-33, F-34 und F-35 neu formuliert; umgesetzt bis Status „teilweise“ (Merge `7685d8a`) | Teamentscheidung („ganzer Pilot + Extras“), **keine neue Nutzerevidenz**; Annahme (SIM-05 ist KI-Simulation, INT-03) | ADR-0011, ADR-0012, `docs/backlog.md` Abschnitt E-8 |
| 07.12.2026 | ID-Abgleich nach dem Merge von PR #1 (ADR-0013): Gliederung vom 06.12.2026 verbindlich; Pilot-IDs umgezogen (F-36 → F-42/F-43, F-37 → F-49, F-38 → F-50), Hallen in Entdecken → F-37/F-39, „Meine Anfragen“ → F-40; Abweichungen der Umsetzung je Story vermerkt; F-42 AK4 umgesetzt (keine Selbstvergabe der Betreiberrolle) | doppelt vergebene IDs nach dem Merge | ADR-0013, `docs/backlog.md` |
| 07.–09.12.2026 | Neu F-51 bis F-63: eigene Sportart, Ortssuche, Überschneidungsschutz, Karten und Kacheln, Wiederholen von Treffen, Hallenbilder, Melden und Blockieren; Kostenangabe bei Treffen entfernt (F-13) | Nutzertest NT1 (F-57 bis F-59), sonst Annahmen des Teams | `docs/backlog.md`, Issues #41 und #47 |
| 09.–14.12.2026 | Bezahl-Demo F-64 bis F-83 (ohne F-68, F-69) außerhalb des Produktumfangs | Annahme des Teams, kein Feedback | ADR-0015, Pull Request #66 |
| 26.12.2026 | Kein Ablehnungsgrund bei Hallenanfragen (F-35 AK2 und AK3, F-40 AK1, F-41 AK2); bestätigte Buchungen dürfen storniert werden (F-40 AK3); Mindestlänge des Passworts bleibt 8 Zeichen (F-01); Impressum mit Vornamen, ohne Anschrift und E-Mail, Kontakt über GitHub (F-44) | Teamentscheidung (Renat Schentler) | `docs/backlog.md` |

## Anhang A: Altanforderungen → Stories

Vollständig aus `docs/requirements/traceability.md` (Quelle der Altanforderungen: `P3/traceability.csv`, Stand 27.10.2026).

### Detaillierte funktionale Anforderungen (DR)

| ID | Anforderung (Kurzname) | Story | Entscheidung |
| --- | --- | --- | --- |
| DR-1.1.1 | Konto mit E-Mail/Passwort | F-01 | übernommen |
| DR-1.1.2 | Passwort mindestens 8 Zeichen | F-01 | übernommen; Konflikt F04 (8 oder 12 Zeichen) am 26.12.2026 entschieden: 8 |
| DR-1.1.3 | Bereits registrierte E-Mail ablehnen | F-01 | übernommen; Wortlaut prüfen (P3 empfiehlt allgemeine Fehlermeldung, F04) |
| DR-1.1.4 | Anmeldung vor schreibender Aktion | F-02 | übernommen, mit Rücksprung zum Treffen |
| DR-1.2.1 | Eine oder mehrere Profilsportarten | F-03 | übernommen (Should statt Must, FB-35: kein Pflichtprofil vorab) |
| DR-1.2.2 | Niveau je Profilsportart | F-03 | übernommen |
| DR-1.2.3 | Nur Altersgruppe öffentlich | F-03 | übernommen |
| DR-2.1.1 | Karte am freigegebenen Standort zentrieren | F-11 | übernommen als Could (FB-14: Standort nur optional) |
| DR-2.1.2 | Ortsname statt GPS möglich | F-10 | übernommen (Ort/Stadtteil statt Standort) |
| DR-2.1.3 | Zukünftige Treffen im Umkreis als Sportsymbole | F-05, F-08 | übernommen; Liste Must, Karte Should (FB-33 vs. FB-48) |
| DR-2.1.4 | Treffen ab Endzeit von Karte entfernen | F-05 | geändert: begonnene Treffen verschwinden schon ab Beginn (P3-Regel F03) |
| DR-2.2.1 | Mehrere Sportarten mit ODER filtern | F-06 | übernommen |
| DR-2.2.2 | Heute/Morgen/Woche/freies Datum | F-06 | übernommen |
| DR-2.2.3 | Keine Treffer und Erstelllink | F-06 | übernommen (AK4) |
| DR-2.3.1 | Niveaufilter einschließlich Alle Niveaus | F-07 | übernommen |
| DR-2.3.2 | Altersgruppenfilter einschließlich ohne Angabe | F-07 | übernommen |
| DR-2.4.1 | Radius 2/5/10/20 km, Standard 5 | F-10 | übernommen (Should), gestützt durch FB-04 |
| DR-2.5.1 | Vollständige Treffendetails | F-12 | übernommen und erweitert (Altersangabe eindeutig FB-45, Plätze frei FB-46) |
| DR-2.5.2 | Navigation in externer Karten-App | F-16 | übernommen als Could |
| DR-3.1.1 | Treffen anlegen, Kapazität 2–50 | F-17 | übernommen, Kapazität 2–50 (F01) |
| DR-3.1.2 | Optionale Altersgruppe/Niveau/Beschreibung ≤300 | F-17, F-13 | übernommen; Beschreibung als „Was erwartet dich?“ |
| DR-3.1.3 | Fehlende Pflichtfelder verhindern Veröffentlichung | F-17 | übernommen |
| DR-3.1.4 | Vergangener Beginn abgewiesen | F-17 | übernommen |
| DR-3.1.5 | Ersteller automatisch erste Teilnahme | F-17 | übernommen |
| DR-3.2.1 | Sucht Mitspieler unter Mindestzahl | F-25 | übernommen (Should) |
| DR-3.2.2 | Findet statt ab Mindestzahl und Hinweis | F-25, F-26 | Status in F-25; Benachrichtigung über In-App-Hinweise |
| DR-3.2.3 | Hinweis 2 Stunden vor Beginn bei Unterbelegung | F-28 | übernommen als Could |
| DR-3.3.1 | Zeit-/Ortänderung informiert alle Teilnehmenden | F-19, F-26 | Bearbeiten Should, Hinweis Should |
| DR-3.3.2 | Absage entfernt Treffen und informiert Teilnehmer | F-18, F-26 | Absage Must, Hinweis Should |
| DR-4.1.1 | Beitreten bei freier Kapazität | F-22 | übernommen |
| DR-4.1.2 | Zahl erhöhen und Meine Treffen anzeigen | F-22, F-24 | übernommen |
| DR-4.1.3 | Ausgebucht verhindert Beitritt | F-22 | übernommen |
| DR-4.1.4 | Keine Mehrfachteilnahme | F-22 | übernommen |
| DR-4.2.1 | Absage gibt Platz frei und informiert Ersteller | F-23, F-27 | Zurückziehen Must; Organisator-Hinweis Could |
| DR-4.3.1 | Organisator binnen 60s über Beitritt informieren | F-27 | übernommen als Could; 60-Sekunden-Ziel offen |
| DR-5.1.1 | Nur vollständige Hallenanfrage absenden | F-33 | Should (Hallenanfrage, seit 06.12.2026) |
| DR-5.1.2 | Anfrage-Ende nach Beginn | F-33 | Should; im Pilot umgesetzt |
| DR-5.1.3 | Betreiber erhält Anfrage-E-Mail | – | bewusst offen: Betreiber sieht Anfragen im Betreiberbereich (F-35, F-42); E-Mail erst mit realem Partner und E-Mail-Dienst |
| DR-5.2.1 | Angefragt ist keine verbindliche Buchung | F-33 | Should; im Pilot umgesetzt |
| DR-5.2.2 | Nur Betreiber bestätigt | F-35, F-42 | Should: Betreiberrolle mit RLS; im Pilot mit Testbetreiber, weil kein realer Betreiber zugesagt hat (FB-28) |
| DR-5.3.1 | Bestätigen/Ablehnen per E-Mail-Link ohne Konto | F-42 | ersetzt durch Betreiberzugang mit eigenem Konto (F-42): sichere Aktionslinks ohne Konto und E-Mail-Dienst fehlen |
| DR-5.4.1 | Richtpreis mit Angebotsvorbehalt | F-34, F-39 | Should; im Pilot umgesetzt |
| DR-5.4.2 | Hallen-/Stornoregeln vor Absenden bestätigen | F-34 | Should; im Pilot umgesetzt |

### Qualitätsanforderungen (NFR)

| ID | Anforderung (Kurzname) | Story | Entscheidung |
| --- | --- | --- | --- |
| NFR-1 | Neue Nutzer müssen ohne Hilfe in höchstens 2 Minuten ein passendes Treffen finden und beitreten können. | F-05, F-12, F-22, F-31 | Qualitätsziel; Prüfung im Nutzertest (bisher 1 Person, Ziel 5) |
| NFR-2 | Das Erstellen eines Treffens muss in höchstens 6 Eingabeschritten möglich sein. | F-17 | Qualitätsziel; Messdefinition „Eingabeschritt“ offen |
| NFR-3 | Alle Kernabläufe müssen ab 360 px Bildschirmbreite ohne horizontales Scrollen bedienbar sein. | alle Stories mit Oberfläche (AK in F-08, F-17) | Definition of Done: Playwright 360 px |
| NFR-4 | Die Karte mit bis zu 100 Treffen muss über 4G in höchstens 3 Sekunden geladen sein. | F-08 | Qualitätsziel, Messung offen |
| NFR-5 | Ein Platz in einem Treffen darf auch bei gleichzeitigem Beitritt nie doppelt vergeben werden. | F-22 (AK4) | übernommen, Integrationstest gegen Supabase |
| NFR-6 | Eine Hallenzeit darf nie zweimal den Status Bestätigt haben. | F-35 (AK4, AK5) | Should seit 06.12.2026; im Pilot Prüfung in der Kernlogik, Zeilensperre und Exclusion-Constraint (ADR-0012) |
| NFR-7 | An Betreiber dürfen nur Name und Kontakt der verantwortlichen Person gehen, keine Daten weiterer Teilnehmender. | F-33 (AK3), F-42 (AK5), F-49 | Should seit 06.12.2026 |
| NFR-8 | Jede Must-Story muss durch mindestens einen automatisierten Test (Vitest oder Playwright) abgedeckt sein. | alle Must-Stories | Definition of Done |

### Ergänzende Systemanforderungen (SM-R)

| ID | Anforderung (Kurzname) | Story | Entscheidung |
| --- | --- | --- | --- |
| SM-R01 | Konto und Anmeldung | F-01, F-02 | übernommen |
| SM-R02 | Öffentliches Kurzprofil | F-03 | übernommen; Feldumfang öffentlich (F07) offen |
| SM-R03 | Events auf Karte und Liste | F-05, F-08 | übernommen |
| SM-R04 | Sportart und Zeitraum filtern | F-06, F-10 | übernommen |
| SM-R05 | Eventdetails und Spielniveau | F-12, F-14 | übernommen; Niveau zusätzlich „Erfahren“ wie DR/F-00 |
| SM-R06 | Suche ohne Standortfreigabe | F-10 | übernommen |
| SM-R07 | Event veröffentlichen | F-17 | übernommen mit Kapazität 2–50 statt 2–100 (F01) |
| SM-R08 | Event bearbeiten | F-19 | übernommen |
| SM-R09 | Event absagen | F-18 | übernommen |
| SM-R10 | Event beitreten | F-22 | übernommen |
| SM-R11 | Kapazität bei Parallelzugriff | F-22 | übernommen (NFR-5) |
| SM-R12 | Teilnahme absagen | F-23 | übernommen |
| SM-R13 | Teilnehmerliste | F-20 | übernommen (Should) |
| SM-R14 | Änderungshinweise | F-26 | übernommen (Should) |
| SM-R15 | Sportstätten und Konditionen | F-34, F-37, F-39, F-43 | Should |
| SM-R16 | Buchungsanfrage senden | F-33 | Should |
| SM-R17 | Betreiberentscheidung | F-35 | Should |
| SM-R18 | Buchungskonflikte | F-35 | Should (keine Doppelbestätigung) |
| SM-R19 | Anfrage zurückziehen | F-40 | Should; in der App „Stornieren“ (F-40 AK2) |
| SM-R20 | Event mit Buchung verknüpfen | F-50 | Could seit 07.12.2026 (ADR-0011): nur mit bestätigter Buchung |
| SM-R21 | Serverseitige Berechtigungen | F-18, F-19, F-02 | als AK (RLS) in den betroffenen Stories, keine eigene Story |
| SM-R22 | Standortdatensparsamkeit | F-10, F-11 | übernommen (AK4 bzw. AK3) |
| SM-R23 | Eingaben und sichere Ausgabe | F-17, F-13 | als AK (serverseitige Prüfung, Ausgabe als Text) |
| SM-R24 | Antwortzeit der Suche | – | bewusst offen: Such-API-Lastmessung (p95) nicht im Semesterumfang; NFR-4 bleibt Messziel |
| SM-R25 | Tastaturbedienung und Mobilansicht | alle Stories mit Oberfläche | Definition of Done: Tastatur und 360 px (Vision, Qualitätsziele) |
| SM-R26 | Fehler und Wiederholung | – | bewusst offen als Querschnitt: Fehlermeldung/Wiederholung je Story im Zustand „Fehler“ der Spec; keine eigene Story |
| SM-R27 | Eventlink teilen | F-15, F-02 | Link teilen Should; Rücksprung nach Anmeldung in F-02 |
| SM-R28 | Keine Treffer | F-06 | übernommen (AK4) |
| SM-R29 | Bestätigte Buchung stornieren | F-40 | Should: seit 26.12.2026 erlaubt (Teamentscheidung, F-40 AK3) |
| SM-R30 | Reproduzierbarer Start | F-32 | Startanleitung und Demodaten; Anleitung im Dokument „Installation“ |

### Stories ohne Altanforderung

| Story | Herkunft |
| --- | --- |
| F-04 Konto löschen | C-1 DSGVO (Randbedingung, keine DR) |
| F-09 Freitextsuche | Annahme des Teams, nicht validiert |
| F-13 Kosten, Mitbringen, „Was erwartet dich?“ | neu aus Feedback FB-49, FB-31, FB-15, FB-52 (teilweise DR-3.1.2) |
| F-21 Teilnehmende entfernen | neu aus FB-55 |
| F-29 E-Mail bei kurzfristiger Absage | neu aus FB-36, FB-20 |
| F-30 Nachricht an alle (Won't) | neu aus FB-56 |
| F-31 Startseite | neu aus FB-58 |
| F-32 Demo-Modus | Randbedingung C-2, Ziel Z5 |
| F-36 Passwort zurücksetzen | Annahme (Teamentscheidung 06.12.2026) |
| F-37, F-38, F-39 Hallen finden und Details | Z4; SM-R15, DR-5.4.1; FB-25, FB-27 |
| F-40 Meine Anfragen, F-41 Hinweis zur Entscheidung | Z4; SM-R19, DR-5.2.1 |
| F-42 Betreiberzugang, F-43 Halle pflegen | Z4; DR-5.2.2, DR-5.3.1 (ersetzt); FB-28 |
| F-44 Impressum, F-45 Datenschutzerklärung | C-1 DSGVO, Z3 |
| F-46, F-47, F-48 Fehlerseiten, Zustände, Barrierefreiheit | SM-R25, SM-R26, NFR-1, Z3 |
| F-49 Belegungskalender, F-50 Treffen an Hallenbuchung | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03); FB-25, NFR-7, SM-R20 |
| F-57, F-58, F-59 Änderungen nach dem Nutzertest | FB-59 bis FB-63 (NT1) |
| F-63 Melden und blockieren | Annahme, Bezug FB-55 |
| F-51 bis F-56, F-60 bis F-62 | Annahmen des Teams (07. bis 09.12.2026) |
| F-64 bis F-67, F-70 bis F-83 Bezahl-Demo | Annahmen des Teams (ADR-0015), kein Feedback |

### Zusammenfassung

- 81 Altanforderungen, alle zugeordnet. Bewusst offen ohne Story: DR-5.1.3, SM-R24, SM-R26 (Querschnitt).
- Seit 06.12.2026 Should statt Won't (Betreiberseite, F-35, F-42): DR-5.2.2, NFR-6, SM-R17, SM-R18; SM-R19 → F-40.
  DR-5.3.1 ersetzt durch F-42. SM-R20 seit 07.12.2026 Could als F-50 (ADR-0011). SM-R29 (bestätigte Buchung
  stornieren) ist seit 26.12.2026 erlaubt (Teamentscheidung, F-40 AK3).
- Querschnitt über Definition of Done statt eigener Story: NFR-3, NFR-8, SM-R25; RLS (SM-R21) und Eingabeprüfung (SM-R23) als AK in den Stories.
