-- =====================================================================================
-- SportMate · Migration 0007 · Eigene Sportart bei Treffen (F-51, AK7)
--
-- BESONDERE VORSICHT: Datenbankschema (Constraint auf public.events) – menschliches Review nötig.
-- (CLAUDE.md "Besondere Vorsicht". Vor dem Anwenden von einem Menschen lesen lassen.)
--
-- Zustand: NICHT gegen eine Datenbank ausgeführt. Reihenfolge: nach 0006. Der Code (Assistent mit „Andere Sportart“)
-- sollte erst nach dieser Migration ausgeliefert werden, sonst lehnt die Datenbank eigene Sportarten ab.
-- Inhalt: Der Constraint events_sport_allowed (nur die 6 festen Sportarten, 0001) wird ersetzt durch
--   sport = btrim(sport) and char_length(sport) between 2 and 30 (Länge wie customSportLimits und die Regel `sport` in
--   event-validation.ts; ohne Randleerzeichen, weil die App getrimmt übergibt; create_event trimmt p_sport nicht).
--   lock_timeout 5 s: bricht ab, statt andere Anfragen an events lange zu blockieren (add constraint prüft alle Zeilen).
--   Der Name bleibt, damit supabase-error-translation.ts (events_sport_allowed → Feld sport) unverändert gilt.
-- Nicht betroffen: venues.sports (venues_sports_allowed) und booking_requests.sport (booking_requests_sport_allowed)
--   behalten die 6 festen Sportarten. create_event (0006) prüft die Sportart nicht zusätzlich und bleibt unverändert;
--   die Oberfläche übergibt sie bereits normalisiert (getrimmt, feste Sportarten in fester Schreibweise).
-- Bestehende Zeilen: alle haben eine der 6 festen Sportarten (6–11 Zeichen) und erfüllen den neuen Constraint.
-- Rollback: Der alte Check aus 0001 scheitert, sobald eigene Sportarten gespeichert sind. Vorher diese Treffen auf eine feste
--   Sportart umstellen oder den alten Check mit `not valid` anlegen (prüft dann nur neue und geänderte Zeilen).
-- =====================================================================================

begin;

set local lock_timeout = '5s';

alter table public.events
  drop constraint events_sport_allowed;

alter table public.events
  add constraint events_sport_allowed
  check (sport = btrim(sport) and char_length(sport) between 2 and 30);

commit;
