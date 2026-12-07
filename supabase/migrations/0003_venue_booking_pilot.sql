-- =====================================================================================
-- SportMate · Migration 0003 · Sportstätten-Buchungspilot (E-8: F-33 bis F-38)
--
-- BESONDERE VORSICHT: Schema/Rechte – menschliches Review nötig.
-- (CLAUDE.md "Besondere Vorsicht". Vor dem Anwenden von einem Menschen lesen lassen.)
--
-- Entwurf: architect/coder, 07.12.2026. Grundlage: docs/architecture.md (Erweiterung E-8),
-- ADR-0011 (Hochstufung), ADR-0012 (Doppelbestätigung, Betreiberrolle).
-- Zustand: NICHT gegen eine Datenbank ausgeführt. Der Orchestrator wendet sie an.
-- Reihenfolge: nach 0001 und 0002. Muss VOR dem Deployment des zugehörigen Codes laufen,
-- weil der Code events.booking_id liest.
--
-- Grundsätze wie in 0001: Lesen über RLS, Schreiben nur über RPC (security definer,
-- search_path = '', Identität nur aus auth.uid()), Fehler als stabiler Code.
-- =====================================================================================

begin;

-- -------------------------------------------------------------------------------------
-- F-36: Rolle "Betreiber" im Profil (nur per RPC set_operator_role änderbar)
-- -------------------------------------------------------------------------------------
alter table public.profiles add column is_operator boolean not null default false;

comment on column public.profiles.is_operator is
  'Rolle Betreiber (F-36). Schaltet das Anlegen von Hallen frei; Rechte an einer Halle hängen an venues.operator_id.';

-- -------------------------------------------------------------------------------------
-- F-36: Tabelle venues (Hallen). Wertelisten und Grenzen wie src/lib/venues/venue-model.ts
-- und src/lib/events/event-model.ts (ADR-0009).
-- -------------------------------------------------------------------------------------
create table public.venues (
  id                   uuid primary key default gen_random_uuid(),
  -- Betreiberkonto. NULL nur bei Testhallen aus dem Seed (wie ADR-0008).
  operator_id          uuid references public.profiles (id) on delete cascade,
  operator_name        text
                       constraint venues_operator_name_length
                       check (operator_name is null or char_length(btrim(operator_name)) between 2 and 40),
  is_demo              boolean not null default false,
  name                 text not null
                       constraint venues_name_length check (char_length(btrim(name)) between 3 and 80),
  address              text not null
                       constraint venues_address_length check (char_length(btrim(address)) between 5 and 200),
  latitude             double precision not null
                       constraint venues_latitude_range check (latitude between -90 and 90),
  longitude            double precision not null
                       constraint venues_longitude_range check (longitude between -180 and 180),
  sports               text[] not null
                       constraint venues_sports_allowed
                       check (cardinality(sports) between 1 and 6
                              and sports <@ array['Fußball', 'Volleyball', 'Badminton', 'Basketball',
                                                  'Laufen', 'Tischtennis']::text[]),
  capacity             smallint not null
                       constraint venues_capacity_range check (capacity between 2 and 200),
  price_per_hour_cents integer not null
                       constraint venues_price_range check (price_per_hour_cents between 0 and 50000),
  cancellation_terms   text not null
                       constraint venues_cancellation_terms_length
                       check (char_length(btrim(cancellation_terms)) between 10 and 500),
  house_rules          text not null default ''
                       constraint venues_house_rules_length check (char_length(house_rules) <= 500),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint venues_has_operator check (operator_id is not null or (is_demo and operator_name is not null))
);

comment on table public.venues is
  'Hallen des Buchungspilots (F-36). Öffentlich lesbar; Schreiben nur per save_venue.';

create index venues_operator_idx on public.venues (operator_id);

-- -------------------------------------------------------------------------------------
-- F-36: buchbare Zeitfenster je Wochentag (ISO: 1 = Montag), Berliner Wanduhrzeit
-- -------------------------------------------------------------------------------------
create table public.venue_opening_hours (
  venue_id  uuid not null references public.venues (id) on delete cascade,
  weekday   smallint not null constraint venue_opening_hours_weekday check (weekday between 1 and 7),
  opens_at  time not null,
  closes_at time not null,
  constraint venue_opening_hours_order check (closes_at > opens_at),
  primary key (venue_id, weekday, opens_at)
);

comment on table public.venue_opening_hours is
  'Zeitfenster einer Halle. Keine Überschneidung am selben Tag (geprüft in save_venue).';

-- -------------------------------------------------------------------------------------
-- RLS und Tabellenrechte (F-36)
-- -------------------------------------------------------------------------------------
alter table public.venues              enable row level security;
alter table public.venue_opening_hours enable row level security;

create policy venues_select_all on public.venues
  for select to anon, authenticated using (true);
create policy venue_opening_hours_select_all on public.venue_opening_hours
  for select to anon, authenticated using (true);

revoke all on public.venues, public.venue_opening_hours from public, anon, authenticated;
grant select on public.venues, public.venue_opening_hours to anon, authenticated;

-- -------------------------------------------------------------------------------------
-- RPC set_operator_role: eigene Rolle "Betreiber" schalten (F-36)
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING
-- -------------------------------------------------------------------------------------
create function public.set_operator_role(p_enabled boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
begin
  update public.profiles set is_operator = coalesce(p_enabled, false) where id = v_user_id;
  return coalesce(p_enabled, false);
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC save_venue: Halle anlegen (p_venue_id NULL) oder eigene Halle ändern (F-36)
-- Zeitfenster werden vollständig ersetzt. p_opening_hours: [{"weekday":1,"opens_at":"17:00","closes_at":"22:00"}]
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, NOT_OPERATOR_ROLE, VENUE_NOT_FOUND, NOT_VENUE_OPERATOR,
--         INVALID_INPUT (detail = Constraint oder venue_opening_hours_missing/_overlap/_format)
-- -------------------------------------------------------------------------------------
create function public.save_venue(
  p_venue_id             uuid,
  p_name                 text,
  p_address              text,
  p_latitude             double precision,
  p_longitude            double precision,
  p_sports               text[],
  p_capacity             integer,
  p_price_per_hour_cents integer,
  p_cancellation_terms   text,
  p_house_rules          text,
  p_opening_hours        jsonb
)
returns public.venues
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id    uuid := private.require_profile();
  v_venue      public.venues;
  v_constraint text;
begin
  if not exists (select 1 from public.profiles where id = v_user_id and is_operator) then
    raise exception 'NOT_OPERATOR_ROLE' using errcode = 'P0001';
  end if;
  if p_opening_hours is null or jsonb_typeof(p_opening_hours) <> 'array' or jsonb_array_length(p_opening_hours) = 0 then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'venue_opening_hours_missing';
  end if;

  if p_venue_id is not null then
    select * into v_venue from public.venues where id = p_venue_id for update;
    if not found then
      raise exception 'VENUE_NOT_FOUND' using errcode = 'P0001';
    end if;
    if v_venue.operator_id is distinct from v_user_id then
      raise exception 'NOT_VENUE_OPERATOR' using errcode = 'P0001';
    end if;
  end if;

  begin
    if p_venue_id is null then
      insert into public.venues (
        operator_id, name, address, latitude, longitude, sports, capacity, price_per_hour_cents,
        cancellation_terms, house_rules
      ) values (
        v_user_id, btrim(p_name), btrim(p_address), p_latitude, p_longitude, p_sports, p_capacity,
        p_price_per_hour_cents, btrim(p_cancellation_terms), btrim(coalesce(p_house_rules, ''))
      )
      returning * into v_venue;
    else
      update public.venues
         set name = btrim(p_name), address = btrim(p_address), latitude = p_latitude,
             longitude = p_longitude, sports = p_sports, capacity = p_capacity,
             price_per_hour_cents = p_price_per_hour_cents,
             cancellation_terms = btrim(p_cancellation_terms),
             house_rules = btrim(coalesce(p_house_rules, '')), updated_at = clock_timestamp()
       where id = p_venue_id
      returning * into v_venue;
      delete from public.venue_opening_hours where venue_id = p_venue_id;
    end if;

    insert into public.venue_opening_hours (venue_id, weekday, opens_at, closes_at)
    select v_venue.id, slot.weekday, slot.opens_at, slot.closes_at
      from jsonb_to_recordset(p_opening_hours) as slot(weekday smallint, opens_at time, closes_at time);
  exception
    when check_violation or not_null_violation then
      get stacked diagnostics v_constraint = constraint_name;
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = coalesce(nullif(v_constraint, ''), 'not_null');
    when unique_violation then
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'venue_opening_hours_overlap';
    when invalid_datetime_format or datetime_field_overflow or invalid_text_representation then
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'venue_opening_hours_format';
    when numeric_value_out_of_range then
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'numeric_range';
  end;

  -- Überschneidende Zeitfenster am selben Tag (halboffen: 17–19 und 19–22 sind erlaubt).
  if exists (
    select 1
      from public.venue_opening_hours a
      join public.venue_opening_hours b
        on a.venue_id = b.venue_id and a.weekday = b.weekday and a.opens_at < b.opens_at
     where a.venue_id = v_venue.id and b.opens_at < a.closes_at
  ) then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'venue_opening_hours_overlap';
  end if;

  return v_venue;
end;
$$;

-- -------------------------------------------------------------------------------------
-- Ausführungsrechte (F-36)
-- -------------------------------------------------------------------------------------
revoke all on function public.set_operator_role(boolean) from public, anon, authenticated;
revoke all on function public.save_venue(uuid, text, text, double precision, double precision, text[],
  integer, integer, text, text, jsonb) from public, anon, authenticated;

grant execute on function public.set_operator_role(boolean) to authenticated;
grant execute on function public.save_venue(uuid, text, text, double precision, double precision, text[],
  integer, integer, text, text, jsonb) to authenticated;

commit;
