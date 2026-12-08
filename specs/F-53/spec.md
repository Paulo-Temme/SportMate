# F-53: Keine Teilnahme an zeitlich überschneidenden Treffen

Epic: E-5 Teilnahme · Priorität: hoch (Must) · Größe: M
Art: neu · Issue: #17
Status: freigegeben am 08.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen). Inhalt gewünscht von
Renat Schentler am 07.12.2026 („muss unbedingt“); Wortlaut der AKs vom Orchestrator festgelegt (Renat arbeitet vom Handy
und hat Detailentscheidungen übertragen).
**Besondere Vorsicht: Datenbank (Migration 0006, RPCs `join_event` und `create_event`) – menschliches Review nötig.**

## Story
Als Teilnehmerin möchte ich nicht an zwei Treffen teilnehmen können, die sich zeitlich überschneiden, damit ich keine
Zusage gebe, die ich nicht halten kann, und Treffen nicht durch Doppelzusagen leerer werden als geplant.

## Herkunft
Quelle: Annahme des Teams (Renat Schentler, 07.12.2026), nicht durch Feedback belegt; Bezug zur Qualitätsprio
„Zuverlässigkeit: verlässliche Teilnehmerzahl“ in `docs/vision.md` (FB-18, FB-19). Prüfung im Nutzertest P7.
Stakeholder: Teilnehmende, Organisierende.
Begründung: Wer zur selben Zeit zwei Treffen zusagt, fehlt bei einem davon; die Plätze sind dann für andere verloren.

## Szenario
Lea ist morgen von 17:00 bis 19:00 beim „Fußball am Campus“ dabei. Sie öffnet ein Treffen von 18:00 bis 20:00: statt
„Jetzt teilnehmen“ steht dort „Zur selben Zeit bist du schon bei „Fußball am Campus – Anfänger willkommen“ dabei.“ Ein
Treffen von 19:00 bis 21:00 kann sie dagegen annehmen, weil es direkt anschließt.

## Akzeptanzkriterien (funktional)
- AK1 (Unit): `findOverlappingEvent(target, ownEvents)` liefert das erste eigene Treffen, dessen Zeitraum sich mit dem
  Ziel überschneidet; Zeiträume gelten als halb offen [Beginn, Ende). Testwerte (gleicher Tag): 17:00–18:00 und
  17:00–18:00 → Überschneidung; 17:00–19:00 und 18:00–20:00 → Überschneidung; 17:00–20:00 und 18:00–19:00 (ganz innen)
  → Überschneidung; 17:00–18:00 und 18:00–19:00 → keine; 18:00–19:00 und 17:00–18:00 → keine; 17:00–18:00 und
  17:00–18:00 am Folgetag → keine. Nicht gezählt werden: abgesagte Treffen, das Ziel selbst (gleiche Kennung) und
  Treffen ohne gültigen Beginn oder Ende. Ohne eigene Treffen → `null`.
- AK2 (Unit): `checkJoinAvailability(event, now, ownEvents)` liefert bei Überschneidung `canJoin: false`, Grund
  `overlap` und die Meldung „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“ Die bisherigen Gründe haben Vorrang
  (abgesagt, Termin unbekannt, begonnen, bereits dabei, ausgebucht). Ohne `ownEvents` verhält sie sich wie bisher.
- AK3 (Unit + Integration lokal): Gegeben Lea ist bei einem Treffen 17:00–19:00 dabei (beigetreten oder als
  Organisatorin). Wenn sie im lokalen Modus einem Treffen 18:00–20:00 beitritt, dann wirft `joinEvent` einen
  `EventError` mit derselben Meldung und die Teilnehmerzahl bleibt gleich. Einem Treffen 19:00–21:00 kann sie beitreten.
- AK4 (Unit + Integration lokal): Gegeben Lea ist bei einem Treffen 17:00–19:00 dabei. Wenn sie ein Treffen
  18:00–20:00 erstellt, dann wirft `createEvent` einen `EventError` mit der Meldung „Zur selben Zeit bist du schon bei
  „<Titel>“ dabei.“ und es wird nichts gespeichert; 19:00–21:00 wird gespeichert. Im Formular erscheint die Meldung
  als Fehler beim Absenden (`role="alert"`).
- AK5 (E2E): Gegeben die Demo-Daten (siehe Randbedingungen) und Lea angemeldet. Wenn sie „Tischtennis in der Duburg“
  (übermorgen 19:00–21:00) öffnet, dann steht statt „Jetzt teilnehmen“ die Meldung mit „Beachvolleyball am Ostseebad“
  (ihr eigenes Treffen übermorgen 18:00–20:00). Wenn sie „Badminton zu zweit“ (übermorgen 17:00–18:00) öffnet, dann
  kann sie mit „Jetzt teilnehmen“ beitreten und sieht „Du bist dabei“.
- AK6 (Unit, Supabase-Ersatz): Der Fehlercode `EVENT_OVERLAP` aus `join_event` bzw. `create_event` wird übersetzt in
  „Zur selben Zeit bist du schon bei einem anderen Treffen dabei.“ (ohne Titel, weil die Datenbank ihn nicht mitsendet).
- AK7 (manuell, Migration): Migration `0006_no_overlapping_participation.sql` ersetzt `join_event` und `create_event`:
  beide sperren zuerst die Profilzeile der Person (`for update`), damit zwei gleichzeitige Aufrufe derselben Person
  nacheinander laufen, und lehnen mit `EVENT_OVERLAP` ab, wenn die Person bei einem nicht abgesagten anderen Treffen
  teilnimmt, für das `starts_at < neues Ende` und `neuer Beginn < ends_at` gilt. Bestehende Rechte bleiben (nur
  `authenticated`, `security definer`, `search_path = ''`). Bestehende Überschneidungen in der Datenbank bleiben
  unberührt (keine Bereinigung).

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Die Meldung auf der Detailseite steht als Text an der Stelle des Knopfs und ist für
  Screenreader lesbar (kein reiner Tooltip).
- Q2 (Nebenläufigkeit): Zwei gleichzeitige Beitritte derselben Person zu zwei sich überschneidenden Treffen ergeben
  höchstens eine Teilnahme (durch Sperre der Profilzeile, AK7; manuell M1).

## Randbedingungen
- Eine Regel, einmal geschrieben: `findOverlappingEvent` in `src/lib/events/time-overlap.ts`, genutzt von
  `checkJoinAvailability`, `addParticipant`-Aufrufer im lokalen Repository und der Erstellung.
- Demo-Daten werden an die Regel angepasst (sonst widersprächen sie ihr):
  „Volleyball an der Hafenspitze“ morgen 19:00–21:00 statt 18:00–20:00 (Alex, Kim, Sam und Nora waren sonst in zwei
  überschneidenden Treffen; jetzt schließt es direkt an „Fußball am Campus“ 17:00–19:00 an);
  „Badminton zu zweit“ übermorgen 17:00–18:00 statt 16:00–17:00; „Tischtennis in der Duburg“ übermorgen 19:00–21:00
  statt in drei Tagen 15:00–17:00. Bestehende Tests, die nur wegen dieser Zeiten anders ausfallen, dürfen angepasst
  werden (in der Zuordnung nennen); keiner wird gelöscht.

## Nicht enthalten
- Puffer oder Wegezeit zwischen zwei Treffen (direkt anschließend ist erlaubt).
- Überschneidung mit Hallenanfragen (E-7/E-8).
- Bereinigung schon gespeicherter Überschneidungen.

## Entwurf
Betroffene Bausteine: Kernlogik Treffen (`participation.ts`, `event-creation.ts`), `EventRepository` (lokal und
Supabase), Fehlerübersetzung, Detailansicht, Erstell-Assistent, Supabase-Migration.
Neue oder geänderte Dateien:
- neu `src/lib/events/time-overlap.ts`: `findOverlappingEvent(target: { id?: string; startsAt: string; endsAt: string },
  ownEvents: readonly SportEvent[] | readonly StoredEvent[]): <Treffen> | null` und `describeOverlap(event): string`
  (die Meldung). Fehlerfälle: keine.
- `participation.ts`: `JoinBlockReason` um `overlap`; `checkJoinAvailability(event, now?, ownEvents?)`.
- `local-event-repository.ts`: `joinEvent` und `createEvent` prüfen gegen die eigenen nicht abgesagten Treffen.
- `supabase-error-translation.ts`: `EVENT_OVERLAP`.
- Detailansicht: lädt die eigenen Treffen (wie „Meine Treffen“) und gibt sie an `checkJoinAvailability`.
- neu `supabase/migrations/0006_no_overlapping_participation.sql`.
Änderungen am Datenmodell: keine neuen Spalten; zwei RPCs neu definiert. **Menschliches Review nötig.**

## Oberfläche
- Detailseite: statt „Jetzt teilnehmen“ ein Hinweis (gleicher Platz und Stil wie „Ausgebucht“) mit der Meldung; Link
  zum anderen Treffen ist nicht nötig.
- Liste: Der Knopf „Jetzt teilnehmen“ auf den Karten (F-22 AK5) bleibt; ein Klick führt bei Überschneidung zur
  Meldung als Fehler (Toast wie bei „Leider gerade ausgebucht.“).
- Erstellen: Meldung beim Absenden.

## Offene Fragen
- Soll ein Puffer (z. B. 15 Minuten) zwischen Treffen gelten? (nach P7 klären)

## Manuelle Testfälle

| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7, Q2 | Migration 0001–0006 auf einer Test-Datenbank, zwei Treffen A 17–19, B 18–20, Person P | In zwei SQL-Sitzungen als P gleichzeitig `join_event(A)` und `join_event(B)` | genau ein Beitritt, der andere `EVENT_OVERLAP` | offen |
| M2 | AK7 | wie M1, P in A | `join_event(C)` mit C 19–21; `create_event` 18:30–19:30 | C angenommen; Erstellen `EVENT_OVERLAP` | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
offen (tester)
