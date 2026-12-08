-- =====================================================================================
-- SportMate · Migration 0004 · Ausstattung der Halle (F-43, Fassung 2, AK9–AK12, Ticket #7)
--
-- BESONDERE VORSICHT: Datenbankschema – menschliches Review nötig.
-- (CLAUDE.md "Besondere Vorsicht". Vor dem Anwenden von einem Menschen lesen lassen.)
--
-- Zustand: NICHT gegen eine Datenbank ausgeführt. Reihenfolge: nach 0003. Muss VOR dem Deployment des
-- zugehörigen Codes laufen (der Code sendet p_equipment).
-- Inhalt: Spalte venues.equipment mit Prüfung (Grenzen wie venueLimits in src/lib/venues/venue-model.ts, ADR-0009)
-- und save_venue mit zusätzlichem Parameter p_equipment. Rechte und Fehlercodes bleiben wie in 0003.
-- =====================================================================================

begin;

-- Prüfhilfe für die Spalte: höchstens 20 Punkte, je 2–40 Zeichen nach btrim, keine Doppelten ohne Rücksicht auf
-- Groß- und Kleinschreibung. Unveränderlich, damit sie in einer CHECK-Bedingung stehen darf.
create function private.is_valid_equipment(p_equipment text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_equipment is not null
     and coalesce(cardinality(p_equipment), 0) <= 20
     and not exists (select 1 from unnest(p_equipment) as item where item is null or char_length(btrim(item)) not between 2 and 40)
     and (select count(distinct lower(btrim(item))) = count(*) from unnest(p_equipment) as item);
$$;

revoke all on function private.is_valid_equipment(text[]) from public, anon, authenticated;

alter table public.venues
  add column equipment text[] not null default '{}'
  constraint venues_equipment_valid check (private.is_valid_equipment(equipment));

comment on column public.venues.equipment is
  'Ausstattung der Halle (F-43 AK9): feste Auswahl plus eigene Punkte, höchstens 20, je 2–40 Zeichen, ohne Doppelte.';

-- -------------------------------------------------------------------------------------
-- RPC save_venue mit p_equipment (ersetzt die Fassung aus 0003; sonst unverändert)
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, NOT_OPERATOR_ROLE, VENUE_NOT_FOUND, NOT_VENUE_OPERATOR,
--         INVALID_INPUT (detail = Constraint oder venue_opening_hours_missing/_overlap/_format)
-- -------------------------------------------------------------------------------------
drop function public.save_venue(uuid, text, text, double precision, double precision, text[],
  integer, integer, text, text, jsonb);

create function public.save_venue(
  p_venue_id             uuid,
  p_name                 text,
  p_address              text,
  p_latitude             double precision,
  p_longitude            double precision,
  p_sports               text[],
  p_equipment            text[],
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
  v_equipment  text[] := coalesce(
    (select array_agg(btrim(item) order by ord) from unnest(p_equipment) with ordinality as t(item, ord)),
    '{}'
  );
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
        operator_id, name, address, latitude, longitude, sports, equipment, capacity, price_per_hour_cents,
        cancellation_terms, house_rules
      ) values (
        v_user_id, btrim(p_name), btrim(p_address), p_latitude, p_longitude, p_sports, v_equipment, p_capacity,
        p_price_per_hour_cents, btrim(p_cancellation_terms), btrim(coalesce(p_house_rules, ''))
      )
      returning * into v_venue;
    else
      update public.venues
         set name = btrim(p_name), address = btrim(p_address), latitude = p_latitude,
             longitude = p_longitude, sports = p_sports, equipment = v_equipment, capacity = p_capacity,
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
-- Ausführungsrechte (wie 0003: nur angemeldete Konten)
-- -------------------------------------------------------------------------------------
revoke all on function public.save_venue(uuid, text, text, double precision, double precision, text[], text[],
  integer, integer, text, text, jsonb) from public, anon, authenticated;

grant execute on function public.save_venue(uuid, text, text, double precision, double precision, text[], text[],
  integer, integer, text, text, jsonb) to authenticated;

commit;
