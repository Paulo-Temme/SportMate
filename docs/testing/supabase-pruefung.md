# Prüfung der Supabase-Migrationen

Stand 26.12.2026. Alle Migrationen `0001` bis `0010` und `seed.sql` laufen fehlerfrei durch. 57 von 58 Prüfungen zu Regeln und Rechten
bestanden beim ersten Lauf. Die eine fehlgeschlagene ist BUG-11 (Issue #71): Hallenbilder ließen sich nicht hochladen.
Nach der Korrektur in Migration `0008` bestehen alle 58.

## Vorgehen

Lokale Testumgebung mit PGlite (PostgreSQL im Prozess), leere Datenbank. Rollen `anon` und `authenticated`, die Schemata `auth` und
`storage` sowie die Standardrechte von Supabase sind nachgebaut. Jede Prüfung läuft mit der Rolle und Kennung eines von fünf Testkonten.

## Grenzen

- Das ist nicht die Live-Datenbank. Dort hat die Abfrage aus `supabase/README.md` am 26.12.2026 alle Migrationen `0001` bis `0010`
  als angewendet gezeigt. Die Regeln zu BUG-11 sind live korrigiert, der Seed ist neu eingespielt; Betreiberkonten: 0.
  Die Prüfungen unten liefen nur lokal.
- Gleichzeitige Zugriffe sind mit PGlite nicht prüfbar; dafür gibt es den eigenen Lauf unten.
- Die Oberfläche im Supabase-Modus, der echte Datei-Upload und die Anmeldung sind nicht geprüft.
- Das Lesen der Migrationen durch einen Menschen ersetzt die Prüfung nicht.

## Gleichzeitige Zugriffe

Eigener Lauf am 26.12.2026 auf einem lokalen PostgreSQL 19.0 (Vorabversion aus dem npm-Paket `embedded-postgres`) mit denselben
Migrationen und zwei getrennten Verbindungen. Beide Aufrufe starten gleichzeitig, jede Runde mit neuen Treffen oder Anfragen.
Richtig heißt: genau ein Aufruf gelingt, der andere bekommt den erwarteten Fehlercode.

| Fall | Runden | richtig | Fehlercode des zweiten Aufrufs |
| --- | ---: | ---: | --- |
| F-22 AK4: zwei Personen, ein letzter Platz | 100 | 100 | `EVENT_FULL` |
| F-53 M1: eine Person, zwei überlappende Treffen | 100 | 100 | `EVENT_OVERLAP` |
| F-35 AK5: zwei überlappende Anfragen gleichzeitig bestätigen | 50 | 50 | `BOOKING_CONFLICT` |

Bei F-22 stimmte nach jeder Runde auch die Teilnehmerzahl mit den Teilnahmen überein. Hält die erste Sitzung ihre Transaktion offen,
wartet die zweite, bis die erste fertig ist. Supabase läuft auf einer anderen PostgreSQL-Version; der Lauf dort steht aus.

## Ergebnisse

| Prüfung | Ergebnis |
| --- | --- |
| F-42 AK4: Rolle nicht selbst setzbar | bestanden |
| F-43: ohne Rolle keine Halle | bestanden |
| F-43 M1/M3: Halle mit Rolle und eigener Ausstattung | bestanden |
| F-43 M2: fremde Halle ändern | bestanden |
| F-43 M3: Ausstattung abgelehnt: 1 Zeichen | bestanden |
| F-43 M3: Ausstattung abgelehnt: 21 Punkte | bestanden |
| F-43 M3: Ausstattung abgelehnt: doppelt | bestanden |
| F-34 M1: Regeln nicht akzeptiert | bestanden |
| F-33 M1/M3: Anfrage, Name und Kontakt aus Konto, Preis | bestanden |
| F-33: zweite überlappende Anfrage möglich | bestanden |
| Gast darf nicht anfragen | bestanden |
| F-35 M3: fremdes Konto entscheidet | bestanden |
| F-35: Betreiberin bestätigt | bestanden |
| F-35 M2: überlappende Bestätigung | bestanden |
| F-35 M1: Exclusion-Constraint | bestanden |
| F-49 M1: Gast sieht nur Zeitspanne der bestätigten Buchung | bestanden |
| F-49 M1: fremdes Konto sieht keine Anfragen | bestanden |
| Anfragende sieht nur eigene | bestanden |
| Gast liest keine Anfragen | bestanden |
| F-50 M1: fremde Buchung koppeln | bestanden |
| F-50 M1: eigene Buchung koppeln | bestanden |
| F-53 M2: Erstellen mit Überschneidung | bestanden |
| F-53 M2: direkt anschließend erlaubt | bestanden |
| F-53: Beitritt | bestanden |
| F-53 M1 (nacheinander): überlappender Beitritt | bestanden |
| F-22: letzter Platz | bestanden |
| F-22: voll | bestanden |
| F-23: Absagen | bestanden |
| F-51 M1: Padel | bestanden |
| F-51 M1: leere Sportart | bestanden |
| F-51 M1: 31 Zeichen | bestanden |
| F-18: fremdes Treffen absagen | bestanden |
| Direktes Schreiben in events gesperrt | bestanden |
| F-03: Profil speichern | bestanden |
| F-03: fremdes Profil ändern | bestanden |
| F-03: Kurztext zu lang | bestanden |
| F-61: Betreiberin legt Bild an | bestanden |
| F-61: fremdes Konto | bestanden |
| F-61: neuntes Bild | bestanden |
| F-61: Datei in eigenen Ordner | fehlgeschlagen (BUG-11), nach Korrektur bestanden |
| F-61: Datei in fremden Ordner | bestanden |
| F-61: Bucket angelegt | bestanden |
| F-63: Meldung ohne gemeinsames Treffen | bestanden |
| F-63: Meldung mit gemeinsamem Treffen | bestanden |
| F-63: doppelte Meldung | bestanden |
| F-63: sich selbst melden | bestanden |
| F-63: Blockieren entfernt aus Treffen | bestanden |
| Teilnahme weg und Zähler stimmt | bestanden |
| F-63: Blockierter kann nicht beitreten | bestanden |
| F-63: Freigeben | bestanden |
| F-63: danach Beitritt | bestanden |
| F-63: nach 2 Meldungen keine Sperre | bestanden |
| F-63: nach 3 Meldungen gesperrt | bestanden |
| F-63: Gesperrter erstellt Treffen | bestanden |
| F-63: Meldungen nicht lesbar | bestanden |
| F-63: Sperre nicht selbst aufhebbar | bestanden |
| F-40: Stornieren, Zeit wird frei | bestanden |
| danach andere Anfrage bestätigbar | bestanden |
