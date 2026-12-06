# Schreibstil für Abgabe und Präsentationen

Für alle Texte, die der Professor liest: `abgabe/*.md`, Folien und Sprechernotizen. Gilt für reporter, presenter,
architect (Fließtext der Architektur) und diagrammer (Legenden). Ziel: Ein Außenstehender versteht beim ersten Lesen,
was wir gebaut haben, warum, und wo der Beleg steht – so, wie ein sorgfältiges Team es selbst aufschreiben würde.

## Grundsätze

1. **Erst die Aussage, dann der Beleg.** Jeder Absatz beginnt mit dem, was der Leser wissen soll. Danach folgen Begründung und Nachweis.
2. **Kurze, aktive Sätze in der Wir-Form.** „Wir haben die Teilnahme als Datenbankfunktion umgesetzt, weil …“ statt
   „Die Umsetzung der Teilnahme erfolgte mittels …“. Richtwert: höchstens 20 Wörter je Satz, ein Gedanke je Satz.
3. **Fachbegriffe ja, Jargon nein.** Begriffe aus dem Software Engineering (User Story, Akzeptanzkriterium, Komponente,
   Row Level Security) sind richtig und erwünscht. Beim ersten Auftreten kurz erklären, Abkürzungen ausschreiben.
4. **Gleiche Dinge, gleiche Wörter.** Die Begriffe aus Backlog und Oberfläche verwenden („Treffen“, „Teilnehmende“, „Organisator“),
   nicht abwechselnd „Event“, „Gruppe“, „Session“.
5. **Konkret statt allgemein.** Zahlen, Beispiele, Namen von Bausteinen. „344 Testfälle, davon 117 E2E“ statt „umfangreich getestet“.
6. **Ehrlich.** Was nicht erreicht wurde, steht klar da, mit Grund und Folge („Den Paralleltest haben wir nicht automatisiert;
   wir haben ihn von Hand geprüft, siehe Testbericht“). Nichts beschönigen, nichts erfinden.

## Was nicht in Abgabetexte gehört

- Arbeitsvermerke: „Entwurf vom …“, „Freigabe offen“, „vom reporter zusammengestellt“, „Stand Endlauf 23.11. auf Commit …“ im Fließtext.
  Den Stand nennt das Deckblatt. Interne Lücken stehen in `abgabe/LUECKEN.md`.
- Dateipfade, Commit-Hashes und IDs mitten im Satz. Sie gehören in Tabellen, Klammern am Satzende oder Fußnoten.
  Erlaubt: „Die Teilnahme ist atomar (Entscheidung ADR-0006).“ Nicht: „Siehe `supabase/migrations/0001_initial_schema.sql` Z. 120 ff. laut REV-08 in `004a9fa`.“
- Füllwörter und Floskeln: „im Rahmen von“, „grundsätzlich“, „es ist zu erwähnen, dass“, „spannend“, „nahtlos“, „robust“,
  „ganzheitlich“, „innovativ“, „Mehrwert schaffen“.
- Aufzählungen statt Erklärungen. Listen nur für echte Aufzählungen (Schritte, Kriterien); Begründungen als Absatz.
- Doppelungen zwischen Kapiteln. Einmal erklären, danach verweisen („siehe Kapitel 4.2“).

## Form

- Überschriften ohne Nummern schreiben (`## Architekturstil`); Nummern, Inhaltsverzeichnis und Deckblatt erzeugt `make pdf`.
- Jedes Kapitel beginnt mit zwei bis drei Sätzen: worum es geht und was das Ergebnis ist.
- Abbildungen: direkt danach eine Zeile `Abbildung: <Titel>`, danach ein bis zwei Sätze Lesehilfe.
- Tabellen, die im Verzeichnis stehen sollen: direkt davor eine Zeile `Tabelle: <Titel>`.
- Zahlen: Dezimalkomma, Datum `TT.MM.JJJJ`, Einheiten mit Leerzeichen (`90,66 %`, `12 h`).
- Zitate und Quellen: Autor (Jahr) im Text, vollständige Angabe im Literaturverzeichnis am Ende des Dokuments.

## Selbstprüfung vor dem Abschluss

- Versteht jemand ohne Projektkenntnis jeden Absatz?
- Steht vorne die Aussage, hinten der Beleg?
- Gibt es Sätze mit mehr als 25 Wörtern oder mehr als einem Pfad/einer ID? Kürzen.
- Passt jede Zahl zur aktuellen Ausgabe der Prüfbefehle?
