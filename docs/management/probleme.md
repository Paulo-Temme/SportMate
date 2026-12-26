# Probleme und Lösungen

Jedes Problem im Projekt, technisch oder im Team, mit seiner Lösung. Neueste oben.
Der Orchestrator trägt Agenten-Stopps und blockierende Review-Befunde ein, das Team alles andere.
Regeln für Agenten, die daraus folgen, stehen zusätzlich in `docs/learnings.md`.

| Datum | Problem | Auswirkung | Lösung | Status | Beleg |
| --- | --- | --- | --- | --- | --- |
| 26.12.2026 | Die gehostete Version zeigt nicht den Stand von `main` | Impressum und Datenschutz liefern dort 404 | Ursache in Klärung; voller Stand über den lokalen Start | offen | `abgabe/installation.md` |
| 26.12.2026 | Betreiberin kann im Supabase-Modus kein Bild ihrer Halle hochladen | Hochladen nur im Demo-Modus möglich | Regeln prüfen den Dateipfad; in der Datenbank korrigiert | gelöst | BUG-11, Pull Request #73 |
| 09.12.2026 | Ortssuche findet PLZ und Ort oft nicht oder übernimmt eine falsche PLZ | Treffpunkt falsch oder nicht wählbar | Eingegebene PLZ hat Vorrang, Stadt wird mitgespeichert | gelöst | BUG-09, BUG-10 |
| 09.12.2026 | Treffen-Symbole fehlen nach der Rückkehr auf die Karte | Karte wirkt leer | Marker werden auf der neuen Karte wieder gesetzt | gelöst | BUG-08 |
| 08.12.2026 | Smoke-Test der Tab-Leiste schlägt gelegentlich fehl | Rote Läufe ohne Fehler in der App | Test klickt als angemeldete Person | gelöst am 26.12.2026 | BUG-07, Pull Request #68 |
| 08.12.2026 | Kein Pull Request trägt ein Review auf GitHub | Lesen durch eine zweite Person ist nicht belegt | Vorschlag: vor dem Mergen im Pull Request freigeben; vom Team noch nicht entschieden | offen | `abgabe/management.md`, Kapitel 10.5 |
| 08.12.2026 | Neue Felder machten ältere Akzeptanztests mehrdeutig | 8 rote Läufe | Tests suchen den genauen Namen und das Datum | gelöst | F-43, F-33 |
| 08.12.2026 | Beispiel in der Spec war falsch, ein Test widersprach einem Kriterium | Umsetzung gestoppt | Spec und Test berichtigt, dann weitergebaut | gelöst | F-53 |
| 07.12.2026 | Tastaturfokus geht beim Schließen und Blättern verloren | Bedienung per Tastatur bricht ab | Fokus wird vorher auf die passende Schaltfläche gesetzt | gelöst | BUG-05, BUG-06 |
| 07.12.2026 | Test-Commit abgelehnt, weil das neue Modul noch fehlte | Tests blieben ungespeichert | Zuerst die Schnittstelle ohne Logik committen, dann die Tests | gelöst | F-37 |
| 07.12.2026 | Port 3010 von einem alten Entwicklungsserver belegt | Akzeptanztests liefen gegen die falsche App | Lauf in einer Kopie mit freiem Port | umgangen | F-37 |
| 23.11.2026 | Supabase-Modus lud keine Treffen (mehrdeutige Beziehung) | Kernablauf nicht nutzbar | Beziehung in der Abfrage ausdrücklich benannt | gelöst | BUG-01 |
| 23.11.2026 | Integrationstests hinterließen Testtreffen in der echten Datenbank | Testdaten für alle sichtbar | Altdaten gelöscht; Tests sagen ihre Treffen danach ab | gelöst | BUG-03 |
| 23.11.2026 | Meldung „Du bist angemeldet“ nach dem Beitritt klang nach Login | Missverständnis | Neuer Text „Du bist dabei“ | gelöst | BUG-02 |
| 23.11.2026 | Treffen über 12 Stunden: Demo- und Supabase-Modus verhielten sich verschieden | Falsche Fehlermeldung | 12-Stunden-Regel mit eigener Meldung in der Kernlogik | gelöst | BUG-04 |
| 23.11.2026 | Playwright startete nicht (zweiter Entwicklungsserver, fehlender Browser) | Kein Ergebnis der Akzeptanztests | Lauf auf sauberer Kopie; Browser nachinstalliert | gelöst | `docs/testing/testbericht.md` |
| 23.11.2026 | Mutation Score 7,69 % trotz 100 % Zeilenabdeckung der Kernlogik | Kennzahl nicht verwertbar | Als Messfehler unter Windows eingestuft; Wiederholung unter Linux steht aus | offen | `docs/teststrategie.md` |
| 23.11.2026 | Interviews waren in den Originaldateien als KI-Simulation vermerkt | Belastbarkeit der Erhebung unklar | Team stuft sie als reale Gespräche ein und hat das dokumentiert | Belege offen | `docs/feedback.md` |
