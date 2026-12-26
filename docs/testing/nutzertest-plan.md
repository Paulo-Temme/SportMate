# Nutzertest P6 – Plan

Stand: 07.12.2026, Entwurf der Agentenrolle reporter; Aufgabe A6 und Testhalle nach dem Merge des Hallenpilots
(`7685d8a`, F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50) an die Umsetzung angepasst. Freigabe durch das Team: offen.
Präsentation 6: 09.12.2026. Dieses Dokument enthält **keine Ergebnisse**. Ergebnisse stehen nur in den Protokollen
(`docs/feedback/roh/`) und danach im Register (`docs/feedback.md`) sowie in `abgabe/testing.md` (Abschnitt 8.2) und
`abgabe/feedback.md` (Abschnitt 7.1).

Zugehörige Dateien:
- Protokollvorlage je Person: `docs/feedback/vorlage-nutzertest-protokoll.md`
- Hinweise für knappe Antworten: `docs/testing/leitfaden-knappe-antworten.md`

Stand 26.12.2026: Dieser Plan ist nicht durchgeführt. Runde 1 (NT1, 08.12.2026) lief nach dem kürzeren Leitfaden
`docs/testing/nutzertests/2026-12-08-runde-1/leitfaden.md`; Ergebnisse stehen dort in `auswertung.md`.

## 1. Ziele

1. Prüfen, ob neue Personen ohne Hilfe ein passendes Treffen finden und beitreten (NFR-1, Hypothese H-2).
2. Prüfen, ob die Angaben im Treffen (Niveau, Alter, Kosten, Mitbringen, Treffpunkt, freie Plätze) vor dem Beitritt
   verstanden werden (H-4).
3. Bedienprobleme finden, die automatische Tests nicht finden (Teststrategie: „Akzeptanztests prüfen die Spezifikation,
   nicht die Brauchbarkeit“).
4. Ersten Eindruck vom Hallen-Buchungspilot (E-8) einholen: Wird verstanden, dass eine Anfrage keine Buchung ist?

## 2. Hypothesen und Kriterien

| ID | Hypothese / Anforderung | Messung im Test | Erfüllt, wenn |
| --- | --- | --- | --- |
| H-2 / NFR-1 | Neue Personen finden ohne Hilfe in höchstens 2 Minuten ein passendes Treffen und treten bei. | Aufgaben A2 + A4 (Beitritt): Erfolg ohne Hilfe, Zeit | mindestens 4 von 5 Personen ohne Hilfe in ≤ 120 s |
| NFR-2 | Ein Treffen ist in höchstens 6 Eingabeschritten erstellt. | Aufgabe A5: Eingabeschritte zählen | Messdefinition „Eingabeschritt“ offen (Teamentscheidung); bis dahin nur zählen und beschreiben |
| H-4 | Klare Angaben senken die Hemmschwelle. | Aufgabe A3: richtige Antworten auf die Fragen zum Treffen; Nachfrage „Würdest du hingehen?“ | qualitative Auswertung, kein Zahlenziel |
| E-8 (Pilot) | Der Status „Angefragt – noch keine verbindliche Buchung“ wird verstanden. | Aufgabe A6: Nachfrage nach dem Status | Vorschlag: mindestens 4 von 5 erklären richtig (Zielwert vom Team zu bestätigen) |
| SUS | Gesamteindruck der Bedienbarkeit | SUS-Fragebogen (Abschnitt 6) | Zielwert vom Team festzulegen (offen) |

**Messdefinition Zeit NFR-1 (Vorschlag, vom Team zu bestätigen):** Start, wenn die Person die Aufgabenkarte A2
gelesen hat und die Startseite sieht; Ende, wenn die Meldung „Du bist dabei“ erscheint. Die Anmeldung mit einem
vorbereiteten Testkonto zählt zur Zeit; eine Registrierung mit eigener E-Mail-Adresse wird nicht verlangt.

## 3. Zielgruppe und Rekrutierung

- 5 Personen (Ziel aus NFR-1), mindestens 4 aus der Hauptzielgruppe SH1 (Sportinteressierte, zuerst Studierende in
  Flensburg), möglichst 1 Person mit Erfahrung als Organisator (SH2).
- Nicht teilnehmen dürfen: Teammitglieder und Personen, die an der Entwicklung mitgewirkt haben. Personen aus früheren
  Runden (Interviews, Feedbackrunde MVP) sind möglich, werden im Protokoll aber gekennzeichnet, weil sie die App kennen
  könnten.
- Für Aufgabe A6 wäre eine Person aus dem Betrieb einer Sportstätte wertvoll (H-3b, FB-28); falls nicht verfügbar, wird A6 aus
  Sicht einer Gruppenverantwortlichen durchgeführt. Nimmt eine reale Betreiberin teil, zusätzlich optional A6b (Abschnitt 5).
- Rekrutierung: offen. Bei der Umfrage hinterließ niemand Kontakt für einen Prototyptest (FB-11).
- Personen werden nur mit Kürzel (P-01 … P-05), Rolle und Altersgruppe geführt.

## 4. Ablauf je Sitzung (etwa 25–30 Minuten)

| Schritt | Dauer (Richtwert) | Inhalt |
| --- | --- | --- |
| 1 | 3 min | Begrüßung, Ziel erklären („Wir testen die App, nicht dich“), Einverständnis (Abschnitt 7) |
| 2 | 2 min | Vorfragen: Sport, wie Treffen bisher organisiert werden, Gerät |
| 3 | 2 min | Think-Aloud erklären und kurz üben („Sag einfach, was du denkst und suchst“) |
| 4 | 12–15 min | Aufgaben A1–A6, je Aufgabe eine Karte; Moderation greift nicht ein (Hilfe nur nach Regel unten) |
| 5 | 3 min | SUS-Fragebogen ausfüllen lassen |
| 6 | 3–5 min | Abschlussgespräch mit Nachfragen (siehe Leitfaden knappe Antworten) |

Regeln für die Moderation:
- Keine Hinweise auf Knöpfe oder Wege. Wenn die Person fragt: zurückfragen („Was würdest du jetzt erwarten?“).
- Hilfe erst nach 60 Sekunden ohne Fortschritt oder auf ausdrücklichen Wunsch; jede Hilfe im Protokoll notieren. Mit
  Hilfe gilt die Aufgabe als „H“, nicht als Erfolg ohne Hilfe.
- Abbruch nach 3 Minuten je Aufgabe oder auf Wunsch der Person („✗“).
- Rollen: eine Person moderiert, eine zweite protokolliert und stoppt die Zeit.

Umgebung:
- Live-App <https://sportmate-gamma.vercel.app> auf einem Smartphone (Zielgerät laut ADR-0005); Gerät und Browser im
  Protokoll notieren.
- Vorbereitete Testkonten (ohne echte Personendaten), damit niemand eigene E-Mail-Adressen angeben muss. Zugangsdaten
  nicht in das Repository schreiben.
- Vor jeder Sitzung prüfen: Es gibt mindestens ein kommendes Volleyball-Treffen mit freien Plätzen und eines, das
  ausgebucht ist (für die Beobachtung des „voll“-Falls); von Testsitzungen angelegte Treffen danach absagen.
- Hallenpilot (A6): Testhalle „Halle Demo (Testdaten)“, Teststraße 1, 24937 Flensburg (Testdaten); Sportarten Fußball,
  Volleyball, Badminton, Basketball; Kapazität 30; Richtpreis 25 € pro Stunde (für 18–20 Uhr also „Richtpreis 50 € –
  endgültiger Preis laut Angebot des Betreibers“); Zeitfenster täglich 08:00–22:00 Uhr; Stornobedingungen und Hallenregeln
  mit dem Zusatz „(Testdaten)“. Weg in der App: Entdecken → Bereich „Hallen“ → „Halle Demo (Testdaten)“ → Belegungskalender
  (Raster aus Wochentagen und Stunden mit Legende „Frei · Belegt · Geschlossen“) und Anfrageformular; Gäste werden zur Anmeldung geleitet (F-33 AK6), das Ergebnis steht danach unter „Meine Anfragen“.
- **Voraussetzung für A6 in der Live-App:** Migration `0003` auf der Live-Datenbank angewendet, Seed mit Testhallen
  ausgeführt und der Code vom 07.12.2026 bereitgestellt (in dieser Reihenfolge). Am 07.12.2026 ist die Migration **nicht**
  angewendet. Ohne sie gibt es in der Live-App keine Hallen; dann A6 entweder auf einem Laptop im lokalen Demo-Modus
  (`npm run dev` ohne Supabase-Variablen, Banner „Demo-Modus“, Anmeldung als Demo-Person) durchführen und das im Protokoll
  vermerken, oder A6 streichen. Entscheidung vor dem Test: offen.
- Im Supabase-Modus haben die Testhallen kein Betreiberkonto: Anfragen bleiben „Angefragt“. Für A6 genügt das (es geht um
  das Verständnis von „Angefragt“). Von Testsitzungen angelegte Anfragen danach stornieren. Für A6b müsste ein Mensch einer
  Testhalle ein Testkonto als Betreiber zuordnen (Anleitung im Kommentar von `supabase/seed.sql`); im Demo-Modus gibt es dafür
  die Demo-Betreiberin „Nora“.
- Im Demo-Modus gibt es für „morgen“ schon eine bestätigte Buchung (18–20 Uhr) und zwei Anfragen; der Freitag aus A6 ist
  frei, außer „morgen“ ist ein Freitag – dann sieht die Person 18–20 Uhr als „Belegt“ (vor der Sitzung prüfen und ggf. einen
  anderen Wochentag auf die Karte schreiben).

## 5. Aufgaben-Szenarien

Die Aufgaben werden als Karte vorgelesen und hingelegt. Sie nennen das Ziel, nicht den Weg.

| Nr. | Szenario (Text auf der Karte) | Erfolg, wenn | Bezug |
| --- | --- | --- | --- |
| A1 | „Du hast den Link zu SportMate von einer Freundin bekommen. Schau dir die Seite kurz an und erzähl, worum es geht.“ | Person beschreibt Zweck sinngemäß (Sporttreffen finden/erstellen) in eigenen Worten | F-31, FB-58 |
| A2 | „Du möchtest diese Woche Volleyball spielen. Finde ein Treffen, bei dem noch Plätze frei sind.“ | passendes Treffen mit freien Plätzen geöffnet | F-05 – F-08, NFR-1, H-2, FB-42 |
| A3 | „Bevor du zusagst: Was kostet es, was musst du mitbringen, für welches Niveau ist es, und wie viele Plätze sind noch frei?“ | alle vier Angaben richtig genannt | F-12, F-13, H-4 |
| A4 | „Melde dich für dieses Treffen an. Danach ist dir etwas dazwischengekommen: Sag wieder ab.“ | Beitritt mit Meldung „Du bist dabei“ (Zeitmessung endet), danach Teilnahme zurückgezogen | F-01, F-02, F-22, F-23, FB-42 |
| A5 | „Du suchst Leute für Badminton am Samstag um 10 Uhr. Stelle selbst ein Treffen ein.“ | Treffen veröffentlicht; Eingabeschritte gezählt | F-17, NFR-2, FB-54 |
| A6 | „Eure Volleyballgruppe braucht für nächsten Freitag eine Halle. Frage die Testhalle für 18 bis 20 Uhr an. Ist die Halle danach fest gebucht?“ | Anfrage abgeschickt (Häkchen „Hallenregeln und Stornobedingungen gelesen“ gesetzt); Person erklärt, dass die Anfrage noch nicht bestätigt ist („Angefragt – noch keine verbindliche Buchung“) | F-33, F-34, F-49 (Belegung „Frei“/„Belegt“), FB-24 – FB-27; Annahme hinter ADR-0011 |
| A6b (optional, nur mit realer Betreiberin) | „Du betreibst die Testhalle. Sieh dir die neue Anfrage an und entscheide.“ Danach: „Würdest du Anfragen so in einer App bestätigen?“ | Anfrage bestätigt oder abgelehnt; Antwort zur Frage wörtlich notiert | F-35, F-43, H-3b, FB-28 |

Nicht Teil der Aufgaben: Halle anlegen (F-43) und Treffen an eine Buchung koppeln (F-50); beide sind nur mit Betreiberrolle
bzw. bestätigter Buchung erreichbar und für die Fragen dieses Tests (H-2, Verständnis von „Angefragt“) nicht nötig.

Beobachtungsschwerpunkte: Wird „Jetzt teilnehmen“ gefunden (FB-44)? Wird die Altersangabe richtig gelesen (FB-45)?
Was passiert bei einem ausgebuchten Treffen? Wird nach der Anmeldung erneut auf „Jetzt teilnehmen“ gedrückt (die App
führt nach dem Login zur Detailansicht zurück, der Beitritt wird nicht automatisch nachgeholt)?

## 6. Messgrößen

| Messgröße | Wie erhoben | Einheit |
| --- | --- | --- |
| Erfolg je Aufgabe | Beobachtung | ✓ ohne Hilfe / H mit Hilfe / ✗ abgebrochen |
| Zeit | Stoppuhr, Definition siehe Abschnitt 2 | Sekunden |
| Fehler und Umwege | Zählen: falscher Klick, der zurückgenommen wird; Zurück-Navigation; Suche an falscher Stelle | Anzahl, mit Kurzbeschreibung |
| Hilfen | jede Hilfe der Moderation | Anzahl, mit Wortlaut |
| Eingabeschritte A5 | Zählen nach Teamdefinition (offen) | Anzahl |
| Zitate und Beobachtungen | Think-Aloud, wörtlich notiert | Text |
| SUS | Fragebogen | Punktwert 0–100 |

### SUS-Fragebogen (System Usability Scale, 10 Items)

Antwort je Aussage auf einer Skala von 1 („stimme überhaupt nicht zu“) bis 5 („stimme voll zu“). Deutsche Formulierung
durch die Rolle reporter nach der englischen Originalskala; Quelle: Brooke, J. (1996): SUS – A quick and dirty usability
scale. In: Usability Evaluation in Industry. Taylor & Francis (vom Team vor der Abgabe zu prüfen).

| Nr. | Aussage | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ich kann mir vorstellen, SportMate regelmäßig zu nutzen. | | | | | |
| 2 | Ich fand SportMate unnötig kompliziert. | | | | | |
| 3 | Ich fand SportMate einfach zu benutzen. | | | | | |
| 4 | Ich glaube, ich bräuchte Hilfe von einer technisch versierten Person, um SportMate zu nutzen. | | | | | |
| 5 | Die verschiedenen Funktionen von SportMate passen gut zusammen. | | | | | |
| 6 | Ich fand, dass es in SportMate zu viele Widersprüche gibt. | | | | | |
| 7 | Ich kann mir vorstellen, dass die meisten Menschen SportMate schnell lernen. | | | | | |
| 8 | Ich fand SportMate sehr umständlich zu benutzen. | | | | | |
| 9 | Ich habe mich bei der Nutzung von SportMate sicher gefühlt. | | | | | |
| 10 | Ich musste viel lernen, bevor ich mit SportMate zurechtkam. | | | | | |

Auswertung je Person: ungerade Items (1, 3, 5, 7, 9) ergeben „Antwort − 1“, gerade Items (2, 4, 6, 8, 10) ergeben
„5 − Antwort“; Summe × 2,5 = SUS-Wert (0–100). Berichtet werden Einzelwerte und Mittelwert; bei 5 Personen keine
weitergehende Statistik.

## 7. Einverständnis und Datenschutz

Vor Beginn mündlich erklären und schriftlich bestätigen lassen (Vorlage im Protokoll, Abschnitt 1):

- Zweck: Test der Bedienbarkeit von SportMate im Rahmen eines Hochschulprojekts; getestet wird die App, nicht die Person.
- Freiwilligkeit: Abbruch jederzeit ohne Angabe von Gründen.
- Erhobene Daten: Kürzel, Rolle, Altersgruppe, Beobachtungen, Zeiten, Fragebogenantworten, wörtliche Äußerungen.
  Keine Namen, keine Kontaktdaten im Repository.
- Aufzeichnung: Bildschirm- oder Tonaufnahme nur mit gesonderter Zustimmung; Aufnahmen werden nicht in das Repository
  gelegt und nach der Auswertung gelöscht (Löschtermin im Protokoll eintragen).
- Konten: Es werden vorbereitete Testkonten genutzt; die Person gibt keine eigenen Daten in die App ein. Von der Person
  angelegte Treffen oder Anfragen werden nach der Sitzung abgesagt bzw. gelöscht.
- Veröffentlichung: anonymisierte Ergebnisse erscheinen in den Abgabedokumenten und der Präsentation 6.
- Widerruf: bis zur Abgabe möglich; die Daten der Person werden dann entfernt.
- Offen vor dem Test: Entscheidung zu REV-10 (Konto-Kennung `organizer_id` öffentlich lesbar). Laut Review soll sie vor
  einem Test mit echten Personen fallen (`docs/testing/review-protokoll.md`).

## 8. Auswertung

1. Je Person ein Protokoll nach Vorlage, Datei `docs/feedback/roh/<datum>-nutzertest-p-0x.md`.
2. Tabellen in `abgabe/testing.md` (8.2) und `abgabe/feedback.md` (7.1) nur mit Werten aus den Protokollen füllen.
3. `/feedback` mit allen Protokollen: Aussagen als FB-59 ff. ins Register, Konsequenzen vorschlagen, Team entscheidet.
4. Bedienprobleme mit Schweregrad (kritisch: Aufgabe nicht lösbar; hoch: nur mit Hilfe; mittel: Umweg; niedrig:
   Irritation ohne Folgen) als Ticket im Board.
5. Hypothesen H-2, H-4 und NFR-1 neu bewerten; „bestätigt“ nur, wenn das Kriterium aus Abschnitt 2 erreicht ist.
