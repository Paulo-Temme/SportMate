# F-43 Fassung 2 (Ausstattung) – Sicherheitsprüfung

Rolle: security-reviewer · Datum: 08.12.2026 · Geprüft: Diff `cc7360a..ad3f4c0` (Branch `feature/F-43-ausstattung`)
Grundlage: `CLAUDE.md`, `docs/architecture.md` (Sicherheitskonzept), ADR-0007, ADR-0012, `specs/F-43/spec.md` (AK9–AK12).
Methode: Code gelesen und mit `save_venue` aus `0003_venue_booking_pilot.sql` Zeile für Zeile verglichen. Die Migration
wurde **nicht** gegen eine Datenbank ausgeführt (kein `supabase`-CLI, kein `psql`/Postgres lokal vorhanden). Aussagen zur
Laufzeit in Postgres sind aus dem Code abgeleitet; M3 (manuell) bleibt der eigentliche Nachweis.

## Ergebnis S1–S7

| Punkt | Ergebnis | Begründung |
| --- | --- | --- |
| S1 Row Level Security / Rechte | ok | Neue Spalte in `public.venues`; RLS bleibt aktiv, `venues_select_all` und Tabellen-Grant `select` (aus 0003) gelten auch für die neue Spalte. Kein neues INSERT/UPDATE-Recht. Schreiben weiter nur per `save_venue`. |
| S2 Schlüssel | ok | `git grep -i "service_role\|secret"` im Commit: nur der Hinweis in `supabase/README.md:72`. Keine Secrets im Diff. |
| S3 Eingaben | ok, Hinweise H2–H4 | Kernlogik prüft Länge 2–40, höchstens 20, Doppelte (`venue-validation.ts`); dieselben Grenzen als CHECK `venues_equipment_valid` in der Datenbank. |
| S4 Ausgaben | ok, Hinweis H5 | Ausstattung wird als React-Text gerendert (`{item}`, `aria-label` per Template-String, von React escaped). Kein `dangerouslySetInnerHTML` in `src`. Fehler geben nur den Constraint-Namen zurück, wie bisher. |
| S5 Gleichzeitigkeit | nicht betroffen | `for update` auf die Halle beim Ändern unverändert übernommen. |
| S6 Personenbezogene Daten | ok | Ausstattung ist Hallenbeschreibung, öffentlich lesbar wie `house_rules` (Spec AK12). Keine neuen Personendaten. |
| S7 Sitzung | nicht betroffen | Keine Änderung an Anmeldung, Weiterleitung oder Sitzung. |

## Vergleich `save_venue` 0003 → 0004

| Prüfpunkt | Ergebnis |
| --- | --- |
| `security definer`, `set search_path = ''` | unverändert vorhanden |
| Objekte schemaqualifiziert | ja (`public.venues`, `public.profiles`, `public.venue_opening_hours`, `private.require_profile`, `private.is_valid_equipment`) |
| Identität | nur aus `private.require_profile()` (`auth.uid()`), kein Identitätsparameter. `v_user_id` ist vor `v_equipment` deklariert, wird also zuerst ausgewertet → AUTH_REQUIRED/PROFILE_MISSING vor jeder Verarbeitung der Ausstattung |
| Betreiberrolle (ADR-0012) | `NOT_OPERATOR_ROLE`-Prüfung unverändert |
| Eigentum | `VENUE_NOT_FOUND`, `NOT_VENUE_OPERATOR` mit `for update` unverändert; UPDATE weiter nur `where id = p_venue_id` nach Eigentumsprüfung |
| Fehlercodes | unverändert; ungültige Ausstattung → `check_violation` → `INVALID_INPUT`, `detail = 'venues_equipment_valid'` (AK12) |
| NULL-Fälle | `p_equipment = NULL` → `'{}'` (unnest von NULL liefert keine Zeile, `coalesce`); NULL-Elemente bleiben erhalten und werden von der Prüfung abgelehnt → `INVALID_INPUT` |
| Alte Signatur | `drop function public.save_venue(uuid, text, text, double precision, double precision, text[], integer, integer, text, text, jsonb)` entspricht exakt der Signatur aus 0003 → keine verwaiste Überladung mit alten Rechten, keine Mehrdeutigkeit für PostgREST |
| Grants | `revoke all … from public, anon, authenticated` und `grant execute … to authenticated` für die neue Signatur (12 Parameter, `text[]` an 7. Stelle) – Typliste stimmt mit der Definition überein. Supabase-Standardrechte (anon) damit entzogen |
| SQL-Injection | keine dynamische SQL (`execute`/`format`) – nicht möglich |
| Transaktion | `begin; … commit;` – Drop und Neuanlage atomar |
| Bestehende Zeilen | `default '{}'` erfüllt die Prüfung (`cardinality 0`, `count(distinct) = count(*) = 0`) → `add column` scheitert nicht |
| Seed | Läuft als Eigentümer, Demohallen mit gültiger Ausstattung (5 bzw. 3 Punkte, 6–18 Zeichen, keine Doppelten), `is_demo` unverändert, keine Konten |

`private.is_valid_equipment`: liegt im Schema `private` (Usage für `public, anon, authenticated` in 0001 Zeile 31 entzogen, also
nicht über die Data API aufrufbar), `language sql immutable`, `set search_path = ''`, nur eingebaute Funktionen, kein
`security definer`, keine Tabellenzugriffe, keine Seiteneffekte → kein Rechteleck. `immutable` ist sachlich korrekt
(`btrim`, `lower`, `char_length`, `cardinality` sind unveränderlich).

## Befunde

Blockierend: keine. Wichtig (sollte): keine.

### H1 (Hinweis) – Kein ausdrückliches `revoke` auf `private.is_valid_equipment`
`supabase/migrations/0004_venue_equipment.sql:17–27`. Alle anderen Hilfsfunktionen in `private` erhalten ein
`revoke all on function … from public, anon, authenticated` (0001 Z. 201–202, 227; 0003 Z. 275). Hier fehlt es, die Funktion
behält damit das Standard-`EXECUTE` für `PUBLIC`. Praktisch harmlos: Schema-Usage ist entzogen, die Funktion ist rein und
liest keine Daten. Empfehlung für Einheitlichkeit: `revoke all on function private.is_valid_equipment(text[]) from public, anon, authenticated;`
ergänzen (der CHECK läuft innerhalb von `save_venue` als Eigentümer und braucht das Recht nicht).
Testfall: als `authenticated` `select private.is_valid_equipment('{}')` per SQL/RPC → abgelehnt (permission denied for schema private).

### H2 (Hinweis) – `btrim` entfernt nur Leerzeichen, JS `trim()` jeden Weißraum
`0004…sql:24–25, 66–69`. Der Browser trimmt vor dem Senden (`venue-row-mapping.ts:96`), ein direkter RPC-Aufruf einer
Betreiberin kann aber z. B. `E'\t\t'` oder geschützte Leerzeichen senden; `btrim` lässt sie stehen, `char_length = 2` →
gespeichert, auf der Hallenseite erscheint ein leerer Punkt. Betrifft nur die eigene Halle der Betreiberin, kein Rechteproblem;
dasselbe Muster gilt schon für `name`/`address` aus 0003. Kein Handlungsbedarf für diese Fassung.
Testfall: als Betreiberin `rpc('save_venue', … p_equipment: ['\t\t'])` → heute angenommen (dokumentiert, nicht blockierend).

### H3 (Hinweis) – Zeichenzählung und Kleinschreibung weichen zwischen TS und Postgres leicht ab
`venue-validation.ts:13–15, 26–28` vs. `0004…sql:25–26`. JS zählt UTF-16-Einheiten, `char_length` Codepunkte (ein Emoji: JS 2,
Postgres 1); `toLowerCase()` und `lower()` können bei Sonderfällen (z. B. ß/ẞ, je nach Kollation) verschieden sein. Die
Datenbank ist in beiden Richtungen höchstens strenger oder gleich streng wie nötig und lehnt mit `INVALID_INPUT` ab → sicher
(fail-safe), nur eine allgemeine Meldung statt Feldmeldung.

### H4 (Hinweis) – Aufbereitung der Ausstattung vor der Rollenprüfung
`0004…sql:66–69`. `v_equipment` (unnest + array_agg) wird im `declare` berechnet, also nach `require_profile`, aber vor
`NOT_OPERATOR_ROLE`. Jede angemeldete Person mit Profil kann ein großes Array senden, das einmal aggregiert wird, bevor
die Ablehnung erfolgt. Begrenzt durch die Anfragegröße von PostgREST, linearer Aufwand; kein Datenleck. Optional: Berechnung
nach der Rollenprüfung in den Rumpf verschieben.

### H5 (Hinweis) – `venues_equipment_valid` ohne Feldzuordnung in der Fehlerübersetzung
`src/lib/data/supabase-error-translation.ts:141–156`. Der neue Constraint fehlt in `venueConstraintFields`; die Oberfläche zeigt
dann „Bitte die Eingaben prüfen.“ statt der Meldung am Feld „Ausstattung“. Sicherheitlich korrekt (keine internen Details),
nur Bedienbarkeit. Zusätzlich für den tester: In M3 Schritt 4 liefern alle drei Fälle (Punktlänge, Höchstzahl, Doppelte)
denselben Namen `venues_equipment_valid`, nicht drei verschiedene – die erwartete Ausgabe in M3 entsprechend lesen.

## Negative Testfälle (für M3 / tester)
1. Als Gast (anon): `rpc('save_venue', …, p_equipment: ['Umkleiden'])` → abgelehnt (kein EXECUTE).
2. Als Gast und als angemeldetes Konto: `update venues set equipment = '{X}'` direkt → abgelehnt (kein UPDATE-Grant).
3. Angemeldet ohne Betreiberrolle: `rpc('save_venue', p_venue_id: null, …)` → `NOT_OPERATOR_ROLE`, nichts gespeichert.
4. Betreiber B: `rpc('save_venue', p_venue_id: <Halle von A>, p_equipment: ['Kletterwand'])` → `NOT_VENUE_OPERATOR`, Halle von A unverändert.
5. Betreiberin: `p_equipment: ['A']`, 21 Punkte, `['Umkleiden','umkleiden']`, `[NULL]` → je `INVALID_INPUT`, `details = 'venues_equipment_valid'`, nichts gespeichert (auch Zeitfenster unverändert).
6. Nach der Migration: Aufruf mit alter Signatur (ohne `p_equipment`) → PostgREST findet keine Funktion (alte Fassung gelöscht).
7. Eigener Punkt `<img src=x onerror=alert(1)>` speichern und Hallenseite öffnen → als Text angezeigt, kein Skript.

## Betriebshinweis (kein Sicherheitsbefund)
Nach dem Anwenden von 0004 schlägt bereits ausgerollter alter Code beim Speichern fehl (sendet kein `p_equipment`), bis der
neue Code ausgerollt ist. Reihenfolge laut Migrationskopf: Migration zuerst, dann Code zeitnah.

Mensch muss diesen Code selbst lesen:
- `supabase/migrations/0004_venue_equipment.sql`
- `supabase/seed.sql`
- `src/lib/data/venue-row-mapping.ts`
- `src/lib/data/local-venue-repository.ts`
- `src/lib/venues/venue-validation.ts`

Urteil: keine blockierenden und keine wichtigen Befunde, fünf Hinweise. Freigabe.
