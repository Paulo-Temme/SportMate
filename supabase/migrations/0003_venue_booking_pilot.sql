-- =====================================================================================
-- SportMate · Migration 0003 · Sportstätten-Buchungspilot (E-7/E-8: F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50)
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
-- F-42: Rolle "Betreiber" im Profil (nur per RPC set_operator_role änderbar)
-- -------------------------------------------------------------------------------------
alter table public.profiles add column is_operator boolean not null default false;

comment on column public.profiles.is_operator is
  'Rolle Betreiber (F-42). Schaltet das Anlegen von Hallen frei; Rechte an einer Halle hängen an venues.operator_id.';

-- -------------------------------------------------------------------------------------
-- F-43: Tabelle venues (Hallen). Wertelisten und Grenzen wie src/lib/venues/venue-model.ts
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
  'Hallen des Buchungspilots (F-43). Öffentlich lesbar; Schreiben nur per save_venue.';

create index venues_operator_idx on public.venues (operator_id);

-- -------------------------------------------------------------------------------------
-- F-43: buchbare Zeitfenster je Wochentag (ISO: 1 = Montag), Berliner Wanduhrzeit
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
-- RLS und Tabellenrechte (F-43)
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
-- RPC set_operator_role: eigene Rolle "Betreiber" schalten (F-42)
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
-- RPC save_venue: Halle anlegen (p_venue_id NULL) oder eigene Halle ändern (F-43)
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
-- Ausführungsrechte (F-43)
-- -------------------------------------------------------------------------------------
revoke all on function public.set_operator_role(boolean) from public, anon, authenticated;
revoke all on function public.save_venue(uuid, text, text, double precision, double precision, text[],
  integer, integer, text, text, jsonb) from public, anon, authenticated;

grant execute on function public.set_operator_role(boolean) to authenticated;
grant execute on function public.save_venue(uuid, text, text, double precision, double precision, text[],
  integer, integer, text, text, jsonb) to authenticated;

-- -------------------------------------------------------------------------------------
-- F-33/F-34: Tabelle booking_requests (Anfragen und Buchungen)
-- Personendaten nur der verantwortlichen Person (NFR-7). Status-Übergänge nur per RPC.
-- -------------------------------------------------------------------------------------
create table public.booking_requests (
  id                uuid primary key default gen_random_uuid(),
  venue_id          uuid not null references public.venues (id) on delete cascade,
  requester_id      uuid not null references public.profiles (id) on delete cascade,
  sport             text not null
                    constraint booking_requests_sport_allowed
                    check (sport in ('Fußball', 'Volleyball', 'Badminton', 'Basketball', 'Laufen', 'Tischtennis')),
  starts_at         timestamptz not null,
  ends_at           timestamptz not null,
  group_size        smallint not null
                    constraint booking_requests_group_size_range check (group_size between 1 and 200),
  responsible_name  text not null
                    constraint booking_requests_responsible_name_length
                    check (char_length(btrim(responsible_name)) between 2 and 60),
  contact           text not null
                    constraint booking_requests_contact_length check (char_length(btrim(contact)) between 5 and 120),
  -- Beim Absenden gezeigter Richtpreis (F-34); serverseitig neu berechnet.
  guide_price_cents integer not null
                    constraint booking_requests_guide_price_positive check (guide_price_cents >= 0),
  -- Zeitpunkt, zu dem das Häkchen "Hallenregeln und Stornobedingungen gelesen" bestätigt wurde (F-34).
  rules_accepted_at timestamptz not null,
  status            text not null default 'requested'
                    constraint booking_requests_status_allowed
                    check (status in ('requested', 'confirmed', 'declined', 'cancelled')),
  decided_at        timestamptz,
  cancelled_at      timestamptz,
  created_at        timestamptz not null default now(),

  constraint booking_requests_end_after_start check (ends_at > starts_at)
);

comment on table public.booking_requests is
  'Hallenanfragen (F-33). requested ist keine Buchung (FB-24); verbindlich erst confirmed (F-35).';

create index booking_requests_venue_idx     on public.booking_requests (venue_id, starts_at);
create index booking_requests_requester_idx on public.booking_requests (requester_id);

-- -------------------------------------------------------------------------------------
-- Interne Hilfsfunktion: liegt eine Zeitspanne in einem Zeitfenster der Halle?
-- Berliner Wanduhrzeit, Beginn und Ende am selben Kalendertag (wie fitsOpeningHours in TS).
-- -------------------------------------------------------------------------------------
create function private.fits_opening_hours(p_venue_id uuid, p_starts_at timestamptz, p_ends_at timestamptz)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (p_starts_at at time zone 'Europe/Berlin')::date = (p_ends_at at time zone 'Europe/Berlin')::date
     and exists (
       select 1
         from public.venue_opening_hours h
        where h.venue_id = p_venue_id
          and h.weekday = extract(isodow from p_starts_at at time zone 'Europe/Berlin')
          and h.opens_at <= (p_starts_at at time zone 'Europe/Berlin')::time
          and h.closes_at >= (p_ends_at at time zone 'Europe/Berlin')::time
     );
$$;

revoke all on function private.fits_opening_hours(uuid, timestamptz, timestamptz) from public, anon, authenticated;

-- -------------------------------------------------------------------------------------
-- RLS booking_requests: anfragende Person sieht eigene, Betreiber sieht Anfragen zu eigenen Hallen.
-- Alle anderen sehen nur Zeitspannen bestätigter Buchungen über list_venue_occupancy (F-49).
-- -------------------------------------------------------------------------------------
alter table public.booking_requests enable row level security;

create policy booking_requests_select_involved on public.booking_requests
  for select to authenticated
  using (
    requester_id = (select auth.uid())
    or exists (select 1 from public.venues v
                where v.id = booking_requests.venue_id and v.operator_id = (select auth.uid()))
  );

revoke all on public.booking_requests from public, anon, authenticated;
grant select on public.booking_requests to authenticated;

-- -------------------------------------------------------------------------------------
-- RPC request_booking: Halle anfragen (F-33, F-34)
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, VENUE_NOT_FOUND, RULES_NOT_ACCEPTED, START_IN_PAST,
--         SPORT_NOT_OFFERED, OUTSIDE_OPENING_HOURS,
--         INVALID_INPUT (detail = Constraint oder booking_requests_group_size_capacity)
-- -------------------------------------------------------------------------------------
create function public.request_booking(
  p_venue_id         uuid,
  p_sport            text,
  p_starts_at        timestamptz,
  p_ends_at          timestamptz,
  p_group_size       integer,
  p_responsible_name text,
  p_contact          text,
  p_rules_accepted   boolean
)
returns public.booking_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id    uuid := private.require_profile();
  v_venue      public.venues;
  v_request    public.booking_requests;
  v_constraint text;
begin
  select * into v_venue from public.venues where id = p_venue_id;
  if not found then
    raise exception 'VENUE_NOT_FOUND' using errcode = 'P0001';
  end if;
  if p_starts_at is null or p_starts_at <= clock_timestamp() then
    raise exception 'START_IN_PAST' using errcode = 'P0001';
  end if;
  if p_ends_at is null or p_ends_at <= p_starts_at then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'booking_requests_end_after_start';
  end if;
  if not private.fits_opening_hours(p_venue_id, p_starts_at, p_ends_at) then
    raise exception 'OUTSIDE_OPENING_HOURS' using errcode = 'P0001';
  end if;
  if p_sport is null or not (p_sport = any (v_venue.sports)) then
    raise exception 'SPORT_NOT_OFFERED' using errcode = 'P0001';
  end if;
  if p_group_size is null or p_group_size > v_venue.capacity then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'booking_requests_group_size_capacity';
  end if;
  if p_rules_accepted is distinct from true then
    raise exception 'RULES_NOT_ACCEPTED' using errcode = 'P0001';
  end if;

  begin
    insert into public.booking_requests (
      venue_id, requester_id, sport, starts_at, ends_at, group_size, responsible_name, contact,
      guide_price_cents, rules_accepted_at
    ) values (
      p_venue_id, v_user_id, p_sport, p_starts_at, p_ends_at, p_group_size, btrim(p_responsible_name),
      btrim(p_contact),
      round(v_venue.price_per_hour_cents * extract(epoch from (p_ends_at - p_starts_at)) / 3600)::integer,
      clock_timestamp()
    )
    returning * into v_request;
  exception
    when check_violation or not_null_violation then
      get stacked diagnostics v_constraint = constraint_name;
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = coalesce(nullif(v_constraint, ''), 'not_null');
    when numeric_value_out_of_range then
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'numeric_range';
  end;

  return v_request;
end;
$$;

revoke all on function public.request_booking(uuid, text, timestamptz, timestamptz, integer, text, text, boolean)
  from public, anon, authenticated;
grant execute on function public.request_booking(uuid, text, timestamptz, timestamptz, integer, text, text, boolean)
  to authenticated;

-- -------------------------------------------------------------------------------------
-- F-35 / NFR-6: keine zwei überlappenden Bestätigungen je Halle (ADR-0012, drittes Netz)
-- Halboffene Zeitspannen [Beginn, Ende): 18–20 und 20–22 sind erlaubt.
-- btree_gist liefert den Gleichheitsoperator für uuid im GiST-Index.
-- -------------------------------------------------------------------------------------
create extension if not exists btree_gist with schema extensions;

alter table public.booking_requests
  add constraint booking_requests_no_double_confirmation
  exclude using gist (venue_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
  where (status = 'confirmed');

-- -------------------------------------------------------------------------------------
-- RPC decide_booking_request: Betreiber bestätigt ('confirm') oder lehnt ab ('decline') (F-35)
-- Sperrt die Hallenzeile: gleichzeitige Bestätigungen derselben Halle laufen nacheinander.
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, REQUEST_NOT_FOUND, NOT_VENUE_OPERATOR, REQUEST_DECIDED,
--         BOOKING_STARTED, BOOKING_CONFLICT, INVALID_INPUT (detail = decision)
-- -------------------------------------------------------------------------------------
create function public.decide_booking_request(p_request_id uuid, p_decision text)
returns public.booking_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
  v_request public.booking_requests;
  v_venue   public.venues;
begin
  if p_decision is null or p_decision not in ('confirm', 'decline') then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'decision';
  end if;
  select * into v_request from public.booking_requests where id = p_request_id;
  if not found then
    raise exception 'REQUEST_NOT_FOUND' using errcode = 'P0001';
  end if;
  select * into v_venue from public.venues where id = v_request.venue_id for update;
  if v_venue.operator_id is distinct from v_user_id then
    raise exception 'NOT_VENUE_OPERATOR' using errcode = 'P0001';
  end if;
  -- Nach der Sperre neu lesen: eine parallele Entscheidung kann den Status geändert haben.
  select * into v_request from public.booking_requests where id = p_request_id for update;
  if v_request.status <> 'requested' then
    raise exception 'REQUEST_DECIDED' using errcode = 'P0001';
  end if;

  if p_decision = 'decline' then
    update public.booking_requests
       set status = 'declined', decided_at = clock_timestamp()
     where id = p_request_id
    returning * into v_request;
    return v_request;
  end if;

  if v_request.starts_at <= clock_timestamp() then
    raise exception 'BOOKING_STARTED' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.booking_requests other
     where other.venue_id = v_request.venue_id
       and other.id <> v_request.id
       and other.status = 'confirmed'
       and other.starts_at < v_request.ends_at
       and v_request.starts_at < other.ends_at
  ) then
    raise exception 'BOOKING_CONFLICT' using errcode = 'P0001';
  end if;

  begin
    update public.booking_requests
       set status = 'confirmed', decided_at = clock_timestamp()
     where id = p_request_id
    returning * into v_request;
  exception
    when exclusion_violation then
      raise exception 'BOOKING_CONFLICT' using errcode = 'P0001';
  end;
  return v_request;
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC cancel_booking_request: anfragende Person storniert vor Beginn (F-40, SM-R19, SM-R29)
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, REQUEST_NOT_FOUND, NOT_REQUESTER, REQUEST_CLOSED, BOOKING_STARTED
-- Setzt events.booking_id gekoppelter Treffen zurück (F-50).
-- -------------------------------------------------------------------------------------
create function public.cancel_booking_request(p_request_id uuid)
returns public.booking_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
  v_request public.booking_requests;
begin
  select * into v_request from public.booking_requests where id = p_request_id for update;
  if not found then
    raise exception 'REQUEST_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_request.requester_id is distinct from v_user_id then
    raise exception 'NOT_REQUESTER' using errcode = 'P0001';
  end if;
  if v_request.status in ('declined', 'cancelled') then
    raise exception 'REQUEST_CLOSED' using errcode = 'P0001';
  end if;
  if v_request.starts_at <= clock_timestamp() then
    raise exception 'BOOKING_STARTED' using errcode = 'P0001';
  end if;

  update public.booking_requests
     set status = 'cancelled', cancelled_at = clock_timestamp()
   where id = p_request_id
  returning * into v_request;
  -- Gekoppelte Treffen zeigen danach nicht mehr "Halle gebucht" (F-50 AK5). Spalte entsteht weiter unten (F-50).
  update public.events set booking_id = null, updated_at = clock_timestamp() where booking_id = p_request_id;
  return v_request;
end;
$$;

revoke all on function public.decide_booking_request(uuid, text) from public, anon, authenticated;
revoke all on function public.cancel_booking_request(uuid)       from public, anon, authenticated;
grant execute on function public.decide_booking_request(uuid, text) to authenticated;
grant execute on function public.cancel_booking_request(uuid)       to authenticated;

-- -------------------------------------------------------------------------------------
-- RPC list_venue_occupancy: öffentliche Belegung einer Halle (F-49, NFR-7)
-- Liefert NUR Zeitspannen bestätigter Buchungen, keine Personendaten. Auch für Gäste (anon).
-- Fehler: INVALID_INPUT (detail = occupancy_range), wenn der Zeitraum fehlt oder länger als 31 Tage ist.
-- -------------------------------------------------------------------------------------
create function public.list_venue_occupancy(p_venue_id uuid, p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, ends_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_from is null or p_to is null or p_to <= p_from or p_to - p_from > interval '31 days' then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'occupancy_range';
  end if;
  return query
    select b.starts_at, b.ends_at
      from public.booking_requests b
     where b.venue_id = p_venue_id
       and b.status = 'confirmed'
       and b.starts_at < p_to
       and p_from < b.ends_at
     order by b.starts_at;
end;
$$;

revoke all on function public.list_venue_occupancy(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.list_venue_occupancy(uuid, timestamptz, timestamptz) to anon, authenticated;

-- -------------------------------------------------------------------------------------
-- F-50: Treffen an eine bestätigte Hallenbuchung koppeln
-- events.booking_id ist öffentlich lesbar (wie alle Treffen-Spalten); es verrät nur die Kennung der Buchung.
-- -------------------------------------------------------------------------------------
alter table public.events
  add column booking_id uuid references public.booking_requests (id) on delete set null;

create index events_booking_idx on public.events (booking_id) where booking_id is not null;

comment on column public.events.booking_id is
  'Gekoppelte, bestätigte Hallenbuchung (F-50). Wird beim Stornieren der Buchung auf NULL gesetzt.';

-- create_event bekommt den optionalen Parameter p_booking_id. Die alte Signatur wird ersetzt;
-- Aufrufe ohne p_booking_id verhalten sich wie bisher (Standardwert NULL).
-- Zusätzliche Fehler: BOOKING_NOT_FOUND, BOOKING_NOT_OWN, BOOKING_NOT_CONFIRMED, EVENT_OUTSIDE_BOOKING
drop function public.create_event(text, text, text, double precision, double precision,
  timestamptz, timestamptz, integer, integer, text, text, text, text, integer, text);

create function public.create_event(
  p_sport            text,
  p_title            text,
  p_meeting_point    text,
  p_latitude         double precision,
  p_longitude        double precision,
  p_starts_at        timestamptz,
  p_ends_at          timestamptz,
  p_capacity         integer,
  p_min_participants integer default 2,
  p_level            text    default 'Alle Niveaus',
  p_age_group        text    default '',
  p_description      text    default '',
  p_location_name    text    default '',
  p_cost_cents       integer default 0,
  p_bring_along      text    default '',
  p_booking_id       uuid    default null
)
returns public.events
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id    uuid := private.require_profile();
  v_event      public.events;
  v_booking    public.booking_requests;
  v_constraint text;
begin
  if p_starts_at is null or p_starts_at <= clock_timestamp() then
    raise exception 'START_IN_PAST' using errcode = 'P0001';
  end if;

  if p_booking_id is not null then
    select * into v_booking from public.booking_requests where id = p_booking_id;
    if not found then
      raise exception 'BOOKING_NOT_FOUND' using errcode = 'P0001';
    end if;
    if v_booking.requester_id is distinct from v_user_id then
      raise exception 'BOOKING_NOT_OWN' using errcode = 'P0001';
    end if;
    if v_booking.status <> 'confirmed' then
      raise exception 'BOOKING_NOT_CONFIRMED' using errcode = 'P0001';
    end if;
    if p_ends_at is null or p_starts_at < v_booking.starts_at or p_ends_at > v_booking.ends_at then
      raise exception 'EVENT_OUTSIDE_BOOKING' using errcode = 'P0001';
    end if;
  end if;

  begin
    insert into public.events (
      organizer_id, sport, title, meeting_point, latitude, longitude, starts_at, ends_at,
      capacity, min_participants, level, age_group, description, location_name, cost_cents,
      bring_along, booking_id
    ) values (
      v_user_id, p_sport, btrim(p_title), btrim(p_meeting_point), p_latitude, p_longitude,
      p_starts_at, p_ends_at, p_capacity, coalesce(p_min_participants, 2),
      coalesce(p_level, 'Alle Niveaus'), coalesce(p_age_group, ''),
      btrim(coalesce(p_description, '')), btrim(coalesce(p_location_name, '')),
      coalesce(p_cost_cents, 0), btrim(coalesce(p_bring_along, '')), p_booking_id
    )
    returning * into v_event;
  exception
    when check_violation or not_null_violation then
      get stacked diagnostics v_constraint = constraint_name;
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = coalesce(nullif(v_constraint, ''), 'not_null');
    when numeric_value_out_of_range then
      raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'numeric_range';
  end;

  -- Organisator belegt den ersten Platz (Trigger erhöht participant_count).
  insert into public.participations (event_id, user_id) values (v_event.id, v_user_id);

  select * into v_event from public.events where id = v_event.id;
  return v_event;
end;
$$;

revoke all on function public.create_event(text, text, text, double precision, double precision,
  timestamptz, timestamptz, integer, integer, text, text, text, text, integer, text, uuid)
  from public, anon, authenticated;
grant execute on function public.create_event(text, text, text, double precision, double precision,
  timestamptz, timestamptz, integer, integer, text, text, text, text, integer, text, uuid)
  to authenticated;

commit;
