# Nutzertest Runde 1 – Auswertung

Eine Testperson außerhalb des Teams hat am 08.12.2026 alle fünf Aufgaben ohne Hilfe gelöst. Finden, Details lesen,
Teilnehmen und Absagen gingen in Sekunden. Schwächen zeigt nur das Erstellen eines Treffens: Endzeit, fehlende
Zusammenfassung und der Treffpunkt. Daraus folgen zwei neue Stories (F-57, F-58).

Grundlage: Protokoll `protokolle/nt1.md` (Original `abgabe/anhang/nutzertest-2026-12-08/nt1-original.pdf`), Leitfaden `leitfaden.md`.

## Teilnehmende

| Kennung | Rolle | Sport | Häufigkeit | Gerät |
| --- | --- | --- | --- | --- |
| NT1 | Studi, 22 Jahre | Fußball, Volleyball | 1–2× pro Woche | Laptop |

## Erfolgsquote und Zeiten

Tabelle: Erfolg und Dauer je Aufgabe (n = 1)

| Nr. | Aufgabe | Stories | Gelöst ohne Hilfe | Dauer |
| --- | --- | --- | --- | --- |
| 1 | Fußballtreffen finden | F-05, F-06 | 1 von 1 (100 %) | 10 s |
| 2 | Ort, Zeit, Mitbringen | F-12, F-13 | 1 von 1 (100 %) | 10 s |
| 3 | Anmelden | F-22 | 1 von 1 (100 %) | 5 s |
| 4 | Absagen | F-23 | 1 von 1 (100 %) | 5 s |
| 5 | Treffen erstellen | F-17, F-52 | 1 von 1 (100 %) | 2 min |

Gesamt: 5 von 5 Aufgaben gelöst (100 %), zusammen 150 s. Keine Aufgabe überschritt die Grenze von 3 Minuten.
Aufgabe 5 dauerte mit 2 min viermal so lange wie die übrigen vier Aufgaben zusammen (30 s).

## Fragebogen

Wir haben bewusst einen kurzen eigenen Fragebogen mit 6 Aussagen statt des System Usability Scale (SUS) genutzt.
Er passt auf eine Seite und fragt gezielt nach den getesteten Abläufen. Einen SUS-Wert berechnen wir deshalb nicht.

Tabelle: Fragebogen NT1 (1 = gar nicht, 5 = voll und ganz)

| Aussage | Wert |
| --- | --- |
| Die App war einfach zu bedienen. | 4 |
| Ich habe schnell gefunden, was ich gesucht habe. | 4 |
| Ein Treffen zu erstellen war unkompliziert. | 3 |
| Ich wusste immer, was als Nächstes zu tun ist. | 4 |
| Die App sieht ansprechend aus. | 5 |
| Ich würde die App nutzen, um Leute zum Sport zu finden. | 4 |
| **Mittelwert** | **4,0** (Spannweite 3–5) |

Bei n = 1 ist der Mittelwert pro Aussage gleich dem Einzelwert. Der niedrigste Wert betrifft das Erstellen und passt
zu den Befunden unten.

## Befunde

Tabelle: Befunde nach Schwere (betroffen: 1 von 1)

| Schwere | Aufgabe | Befund | Beleg (`protokolle/nt1.md`) |
| --- | --- | --- | --- |
| hoch | 5 | Endzeit bleibt bei 20 Uhr, wenn der Beginn auf 15 Uhr gestellt wird. Das Treffen bekommt eine falsche Dauer. | Sonst aufgefallen: „Bei Beginn 15 Uhr blieb die voreingestellte Endzeit 20 Uhr erhalten.“ |
| mittel | 5 | Keine Zusammenfassung vor dem Veröffentlichen; Ort, Datum und Uhrzeit lassen sich nicht abschließend prüfen. | Gefehlt: „Ich wünsche mir vor dem Veröffentlichen eine Zusammenfassung.“ |
| mittel | 5 | Treffpunkt und Ortswahl auf der Karte verunsichern; das Erstellen verlangt mehr Angaben als erwartet. | Aufgabe 5: „Genauer Treffpunkt nötig“; Gefehlt: „mehr Angaben, als die Aufgabe vorgibt“, „bei der Ortswahl auf der Karte unsicher“ |
| niedrig | 2 | Die Altersangabe „20–25 Jahre“ wirkt wie eine Bedingung. Unklar ist, ob Ältere teilnehmen dürfen. | Sonst aufgefallen: Frage zur Teilnahme mit 48 (hypothetisch, siehe Klarstellung) |

## Positives

- Die Sportarten-Kachel führt direkt zum passenden Treffen (Aufgabe 1, „Kurzer Weg“).
- Die Detailangaben vor der Zusage (Niveau, freie Plätze, Mitbringen) und die Karte gefallen.
- Freie Plätze und Mindestteilnehmer helfen beim Koordinieren.
- Anmelden und Absagen klappen in je 5 s, die Rückfrage beim Absagen wird verstanden.
- Optik mit 5 von 5 bewertet.

## Konsequenzen

Das Team hat am 08.12.2026 entschieden (Renat Schentler):

| Befund | Entscheidung | Story |
| --- | --- | --- |
| Endzeit bleibt stehen | Die Endzeit folgt dem Beginn, die Dauer bleibt gleich. | F-57 (neu) |
| Keine Zusammenfassung | Vor dem Veröffentlichen erscheint eine Zusammenfassung mit Ändern-Möglichkeit. | F-59 (geplant) |
| Treffpunkt unklar | Der Treffpunkt bleibt Pflicht, weil der genaue Ort wichtig ist. Der Hinweistext wird klarer. | F-57 (neu) |
| Fehlende Angaben | Die Seite springt zum ersten fehlerhaften Feld. Quelle: Probelauf, gestützt durch NT1 („Genauer Treffpunkt nötig“). | F-57 (neu) |
| Altersangabe | Die Altersangabe wird als Empfehlung gekennzeichnet („Empfohlen: 20–25 Jahre“). | F-58 (neu) |
| Positives | Detailangaben vor der Zusage, freie Plätze/Mindestteilnehmer und Karte bleiben. | keine Änderung |

F-57 heißt „Erstellen-Assistent: Endzeit und sichtbare Fehler“, F-58 „Altersangabe als Empfehlung“; die Zusammenfassung folgt als F-59 „Überblick vor dem Veröffentlichen“.
Der vorher durchgeführte Probelauf steht in `../2026-12-08-probelauf-ki/probelauf.md`.

## Grenzen

- Nur eine Person. Die Ergebnisse zeigen Hinweise, keine belastbaren Quoten. Weitere Personen: offen.
- Demo-Modus mit Beispieldaten und angemeldeter Demo-Person. Registrierung und Login sind nicht getestet.
- Nur Laptop. Die Handy-Ansicht ist nicht getestet.
- Lokale Entwicklungsversion (`develop` 3d19fb5), nicht die gehostete Version.
