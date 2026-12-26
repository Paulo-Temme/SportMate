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
- AK5 (E2E, Nachtrag 08.12.2026 nach Hinweis des testers: „Beachvolleyball am Ostseebad“ ist in den Demo-Daten
  abgesagt und taugt nicht als Beispiel): Gegeben Lea angemeldet. Wenn sie ein Treffen morgen 18:00–20:00 erstellt und
  danach „Fußball am Campus – Anfänger willkommen“ (morgen 17:00–19:00) öffnet, dann steht statt „Jetzt teilnehmen“ die
  Meldung mit dem Titel ihres Treffens; ein Klick auf „Jetzt teilnehmen“ in der Liste zeigt dieselbe Meldung als Fehler.
  Wenn sie stattdessen ein Treffen morgen 15:00–17:00 erstellt, dann kann sie dem Fußball beitreten und sieht
  „Du bist dabei“ (direkt anschließend).
- AK6 (Unit, Supabase-Ersatz): Der Fehlercode `EVENT_OVERLAP` aus `join_event` bzw. `create_event` wird übersetzt in
  „Zur selben Zeit bist du schon bei einem anderen Treffen dabei.“ (ohne Titel, weil die Datenbank ihn nicht mitsendet).
- AK7 (manuell, Migration): Migration `0006_no_overlapping_participation.sql` ersetzt `join_event` und `create_event`:
  beide sperren zuerst die Profilzeile der Person (`for no key update`, Nachtrag nach SEC-01; bei fehlender Profilzeile `PROFILE_MISSING`, SEC-02), damit zwei gleichzeitige Aufrufe derselben Person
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
- Demo-Daten werden an die Regel angepasst (sonst widersprächen sie ihr): „Volleyball an der Hafenspitze“ morgen
  19:00–21:00 statt 18:00–20:00 (Alex, Kim, Sam und Nora waren sonst in zwei überschneidenden Treffen; jetzt schließt es
  direkt an „Fußball am Campus“ 17:00–19:00 an). Die übrigen Demo-Zeiten bleiben (Nachtrag 08.12.2026: die zuerst
  geplanten Änderungen an „Badminton zu zweit“ und „Tischtennis in der Duburg“ entfallen, siehe AK5). Bestehende Tests,
  die nur wegen dieser Zeit anders ausfallen, dürfen angepasst werden (in der Zuordnung nennen); keiner wird gelöscht.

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
- Detailseite: statt „Jetzt teilnehmen“ ein Hinweis als Text an der Stelle des Knopfs (Stil wie „hat bereits
  begonnen“, Nachtrag nach REV-07) mit der Meldung; solange die eigenen Treffen laden, ist „Jetzt teilnehmen“
  deaktiviert (REV-02). Link zum anderen Treffen ist nicht nötig.
- Liste: Der Knopf „Jetzt teilnehmen“ auf den Karten (F-22 AK5) bleibt; ein Klick führt bei Überschneidung zur
  Meldung als Fehler (Toast wie bei „Leider gerade ausgebucht.“).
- Erstellen: Meldung beim Absenden als `role="alert"` im Formular, ohne zusätzlichen Toast (REV-06).

## Offene Fragen
- Soll ein Puffer (z. B. 15 Minuten) zwischen Treffen gelten? (nach P7 klären)

## Manuelle Testfälle

| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7, Q2 | Migration 0001–0006 auf einer Test-Datenbank, zwei Treffen A 17–19, B 18–20, Person P | In zwei SQL-Sitzungen als P gleichzeitig `join_event(A)` und `join_event(B)` | genau ein Beitritt, der andere `EVENT_OVERLAP` | bestanden (26.12.2026, lokales PostgreSQL 19; 100 von 100 gleichzeitigen Durchläufen) |
| M2 | AK7 | wie M1, P in A | `join_event(C)` mit C 19–21; `create_event` 18:30–19:30 | C angenommen; Erstellen `EVENT_OVERLAP` | bestanden (26.12.2026, lokale Testdatenbank, `docs/testing/supabase-pruefung.md`) |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit | `F-53 AK1: …` (7 Zeitraum-Fälle: gleich, Teil, innen, Ziel innen, anschließend, davor, Folgetag; erstes Treffen; leere Liste; abgesagt; gleiche Kennung; ungültige Zeiten; Eingabe unverändert) | `src/lib/events/time-overlap.test.ts` |
| AK2 | Unit | `F-53 AK2: sperrt bei Überschneidung …`, anschließend erlaubt, abgesagt/selbst sperrt nicht, ohne `ownEvents` wie bisher, Vorrang der 6 bisherigen Gründe; Meldungstext in `describeOverlap` | `src/lib/events/participation.test.ts`, `src/lib/events/time-overlap.test.ts` |
| AK3 | Unit + Integration lokal | `F-53 AK3: …` (Organisatorin, beigetreten, 19–21 möglich, abgesagt sperrt nicht, Demo-Treffen) | `src/lib/data/local-event-repository.test.ts` |
| AK4 | Unit + Integration lokal | `F-53 AK4: createEvent …` (18–20 abgelehnt und nichts gespeichert, gegen beigetretenes Treffen, 19–21 gespeichert) | `src/lib/data/local-event-repository.test.ts` |
| AK4 (Oberfläche) | Komponente | `F-53 AK4: die Meldung zur Überschneidung steht beim Absenden als role="alert" …` | `src/components/create-event/create-wizard.test.tsx` |
| AK4 (Oberfläche) | E2E | `F-53 AK4: ein zweites Treffen zur selben Zeit wird beim Absenden mit role="alert" abgelehnt` | `e2e/f-53-ueberschneidung.spec.ts` |
| AK5 (Demo-Daten) | Unit | `F-53 AK5:` Zeit von „Volleyball an der Hafenspitze“ (fest und zu 6 Zeitpunkten inkl. Zeitumstellung), keine Demo-Person in zwei überschneidenden, nicht abgesagten Treffen | `src/lib/events/demo-events.test.ts` |
| AK5 | E2E | `F-53 AK5:` Meldung beim Fußball nach eigenem Treffen 18–20; Klick in der Liste zeigt Fehler; eigenes Treffen 15–17 → Fußball beitreten, „Du bist dabei“ | `e2e/f-53-ueberschneidung.spec.ts` |
| AK3 (REV-01) | Unit + Integration lokal | `F-53 AK3 (REV-01): erneuter Beitritt …` (gespeicherte Überschneidung bleibt ohne Fehler und Wirkung), `… ein volles Treffen meldet die Ausgebucht-Meldung, nicht die Überschneidung` (Schutztests, grün) | `src/lib/data/local-event-repository.test.ts` |
| AK1/AK2 (REV-05) | Unit | `F-53 AK1: ein Ziel ohne gültigen Beginn oder Ende überschneidet nichts`; Vorrang `unknown-date` jetzt mit gültig überschneidendem eigenem Treffen (Schutztests, grün) | `src/lib/events/time-overlap.test.ts`, `src/lib/events/participation.test.ts` |
| AK4 (REV-06) | Komponente | `F-53 AK4 (REV-06): … nur als role="alert", nicht zusätzlich als Toast` (rot); Netzfehler zeigt weiter nur den Toast (grün) | `src/components/create-event/create-wizard.test.tsx` |
| AK6 | Unit | `F-53 AK6: EVENT_OVERLAP ergibt die Meldung ohne Titel und ohne Feld` | `src/lib/data/supabase-error-translation.test.ts` |
| AK7, Q2 | manuell | M1, M2 oben | – |
| Q1 | E2E | Meldung als Text an der Stelle des Knopfs (`getByText` im Detail, Knopf fehlt) | `e2e/f-53-ueberschneidung.spec.ts` |

**Anpassungen bestehender Tests wegen der neuen Volleyball-Zeit (morgen 19:00–21:00):** keine nötig. Geprüft wurden
`src/components/landing/landing-view.test.tsx` (Zeile 98 „Morgen 18:00 Uhr“ nutzt eigene Testdaten aus
`buildViewerEvent`, nicht die Demo-Daten), `e2e/f-05-liste.spec.ts` (Volleyball ist ausgebucht und steht deshalb weiter als
letztes), `e2e/f-12-details.spec.ts` (nennt nur „Ausgebucht“ und Fußball 17–19, keine Volleyball-Uhrzeit),
`e2e/f-06-filter.spec.ts`, `e2e/f-08-karte.spec.ts`, `e2e/f-02-gast.spec.ts`, `e2e/f-22-teilnahme.spec.ts`,
`tests/integration/*` und `src/lib/data/data-services.test.ts`. E2E-Läufe stehen bis zur Umsetzung aus (nur `--list`).
