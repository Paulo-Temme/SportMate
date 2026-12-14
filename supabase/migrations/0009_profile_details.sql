-- =====================================================================================
-- SportMate · Migration 0009 · Profil erweitern (F-03, Issue #61)
--
-- BESONDERE VORSICHT: Datenbankschema und Spaltenrechte – menschliches Review nötig.
--
-- Reihenfolge: nach 0008. Muss VOR dem Deployment des zugehörigen Codes laufen (die Oberfläche liest die neuen Spalten).
-- Inhalt:
--   1. profiles bekommt bio (≤ 200 Zeichen), home_area (≤ 40), age_group (feste Liste) und sports (jsonb-Liste aus
--      {sport, level}, höchstens 6 Einträge). Alle Spalten sind optional; bestehende Profile bleiben gültig.
--   2. Angemeldete Konten dürfen diese Spalten ändern. Die RLS-Policy profiles_update_own (nur eigene Zeile) gilt weiter.
-- Lesen: profiles ist weiterhin öffentlich lesbar (Profil ohne E-Mail, F-03 AK3/AK8).
-- =====================================================================================

begin;

alter table public.profiles
  add column if not exists bio       text,
  add column if not exists home_area text,
  add column if not exists age_group text,
  add column if not exists sports    jsonb not null default '[]'::jsonb;

alter table public.profiles
  add constraint profiles_bio_length       check (bio is null or char_length(bio) <= 200),
  add constraint profiles_home_area_length check (home_area is null or char_length(home_area) <= 40),
  add constraint profiles_age_group_valid  check (age_group is null
                                                  or age_group in ('unter 20', '20–25', '26–35', '36–50', 'über 50')),
  add constraint profiles_sports_list      check (jsonb_typeof(sports) = 'array' and jsonb_array_length(sports) <= 6);

comment on column public.profiles.sports is
  'Sportarten mit Niveau als Liste [{"sport": "Volleyball", "level": "Anfänger"}]. Inhalt prüft die App (F-03).';

grant update (display_name, bio, home_area, age_group, sports) on public.profiles to authenticated;

commit;
