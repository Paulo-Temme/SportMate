# Sicherheitsprüfung F-51

## Fassung 1 (08.12.2026, security-reviewer)

Geprüft: `supabase/migrations/0007_custom_sport.sql` gegen den Constraint `events_sport_allowed` aus 0001 (Zeilen 60–63) und
`create_event` in der aktuellen Fassung aus 0006 (Zeilen 93–190), dazu `venues_sports_allowed` (0003:52–55),
`booking_requests_sport_allowed` (0005:15–20), `request_booking` (0005:65), Tabellenrechte und Policies von `events`
(0001:244–258), `supabase/seed.sql`, `src/lib/data/supabase-error-translation.ts`, `src/lib/data/event-row-mapping.ts`,
`src/lib/events/sport-name.ts`, `event-validation.ts`, `event-creation.ts`, `event-search.ts`, `discover-link.ts` und alle
Stellen, an denen die Sportart ausgegeben wird (`git diff 87133f5..HEAD` plus `grep` über `src/`).
Keine Datenbank verfügbar: die Migration wurde nicht ausgeführt, alle Aussagen sind aus dem Code abgeleitet; M1 und N1–N8 sind offen.

### Übersicht S1–S7

| Punkt | Ergebnis | Begründung |
| --- | --- | --- |
| S1 Row Level Security | nicht betroffen | Keine Policy, kein Recht geändert. `events` bleibt für Clients nur lesbar (`grant select`, 0001:255–256); Schreiben nur über `create_event` (`security definer`, nur `authenticated`). |
| S2 Schlüssel | ok | Kein Secret, kein `service_role` im Diff. |
| S3 Eingaben | Befunde SEC-01 bis SEC-03 | Die Datenbank prüft nur `char_length(btrim(sport))`. Der gespeicherte Wert selbst ist weder getrimmt noch in der Länge begrenzt, Steuer- und Formatzeichen sind erlaubt. Die Oberfläche normalisiert, ein direkter RPC-Aufruf nicht. |
| S4 Ausgaben | ok, Hinweis SEC-02 | Kein `dangerouslySetInnerHTML`, `innerHTML`, `insertAdjacentHTML` oder `document.write` in `src/` (grep). Die Sportart erscheint nur als React-Text (`event-card.tsx:96`, `event-detail.tsx:176`) und im Such-Prädikat. Kartenmarker sind React über `createPortal` (`maplibre-map.tsx`, `preview-map-canvas.tsx:133`), keine MapLibre-Popups mit HTML. `metadata` aller Seiten ist statisch (z. B. `treffen/[id]/page.tsx:4`), keine Exporte (ICS, CSV) und kein Teilen-Link mit der Sportart. `accessibleLabel` der Marker enthält die Sportart nicht. Klassennamen und `key` werden nicht aus eigenen Sportarten gebildet. `readSportParam` (`discover-link.ts:21–23`) lässt in `?sport=` nur die 6 festen Werte zu. |
| S5 Gleichzeitigkeit | ok, Hinweis SEC-04 | DDL in einer Transaktion. Sperrdauer siehe unten. |
| S6 Personenbezogene Daten | ok, Hinweis SEC-07 | Die Sportart ist wie der Titel öffentlich (auch `anon`). Es kommt ein neues Freitextfeld hinzu, aber keine neue Datenart. |
| S7 Sitzung | nicht betroffen | Identität weiter nur über `private.require_profile()`. |

### Constraint-Ersatz, Reihenfolge, Sperren

- **Ersatz korrekt:** Der Name `events_sport_allowed` bleibt. `create_event` fängt `check_violation` ab und meldet `INVALID_INPUT`
  mit `detail = constraint_name` (0006:170–173). `translateInvalidInput` ordnet `events_sport_allowed` dem Feld `sport` zu
  (`supabase-error-translation.ts:37`), und `describeFieldRule('sport')` liefert die neue Meldung „Bitte eine Sportart mit
  2–30 Zeichen angeben.“ (`event-validation.ts:62`). An der Übersetzung muss nichts geändert werden.
- **Bestehende Daten:** Der alte Constraint ließ nur die 6 festen Werte zu, die 6–11 Zeichen lang sind (Laufen 6, Tischtennis 11),
  ohne Rand-Leerzeichen. Dasselbe gilt für alle Zeilen aus `seed.sql`. Der neue Check ist strikt lockerer, deshalb kann
  `add constraint` an bestehenden Zeilen nicht scheitern.
- **Idempotenz:** Ein zweiter Lauf ersetzt den Constraint erneut durch sich selbst und läuft fehlerfrei durch. Fehlt der Constraint
  (Drift), bricht `drop constraint` ohne `if exists` ab. Das ist gewollt laut, die Transaktion rollt zurück und nichts bleibt halb.
  `begin`/`commit` passen zu 0001, 0003, 0004 und 0006.
- **Sperren:** Beide `alter table` nehmen `ACCESS EXCLUSIVE` auf `events`. `add constraint … check` prüft dabei die ganze Tabelle.
  Bei der Pilotgröße (Seed plus wenige echte Treffen) dauert das Millisekunden. `not valid` mit anschließendem `validate`
  bringt hier nichts: Innerhalb derselben Transaktion bleibt die Sperre ohnehin bis `commit` bestehen, und an bestehenden
  Daten kann die Prüfung nicht scheitern. Das einzige echte Risiko ist die Warteschlange, siehe SEC-04.
- **Rechte:** Die Migration ändert keine Rechte und keine Funktionen. `create_event` bleibt unverändert, mit `security definer`
  und `search_path = ''`.
- **Rollback (Zeile 16):** Der Hinweis stimmt. Die Rückkehr zum alten Constraint scheitert, sobald eine eigene Sportart gespeichert
  ist. Es fehlt, was dann zu tun ist (SEC-05). Ein Rollback nur des Codes ist unkritisch: Die alte Oberfläche zeigt
  unbekannte Sportarten mit dem Fußball-Symbol (alter `default`-Zweig) und stürzt nicht ab.

### Hallen und F-50 (Treffen an Hallenbuchung koppeln)

- `venues.sports` (`venues_sports_allowed`) und `booking_requests.sport` (`booking_requests_sport_allowed`) bleiben unverändert.
  `request_booking` prüft `p_sport = any (v_venue.sports)` (0005:65) und liest dabei keine Sportart eines Treffens. Eine eigene
  Sportart kann deshalb weder in eine Halle noch in eine Anfrage gelangen.
- `create_event` mit `p_booking_id` prüft Eigentum, Status `confirmed` und Zeitfenster (0006:126–141), aber nicht die Sportart.
  Das war schon vor F-51 so: Ein Fußball-Treffen ließ sich an eine Volleyball-Buchung koppeln. Auch im Client fehlt eine solche
  Prüfung (`booking-choice.tsx`, `booking-link.ts`). Eine eigene Sportart umgeht also keine bestehende Prüfung, die
  Zugriffsregeln (nur eigene, bestätigte Buchung, innerhalb des Fensters) gelten unverändert.

### Lokaler Modus

`createEvent` in `event-creation.ts:22` normalisiert die Sportart, `validateEventInput` prüft 2–30 Zeichen. Daten im
`localStorage` lassen sich mit den Entwicklerwerkzeugen beliebig ändern. Gerendert wird nur als React-Text, ein XSS-Weg entsteht
dadurch nicht. Laut ADR-0003 ist der lokale Modus keine Sicherheitsgrenze.

### Befunde

| Nr. | Datei:Zeile | Schweregrad | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| SEC-01 | `0007:26`, `0006:167` (`p_sport` ohne `btrim`) | mittel | Der Check misst nur `btrim(sport)`, gespeichert wird aber `p_sport` unverändert. Ein direkter RPC-Aufruf kann deshalb `"   Padel   "` speichern, oder 5 Zeichen mit beliebig vielen Leerzeichen am Rand (begrenzt nur durch die Größe der PostgREST-Anfrage). `sport` ist damit die einzige Textspalte von `events` ohne obere Grenze für den gespeicherten Wert: `title`, `meeting_point` usw. werden in `create_event` getrimmt, `description` und `bring_along` sind roh begrenzt. Jede Kartenabfrage liefert alle Treffen an alle aus, auch an `anon`. Ein Konto kann so die Antwort für alle aufblähen. | Den Constraint so schärfen, dass der gespeicherte Wert gilt: `check (sport = btrim(sport) and char_length(sport) between 2 and 30)`. `create_event` bleibt unverändert, und die Oberfläche ist nicht betroffen, weil JS-`trim()` alle Leerzeichen entfernt, die `btrim` entfernt. Alternativ `btrim(p_sport)` im Insert, das braucht aber ein `create or replace` der ganzen Funktion. |
| SEC-02 | `0007:26`, `sport-name.ts:14`, `event-validation.ts:61–63` | niedrig | Weder Datenbank noch Client lehnen Steuer- oder Formatzeichen ab. Über die API gehen Tab und Zeilenumbruch durch (`btrim` entfernt nur das Leerzeichen U+0020, `"\t\t"` gilt als 2 Zeichen). In beiden Wegen gehen Zero-Width-Zeichen (U+200B–U+200D), Soft Hyphen und Bidi-Steuerzeichen (U+202A–U+202E, U+2066–U+2069) durch, z. B. durch Einfügen ins Feld. Folgen: eine scheinbar leere Sportart; `"Volleyball​"` sieht aus wie Volleyball, erscheint aber unter „Weitere“; mit einem RLO-Zeichen lässt sich der nachfolgende Text derselben Zeile in der Karte spiegeln (Absatz-Scope, nicht Element-Scope). Kein XSS, nur Täuschung im eigenen Treffen, höchstens 30 Zeichen. Homoglyphen (kyrillisches „о“) lassen sich so nicht verhindern. Das ist hinzunehmen. | Gleiche Zeichenregel in DB und Client, z. B. DB `and sport !~ '[[:cntrl:]­​-‏‪-‮⁠-⁩﻿]'` (in M1 prüfen, ob die `\u`-Escapes mit `standard_conforming_strings = on` greifen), Client mit demselben Muster in der Regel `sport`. Zusätzlich die Ausgabe isolieren (`<bdi>` oder CSS `unicode-bidi: isolate` an `.sport` in `event-card` und `event-detail`). Dieselbe Lücke haben Titel und Treffpunkt schon. Wenn das hier nicht umgesetzt wird, als technische Schuld für alle Freitextfelder eintragen. |
| SEC-03 | `0007:26`, `event-row-mapping.ts:85` | Hinweis | Nur der Client bildet Schreibweisen fester Sportarten auf die feste Form ab (`normalizeSport`). Über die API lassen sich `"volleyball"` oder `"VOLLEYBALL"` speichern. Sie erscheinen unter „Weitere“ mit neutralem Symbol und nicht im Filter „Volleyball“. Das betrifft nur Datenqualität, keine Rechte. | Hinnehmen und dokumentieren, oder in der DB zusätzlich `and (sport in (<6 feste>) or lower(sport) not in (<6 feste in Kleinbuchstaben>))`. Die Wertelisten liegen dann an drei Stellen (ADR-0009 beachten). |
| SEC-04 | `0007:19–28` | Hinweis | `ACCESS EXCLUSIVE` wartet auf jede offene Transaktion, die `events` liest. Solange die Migration wartet, stehen alle neuen Lesezugriffe dahinter, auch die öffentliche Karte. Bei kleiner Tabelle und kurzen Abfragen ist das unkritisch. `not valid`/`validate` ist nicht nötig (siehe oben). | Optional `set local lock_timeout = '5s';` direkt nach `begin`. Dann bricht die Migration ab, statt die App zu blockieren, und lässt sich wiederholen. |
| SEC-05 | `0007:15`, `0007:16` | Hinweis | Kommentar Zeile 15: Die festen Sportarten haben 6–11 Zeichen, nicht 2–13 (die Aussage „erfüllen den neuen Constraint“ stimmt trotzdem). Beim Rollback (Zeile 16) fehlt das Vorgehen, wenn schon eigene Sportarten gespeichert sind. | Zeile 15 korrigieren. Zeile 16 ergänzen: „vorher eigene Sportarten auf eine feste ändern oder absagen, oder den alten Check mit `not valid` setzen (gilt dann nur für neue Zeilen)“. |
| SEC-06 | `supabase-error-translation.test.ts` | Hinweis | Kein Test sichert ab, dass `INVALID_INPUT` mit `details = 'events_sport_allowed'` die neue Meldung am Feld `sport` ergibt. Die Zuordnung ist richtig, aber ungeschützt, falls der Constraint später umbenannt wird. | tester: einen Fall ergänzen (F-51 AK7 Datenbank-Ablehnung → Feld `sport`, Meldung 2–30 Zeichen). |
| SEC-07 | – | Hinweis | Neues öffentliches Freitextfeld ohne Meldefunktion. Das Risiko (beleidigender Text) ist dasselbe wie beim Titel, die Fläche wird nur größer, weil die Sportart auch in Chips und Markern steht. | In `docs/tech-debt.md` beim Thema Moderation mitführen. Im Nutzertest P6/P7 beobachten. |

Blockierende Befunde: keine.

### Negative Testfälle (Ergänzung zu M1)

Vorbedingung: Test-Datenbank mit 0001–0007, Person P angemeldet, Aufrufe per `supabase-js` `rpc('create_event', …)` mit
sonst gültigen Werten.

| Nr. | Eingabe `p_sport` | Erwartetes Ergebnis (Stand 0007) | Erwartetes Ergebnis mit SEC-01/02 |
| --- | --- | --- | --- |
| N1 | `'Padel'` | angenommen, gespeichert `Padel` | gleich |
| N2 | `''`, `'P'`, `'  '` | `INVALID_INPUT`, `details = events_sport_allowed`, Meldung am Feld `sport` | gleich |
| N3 | 31 Zeichen | `INVALID_INPUT` (`events_sport_allowed`) | gleich |
| N4 | `'   Padel   '` | angenommen, **gespeichert mit Leerzeichen** | `INVALID_INPUT` |
| N5 | `repeat(' ', 100000) \|\| 'Padel'` | angenommen (SEC-01) | `INVALID_INPUT` |
| N6 | `E'\t\t'`, `E'Pa\ndel'` | angenommen (SEC-02) | `INVALID_INPUT` |
| N7 | `'Volleyball' \|\| U&'\200B'`, `U&'\202E' \|\| 'ledaP'` | angenommen | `INVALID_INPUT` |
| N8 | `null` | `INVALID_INPUT` (`not_null`) | gleich |

Zusätzlich: `select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.events'::regclass and conname = 'events_sport_allowed';`
liefert genau einen Constraint mit der neuen Definition. `venues_sports_allowed` und `booking_requests_sport_allowed` sind unverändert.

### Urteil

Keine blockierenden Befunde. Der Ersatz von `events_sport_allowed` ist korrekt. Der Name bleibt, deshalb passt die
Fehlerübersetzung ohne Änderung. Bestehende und Seed-Daten erfüllen den neuen Check sicher. Die Sperre ist bei der Tabellengröße
kurz, `not valid`/`validate` ist nicht nötig. Rechte und Funktionen bleiben unverändert. Hallen, Hallenanfragen und die
Kopplung an Buchungen (F-50) lassen sich über eine eigene Sportart nicht umgehen. In der Ausgabe gibt es keinen XSS-Weg (nur
React-Text, keine HTML-Senken, keine dynamischen Titel oder Exporte).
Vor dem Anwenden empfohlen: SEC-01 (Check auf den gespeicherten Wert: `sport = btrim(sport)`), am besten zusammen mit SEC-02
(Steuer-, Zero-Width- und Bidi-Zeichen in DB und Client ablehnen). Beides ist eine Änderung an derselben Zeile 26. Bei SEC-02
kommt dieselbe Regel in `event-validation.ts` dazu. SEC-03 bis SEC-07 sind Hinweise. Die Migration lief nicht gegen eine
Datenbank. M1 und N1–N8 sind offen.

Mensch muss diesen Code selbst lesen: `supabase/migrations/0007_custom_sport.sql` (vollständig, vor allem Zeilen 19–28),
dazu `src/lib/events/sport-name.ts`, `src/lib/events/event-validation.ts` (Regel `sport`) und `src/lib/data/event-row-mapping.ts`
(`toCreateEventParams`).

Freigabe

## Nachtrag (Orchestrator, 08.12.2026)
- SEC-01, SEC-04, SEC-05 in Migration 0007 umgesetzt (3e5a5c8): Check `sport = btrim(sport) and char_length(sport) between 2 and 30`, `lock_timeout` 5 s, Kommentar und Rollback-Hinweis korrigiert. SEC-06: Übersetzungstest ergänzt (6a0aec5).
- SEC-02, SEC-03, SEC-07 als technische Schuld (Doku-Abgleich).
- Migration nicht gegen eine Datenbank ausgeführt; M1 und N1–N8 offen. **Ein Mensch muss 0007 selbst lesen.**
