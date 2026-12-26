# Supabase für SportMate

Schema, Rechte und Demodaten für den Betrieb mit Supabase. Ohne Supabase läuft die App im
lokalen Demo-Modus (Daten im Browser), siehe `docs/architecture.md` und ADR-0003.

> **Besondere Vorsicht:** Migrationen und Seed betreffen Rechte und Datenbankschema.
> Vor dem ersten Anwenden liest ein Mensch alle Dateien (CLAUDE.md, "Besondere Vorsicht").
> Stand 26.12.2026: Die Migrationen 0001 bis 0010 und der Seed laufen in einer lokalen Postgres-Testumgebung
> (PGlite mit nachgebauten Supabase-Rollen) fehlerfrei durch, Regeln und Rechte sind dort geprüft
> (`docs/testing/supabase-pruefung.md`). Auf der Live-Datenbank sind 0001 bis 0010 angewendet (Prüfabfrage unten, 26.12.2026);
> die Regeln zu BUG-11 sind dort korrigiert und der Seed ist neu eingespielt. Betreiberkonten gibt es dort noch keine.
> Offen ist das Lesen der Migrationen durch einen Menschen. Die Kopfkommentare in 0001, 0003, 0004 und 0006 bis 0008 nennen
> noch den Zustand vor dem Anwenden (REV-09, `docs/tech-debt.md`).

## Dateien

| Datei | Inhalt |
| --- | --- |
| `migrations/0001_initial_schema.sql` | Tabellen `profiles`, `events`, `participations`, Constraints, Indizes, Trigger, RLS, RPC-Funktionen |
| `migrations/0002_cost_limit.sql` | Kostenobergrenze von `events` auf 0–5000 Cent angeglichen |
| `migrations/0003_venue_booking_pilot.sql` | Sportstätten-Buchungspilot (Hallen, Buchungsanfragen, Betreiberrolle) |
| `migrations/0004_venue_equipment.sql` | Spalte `venues.equipment` (Ausstattung der Halle) und `save_venue` mit `p_equipment` |
| `migrations/0005_booking_without_sport.sql` | Buchungsanfrage ohne Pflicht-Sportart; Name und Kontakt kommen aus dem Konto |
| `migrations/0006_no_overlapping_participation.sql` | `join_event` und `create_event` verhindern Teilnahme an zeitlich überschneidenden Treffen (`EVENT_OVERLAP`) |
| `migrations/0007_custom_sport.sql` | Constraint `events_sport_allowed` ersetzt: eigene Sportart (2–30 Zeichen) erlaubt |
| `migrations/0008_venue_images.sql` | Hallenbilder: Tabelle `venue_images`, Bucket `venue-images`, Regeln für Hochladen und Löschen |
| `migrations/0009_profile_details.sql` | Profil mit Kurztext, Gegend, Altersgruppe und Sportarten |
| `migrations/0010_block_and_report.sql` | Blockieren, Melden, Sperre ab 3 Meldungen |
| `seed.sql` | Fiktive Demotreffen in Flensburg (Organisatoren ohne Konto, `is_demo = true`), Zeiten relativ zu `now()` |

## Einmalig: Projekt anlegen und Auth einstellen

1. Neues Supabase-Projekt anlegen (Region EU, z. B. Frankfurt).
2. **Authentication → Providers → Email:** aktiviert.
3. **Authentication → Sign In / Providers → "Confirm email": für die Demo AUS.**
   Begründung: In Nutzertests soll Registrieren sofort zur Anmeldung führen, ohne Postfach.
   Folge: E-Mail-Adressen sind nicht bestätigt. Vor einem echten Betrieb wieder einschalten (offen).
4. **Mindestlänge Passwort:** 8 Zeichen (Teamentscheidung vom 26.12.2026; Präsentation 3 schlug 12 vor).
   Derselbe Wert muss in der Validierung der Oberfläche stehen.
5. **Authentication → URL Configuration:** Site URL = Adresse der Vercel-Bereitstellung;
   Redirect URLs zusätzlich `http://localhost:3000/**` und die Vercel-Preview-Domain.
6. Anzeigename bei der Registrierung über `supabase.auth.signUp({ email, password, options: { data: { display_name } } })`
   übergeben. Der Trigger `on_auth_user_created` legt daraus das Profil an.

## Welche Migrationen fehlen auf der Datenbank?

Im SQL Editor ausführen. `true` heißt angewendet; die erste Zeile mit `false` ist die nächste Migration.

```sql
select '0001' as migration, to_regclass('public.events') is not null as angewendet
union all select '0002', exists (select 1 from pg_constraint where conname = 'events_cost_range' and pg_get_constraintdef(oid) like '%5000%')
union all select '0003', to_regclass('public.booking_requests') is not null
union all select '0004', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'venues' and column_name = 'equipment')
union all select '0005', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'booking_requests' and column_name = 'sport' and is_nullable = 'YES')
union all select '0006', exists (select 1 from pg_proc where proname = 'join_event' and prosrc like '%EVENT_OVERLAP%')
union all select '0007', exists (select 1 from pg_constraint where conname = 'events_sport_allowed' and pg_get_constraintdef(oid) like '%btrim%')
union all select '0008', to_regclass('public.venue_images') is not null
union all select '0009', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'bio')
union all select '0010', to_regclass('public.user_blocks') is not null
order by 1;
```

Schon angewendete Migrationen nicht noch einmal ausführen. Erst die Datenbank, dann den neuen Code bereitstellen.

## Schema und Seed anwenden

Reihenfolge immer: erst die Migrationen 0001 bis 0010 in Nummernfolge, dann der Seed (der Seed braucht `equipment` aus 0004).

### Variante A: SQL-Editor im Supabase-Dashboard (am einfachsten)

1. **SQL Editor → New query**, nacheinander den Inhalt von `migrations/0001_initial_schema.sql` bis
   `migrations/0010_block_and_report.sql` einfügen, je Datei **Run** (Nummernfolge einhalten).
2. Neue Abfrage, Inhalt von `seed.sql` einfügen, **Run**.
3. Der Seed ist wiederholbar: er löscht vorher alle Treffen mit `is_demo = true`.
   Vor einer Präsentation erneut ausführen, damit die Zeiten wieder in der Zukunft liegen.

### Variante B: `psql`

Verbindungszeichenkette aus **Project Settings → Database → Connection string** (Session-Modus)
in eine Umgebungsvariable der eigenen Shell legen, nicht ins Repo:

```sh
for f in supabase/migrations/*.sql; do
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$f" || break
done
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/seed.sql
```

### Variante C: Supabase CLI (optional, lokal mit Docker)

`supabase start` und `supabase db reset` wenden alle Dateien in `migrations/` an und danach `seed.sql`.
Hinweis: Die CLI erwartet Dateinamen `<Version>_<Name>.sql`; `0001` wird als Version gelesen.
Falls die CLI einen Zeitstempel verlangt, die Datei umbenennen und hier vermerken (offen, nicht geprüft).

## App verbinden

Die App liest öffentliche Werte aus Umgebungsvariablen (in Vercel und lokal in der eigenen,
nicht eingecheckten Env-Datei; Agenten lesen und schreiben keine `.env`-Dateien):

| Variable | Wert |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |

Umschaltung (`src/lib/data/data-services.ts`): Sind beide Variablen gesetzt, nutzt die App
Supabase, sonst den lokalen Demo-Modus. Für eine Präsentation ohne Netz die Variablen leer lassen.

Der `service_role`-Schlüssel wird von der App **nie** verwendet und gehört in keine
`NEXT_PUBLIC_`-Variable. Alle Rechte entstehen aus dem Nutzer-JWT und RLS.

## Prüfschritte nach dem Anwenden (manuell, Ergebnis im Protokoll vermerken)

1. **Seed sichtbar ohne Anmeldung:** In der App (mit Supabase-Variablen) erscheinen die Demotreffen auf der Karte.
2. **Profil-Trigger:** Neues Konto registrieren → in `public.profiles` steht eine Zeile mit dem Anzeigenamen.
3. **Direktes Schreiben gesperrt:** Im Browser mit anon key `supabase.from('events').insert({...})` → Fehler (keine Rechte).
4. **create_event:** Treffen anlegen → `participant_count = 1`, eigene Zeile in `participations`.
5. **Fehlercodes:** Beitritt zu "Streetball an der Exe" (voll) → Fehlermeldung `EVENT_FULL`.
6. **Letzter Platz parallel:** Im SQL-Editor zwei Sitzungen simulieren ist dort nicht möglich; mit `psql` in zwei Terminals:

```sql
-- Terminal 1 und 2 jeweils (mit zwei verschiedenen echten Konto-IDs aus auth.users):
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KONTO-ID>","role":"authenticated"}', true);
select participant_count, capacity from public.join_event('<EVENT-ID mit einem freien Platz>');
-- Terminal 1: noch NICHT committen. Terminal 2 führt join_event aus und wartet.
commit; -- in Terminal 1
-- Erwartung: Terminal 2 erhält danach EVENT_FULL.
```

Auf einem lokalen PostgreSQL ist der gleichzeitige Zugriff am 26.12.2026 geprüft (`docs/testing/supabase-pruefung.md`).
Ein automatischer Paralleltest im Repository fehlt (siehe `docs/architecture.md`, Risiken).

## Rechte im Überblick

| Tabelle | anon | authenticated |
| --- | --- | --- |
| `profiles` | lesen | lesen; in der eigenen Zeile `display_name`, `bio`, `home_area`, `age_group`, `sports` ändern |
| `events` | lesen | lesen; schreiben nur über RPC |
| `participations` | – | nur eigene Zeilen lesen; schreiben nur über RPC |
| `venues`, `venue_opening_hours` | lesen | lesen; schreiben nur über RPC |
| `booking_requests` | – | eigene Anfragen und Anfragen zu eigenen Hallen lesen; schreiben nur über RPC |
| `venue_images` | lesen | lesen; Bilder der eigenen Halle anlegen, sortieren und löschen |
| `user_blocks` | – | nur eigene Zeilen lesen; schreiben nur über RPC |
| `user_reports` | – | – (Meldungen liest nur das Projektteam im Dashboard) |

| RPC | Wer | Ergebnis |
| --- | --- | --- |
| `create_event(...)` | authenticated | neue `events`-Zeile |
| `join_event(p_event_id)` | authenticated | aktualisierte `events`-Zeile |
| `leave_event(p_event_id)` | authenticated | aktualisierte `events`-Zeile |
| `cancel_event(p_event_id)` | authenticated (nur Organisator) | aktualisierte `events`-Zeile |
| `list_event_participants(p_event_id)` | authenticated (nur Organisator/Teilnehmende) | Tabelle `user_id, display_name, is_organizer` |
| `save_venue(...)` | authenticated (Betreiberrolle, eigene Halle) | gespeicherte Halle |
| `request_booking(...)` | authenticated | neue Anfrage „Angefragt“ |
| `decide_booking_request(p_request_id, p_decision)` | authenticated (Betreiber der Halle) | bestätigte oder abgelehnte Anfrage |
| `cancel_booking_request(p_request_id)` | authenticated (anfragende Person) | stornierte Anfrage |
| `list_venue_occupancy(...)` | alle | Zeitspannen bestätigter Buchungen, ohne Namen |
| `block_user`, `unblock_user`, `list_blocked_users` | authenticated | eigene Blockierliste |
| `report_user(...)` | authenticated (nur bei gemeinsamem Treffen) | Meldung gespeichert, Sperre ab 3 Meldenden |
