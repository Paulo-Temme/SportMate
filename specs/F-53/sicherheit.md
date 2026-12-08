# Sicherheitsprüfung F-53

## Fassung 1 (08.12.2026, security-reviewer)

Geprüft: `supabase/migrations/0006_no_overlapping_participation.sql` gegen `join_event` aus 0001 (Zeilen 331–368) und
`create_event` aus 0003 (Zeilen 545–621), dazu alle sperrenden RPCs aus 0001–0005 (`leave_event`, `cancel_event`,
`decide_booking_request`, `cancel_booking_request`, `request_booking`, `save_venue`), die Trigger `sync_participant_count`
und die Fremdschlüssel. Außerdem `src/lib/data/supabase-error-translation.ts`, `src/lib/data/local-event-repository.ts`,
`src/lib/events/time-overlap.ts` und die Oberflächenänderungen des Branches (`git diff 129cb6f~1..HEAD`).
Keine Datenbank verfügbar: alle Aussagen zur Migration sind aus dem Code abgeleitet, M1, M2 und N1–N8 unten sind offen.

### Vergleich mit den Vorgängerfassungen

Die Funktionsrümpfe wurden ausgeschnitten und mit `diff` verglichen. Ergebnis: **reine Ergänzungen, nichts entfernt oder
verändert.**

- `join_event` (0001 → 0006): nur `create` → `create or replace`, neu die Profilsperre (0006:38–39) und der Block
  `EVENT_OVERLAP` (0006:62–73). Alle bisherigen Prüfungen bleiben in derselben Reihenfolge: `require_profile` (AUTH_REQUIRED,
  PROFILE_MISSING), Eventsperre, EVENT_NOT_FOUND, EVENT_CANCELLED, EVENT_STARTED, idempotenter Wiederbeitritt (Rückgabe ohne
  Fehler), EVENT_FULL; Insert, erneutes Lesen und Rückgabe `public.events` unverändert.
- `create_event` (0003 → 0006): Signatur, Parameternamen, Standardwerte und Rückgabetyp identisch (Voraussetzung für
  `create or replace`), neu nur Profilsperre (0006:115–116) und Block `EVENT_OVERLAP` (0006:138–149). START_IN_PAST,
  BOOKING_NOT_FOUND, BOOKING_NOT_OWN, BOOKING_NOT_CONFIRMED, EVENT_OUTSIDE_BOOKING, die INVALID_INPUT-Übersetzung
  (check/not_null/numeric_range) und die Organisator-Teilnahme bleiben wörtlich.
- Rechte (0006:181–189): `revoke all … from public, anon, authenticated` und `grant execute … to authenticated` mit exakt
  den Signaturen `join_event(uuid)` und `create_event(text, text, text, double precision, double precision, timestamptz,
  timestamptz, integer, integer, text, text, text, text, integer, text, uuid)` wie in 0001:484/492 und 0003:623–628.
  `create or replace` behält Eigentümer und Rechte ohnehin; das erneute Setzen ist unschädlich.
- `security definer`, `set search_path = ''` in beiden Funktionen; alle Namen voll qualifiziert (`public.profiles`,
  `public.events`, `public.participations`, `public.booking_requests`, `private.require_profile`). Spalten `id`, `user_id`,
  `event_id`, `status`, `starts_at`, `ends_at` existieren laut 0001:36–141; Statuswert `'cancelled'` passt zum Constraint
  `events_status_allowed`.

### Übersicht S1–S7

| Punkt | Ergebnis | Begründung |
| --- | --- | --- |
| S1 Row Level Security | nicht betroffen | Keine Tabelle, Policy oder Spalte geändert. Die Überschneidungsprüfung liest im definer-Kontext nur Teilnahmen mit `user_id = v_user_id` (eigene Daten). |
| S2 Schlüssel | ok | Kein `service_role`, kein Secret im Diff des Branches für F-53. |
| S3 Eingaben | ok, Hinweis SEC-04 | `p_starts_at is null` fängt START_IN_PAST ab; `p_ends_at is null` wird bewusst übersprungen und endet im Insert als INVALID_INPUT (0006:138–139). Bei vertauschtem oder zu langem Zeitraum kann EVENT_OVERLAP vor INVALID_INPUT kommen (SEC-04). |
| S4 Ausgaben | ok | `EVENT_OVERLAP` ohne `detail`/`hint`, kein Titel, keine Kennung; verrät nur, dass die aufrufende Person selbst zur selben Zeit woanders dabei ist. `translateEventError` übersetzt den Code über `eventMessages` (supabase-error-translation.ts:29, Test AK6); beide RPCs laufen über `translateEventError` (supabase-event-repository.ts:66, :96). Kein `dangerouslySetInnerHTML`; der Titel in der lokalen Meldung wird als React-Text gerendert. |
| S5 Gleichzeitigkeit | ok, Hinweise SEC-01 bis SEC-03 | Siehe Abschnitt Sperren und Q2. |
| S6 Personenbezogene Daten | ok | Detailseite lädt nur die eigenen Treffen (`mine: true`) für die Prüfung; keine fremden Daten. |
| S7 Sitzung | ok | Identität nur aus `private.require_profile()` (= `auth.uid()`); lokal aus `readViewer()`. Kein Parameter für eine fremde Person. |

### Sperren, Deadlock und Q2

- Reihenfolge in beiden RPCs: Profilzeile der Person → (nur `join_event`) Eventzeile → Insert in `participations`
  (Trigger aktualisiert die bereits gesperrte Eventzeile, FK-Prüfungen auf eigene Profilzeile und eigene Eventzeile).
- Keine andere Funktion sperrt erst ein Treffen und danach ein Profil: `leave_event`, `cancel_event` sperren nur die
  Eventzeile (0001:385, :420), `cancel_booking_request` sperrt Anfrage, dann Treffen mit `booking_id` (0003:468, :487),
  `decide_booking_request` Halle, dann Anfrage (0003:408, :413), `request_booking`/`save_venue` sperren keine Profile.
  Kontolöschung kaskadiert Profil → Teilnahmen/Treffen, also dieselbe Richtung. **Kein Zyklus, keine neue Deadlock-Gefahr.**
- `create_event` mit `p_booking_id`: FK-Prüfung nimmt `FOR KEY SHARE` auf die Anfrage; parallele Stornierung derselben
  Anfrage wartet bzw. lässt warten, braucht aber kein Profil – kein Zyklus (bestand so schon vor 0006).
- Q2: Zwei Aufrufe derselben Person warten an der Profilzeile. Unter READ COMMITTED liest jede Anweisung der (volatilen)
  plpgsql-Funktion mit neuem Snapshot; der zweite Aufruf sieht nach dem Warten die bestätigte Teilnahme des ersten und
  lehnt mit EVENT_OVERLAP ab. Beitritt und Erstellen sind die einzigen Wege, auf denen eine Person eine Teilnahme bekommt
  (Tabelle ohne INSERT-Recht für Clients, 0001:255–258), daher ist der Schutz vollständig.
- Idempotenz: Der Wiederbeitritt kehrt vor EVENT_FULL und vor der Überschneidungsprüfung ohne Fehler zurück (0006:53–56);
  `e.id <> p_event_id` (0006:67) ist dadurch überflüssig, aber unschädlich.

### Lokales Repository

`joinEvent` prüft nur, wenn `addParticipant` wirklich etwas ändert (`joined !== event`, local-event-repository.ts:86–88),
also bleibt der Wiederbeitritt fehlerfrei; der Fehler fällt vor `writeState`, es wird nichts gespeichert. `createEvent`
prüft nach `buildEvent` (Eingaben bereits geprüft) und vor `writeState` (:77–79). Grundlage ist `isMember`, das
Organisatorin und Teilnehmende gleich behandelt. Über die Repository-Schnittstelle gibt es keinen Weg vorbei
(`leaveEvent`/`cancelEvent` können keine Überschneidung erzeugen, es gibt kein Bearbeiten). Der lokale Modus ist wie
bisher keine Sicherheitsgrenze (Daten im Browser, per Entwicklerwerkzeug änderbar) – das gilt auch für Kapazität und ist
so gewollt (ADR-0003).

### Befunde

| Nr. | Datei:Zeile | Schweregrad | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| SEC-01 | `0006:39`, `0006:116` | Hinweis | `for update` ist die stärkste Zeilensperre und kollidiert auch mit `FOR KEY SHARE`, das jede FK-Prüfung auf die Profilzeile nimmt. Folge: eigene parallele `request_booking` (FK `requester_id`, 0003:219), `save_venue` (FK `operator_id`) und Änderungen des Anzeigenamens derselben Person warten, bis Beitritt/Erstellen fertig ist. Nur dieselbe Person betroffen, kein Deadlock, kurze Wartezeit. | `for no key update` genügt: sperrt sich selbst gegenseitig (Q2 bleibt erfüllt), blockiert aber keine FK-Prüfungen. |
| SEC-02 | `0006:39`, `0006:116` | Hinweis | `perform … for update` prüft nicht, ob eine Zeile gesperrt wurde. Wird das Profil zwischen `require_profile()` und der Sperre gelöscht (Kontolöschung parallel), läuft die Funktion weiter und endet im Insert mit einer FK-Verletzung, die `translateEventError` nur als „Das hat nicht geklappt …“ zeigt. Sollte eine künftige Änderung (z. B. `force row level security` oder anderer Eigentümer) die Zeile unsichtbar machen, entfiele die Q2-Sperre still. | Direkt danach `if not found then raise exception 'PROFILE_MISSING' using errcode = 'P0001'; end if;`. |
| SEC-03 | `0006:10–11` (Kommentar), `0006:38–39` | Hinweis | Q2 hängt an READ COMMITTED. Unter REPEATABLE READ entstünde der Snapshot schon bei `require_profile()` vor der Sperre; der zweite Aufruf sähe die Teilnahme des ersten nicht, beide Beitritte gingen durch. PostgREST/Supabase nutzt READ COMMITTED, ein Client kann das über die Data API nicht ändern; Risiko nur bei manueller Ausführung oder geänderter Datenbankeinstellung. | Annahme im Kopfkommentar nennen; M1 mit Standardeinstellung ausführen. Optional zusätzlich in `docs/architecture.md` (ADR-0006) festhalten. |
| SEC-04 | `0006:139–149` vor Insert `0006:151` | Hinweis | Die Überschneidungsprüfung läuft vor den Constraints. Bei `p_ends_at <= p_starts_at` oder Dauer über 12 Stunden kann ein bestehendes Treffen „überschneiden“ und der Aufruf meldet EVENT_OVERLAP statt INVALID_INPUT (`events_end_after_start`, `events_max_duration`). Keine Sicherheitslücke (es wird nichts gespeichert), nur irreführender Code; die Oberfläche prüft das vorher (`event-creation`), betroffen sind nur direkte API-Aufrufe. | Bedingung um `and p_ends_at > p_starts_at` ergänzen oder den Block hinter den Insert des Treffens (vor die Organisator-Teilnahme) setzen; die Ausnahme rollt den Insert zurück. |
| SEC-05 | `docs/architecture.md:173` (RPC-Tabelle) | Hinweis | Architektur nennt für `join_event` nur die Sperre der `events`-Zeile und keinen Code EVENT_OVERLAP; `create_event` ebenso ohne Profilsperre/EVENT_OVERLAP. | Architekt/Abgleich (`sync`) zieht Sperrreihenfolge und Fehlercode nach. |
| SEC-06 | – (künftige Änderungen) | Hinweis | Die Regel gilt nur, weil Zeiten eines Treffens nach dem Anlegen unveränderlich sind und Absagen endgültig ist. Ein künftiges „Treffen bearbeiten“ (Diagramm design-25) oder ein Wiederaufnehmen abgesagter Treffen würde die Prüfung umgehen; ebenso Seed-Daten bzw. `service_role` (gewollt, keine Bereinigung laut AK7). | In der Spec von „Treffen bearbeiten“ als Pflichtprüfung für alle Teilnehmenden vermerken. |

Blockierende Befunde: keine.

### Negative Testfälle (Ergänzung zu M1, M2)

Vorbedingung: Test-Datenbank mit 0001–0006; Personen P und Q; Treffen A 17–19 (P dabei), B 18–20, C 19–21 am selben
künftigen Tag. Aufrufe per `supabase-js` mit dem JWT der genannten Person bzw. in psql mit gesetztem `request.jwt.claims`.

| Nr. | Vorbedingung | Schritte oder Abfrage | Erwartetes Ergebnis |
| --- | --- | --- | --- |
| N1 | P in A | `rpc('join_event', { p_event_id: B })` | `EVENT_OVERLAP`, keine Zeile, `participant_count` von B unverändert |
| N2 | P in A | `rpc('join_event', { p_event_id: A })` erneut | kein Fehler, A unverändert (Idempotenz) |
| N3 | P in A, A abgesagt | `join_event(B)` | angenommen |
| N4 | B ausgebucht, P in A | `join_event(B)` | `EVENT_FULL` (Vorrang der bisherigen Gründe) |
| N5 | P in A | `create_event` 18:30–19:30 mit gültigen Daten; danach 19:00–21:00 | erst `EVENT_OVERLAP` und keine neue Zeile in `events`, dann angenommen |
| N6 | P in A | `create_event` mit `p_ends_at: null` | `INVALID_INPUT` (nicht EVENT_OVERLAP, nicht interner Fehler) |
| N7 | ohne Anmeldung (anon key) | `join_event(B)`, `create_event(...)` | `permission denied`, nichts gespeichert |
| N8 | Datenbank-Konsole | `select p.oid::regprocedure, p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) from pg_proc p where proname in ('join_event','create_event')`; `has_function_privilege('anon', 'public.join_event(uuid)', 'execute')` | je genau eine Funktion, `prosecdef = true`, `proconfig = {search_path=""}`, Eigentümer `postgres`; `anon` ohne Recht |
| N9 | Sitzung 1: `begin; select join_event(A)` als P (offen lassen) | Sitzung 2 als P: `select join_event(B)` → wartet; Sitzung 1 `commit` | Sitzung 2 endet mit `EVENT_OVERLAP` (= M1) |
| N10 | wie N9, aber Sitzung 2 als Q | `join_event(B)` | läuft ohne Warten durch (Sperre nur je Person) |

### Urteil

Keine blockierenden Befunde. Migration 0006 ersetzt `join_event` und `create_event` ohne Verlust: alle bisherigen
Prüfungen, Fehlercodes, Rückgaben, `security definer`, leerer `search_path` und die Rechte (nur `authenticated`, exakte
Signaturen) bleiben. Die neue Profilsperre steht vor der Eventsperre; da keine andere Funktion in umgekehrter Reihenfolge
sperrt, entsteht keine Deadlock-Gefahr, und Q2 ist unter READ COMMITTED erfüllt. Die Meldung `EVENT_OVERLAP` verrät
keine fremden Daten. Empfohlen vor dem Anwenden: SEC-02 (Prüfung `if not found`) und SEC-01 (`for no key update`);
SEC-03 bis SEC-06 sind Hinweise. Die Migration ist nicht gegen eine Datenbank gelaufen; M1, M2 und N1–N10 sind offen.

Mensch muss diesen Code selbst lesen: `supabase/migrations/0006_no_overlapping_participation.sql` (vollständig,
insbesondere Zeilen 38–39, 52–73, 115–116, 138–149 und die Rechte 181–189), `src/lib/data/supabase-error-translation.ts`
(`EVENT_OVERLAP`), `src/lib/data/local-event-repository.ts` (`joinEvent`, `createEvent`, `requireNoOverlap`),
`src/lib/events/time-overlap.ts`.

Freigabe

## Nachtrag (Orchestrator, 08.12.2026)
- SEC-01 bis SEC-04 in Migration 0006 umgesetzt (56ba17a): `for no key update`, `PROFILE_MISSING` bei fehlender Profilzeile, Annahme READ COMMITTED im Kopfkommentar, Überschneidungsprüfung in `create_event` nur bei gültigem Zeitraum.
- SEC-05 im Doku-Abgleich, SEC-06 als technische Schuld (künftiges „Treffen bearbeiten“ / Wiederaufnahme muss die Regel prüfen).
- Migration weiter nicht gegen eine Datenbank ausgeführt; M1, M2 und N1–N10 offen. **Ein Mensch muss 0006 selbst lesen.**
