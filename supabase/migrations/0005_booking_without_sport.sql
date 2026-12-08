-- 0005_booking_without_sport.sql
-- F-33 Fassung 2: Anfrage ohne Sportart, verantwortliche Person aus dem Konto.
-- BESONDERE VORSICHT: Datenbankschema und Personendaten – menschliches Review nötig.
--
-- 1. booking_requests.sport wird freiwillig (NULL erlaubt, sonst nur bekannte Sportarten).
-- 2. request_booking bekommt keine Parameter p_responsible_name und p_contact mehr. Name kommt aus
--    public.profiles.display_name, Kontakt aus auth.users.email des angemeldeten Kontos.
--    p_sport hat den Standardwert NULL; ist er gesetzt, muss die Halle die Sportart anbieten.
-- Rechte, Fehlercodes und alle anderen Prüfungen bleiben wie in 0003. Neuer Fehlercode: CONTACT_MISSING
-- (Konto ohne E-Mail-Adresse).

alter table public.booking_requests
  alter column sport drop not null;

alter table public.booking_requests
  drop constraint booking_requests_sport_allowed;

alter table public.booking_requests
  add constraint booking_requests_sport_allowed
  check (sport is null or sport in ('Fußball', 'Volleyball', 'Badminton', 'Basketball', 'Laufen', 'Tischtennis'));

drop function public.request_booking(uuid, text, timestamptz, timestamptz, integer, text, text, boolean);

-- -------------------------------------------------------------------------------------
-- RPC request_booking: Halle anfragen (F-33, F-34), neue Signatur
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, VENUE_NOT_FOUND, RULES_NOT_ACCEPTED, START_IN_PAST,
--         SPORT_NOT_OFFERED (nur wenn eine Sportart angegeben ist), OUTSIDE_OPENING_HOURS,
--         CONTACT_MISSING (Konto ohne E-Mail),
--         INVALID_INPUT (detail = Constraint oder booking_requests_group_size_capacity)
-- -------------------------------------------------------------------------------------
create function public.request_booking(
  p_venue_id         uuid,
  p_starts_at        timestamptz,
  p_ends_at          timestamptz,
  p_group_size       integer,
  p_rules_accepted   boolean,
  p_sport            text default null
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
  v_name       text;
  v_contact    text;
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
  if p_sport is not null and not (p_sport = any (v_venue.sports)) then
    raise exception 'SPORT_NOT_OFFERED' using errcode = 'P0001';
  end if;
  if p_group_size is null or p_group_size > v_venue.capacity then
    raise exception 'INVALID_INPUT' using errcode = 'P0001', detail = 'booking_requests_group_size_capacity';
  end if;
  if p_rules_accepted is distinct from true then
    raise exception 'RULES_NOT_ACCEPTED' using errcode = 'P0001';
  end if;

  select display_name into v_name from public.profiles where id = v_user_id;
  select email into v_contact from auth.users where id = v_user_id;
  if v_contact is null or btrim(v_contact) = '' then
    raise exception 'CONTACT_MISSING' using errcode = 'P0001';
  end if;

  begin
    insert into public.booking_requests (
      venue_id, requester_id, sport, starts_at, ends_at, group_size, responsible_name, contact,
      guide_price_cents, rules_accepted_at
    ) values (
      p_venue_id, v_user_id, p_sport, p_starts_at, p_ends_at, p_group_size, btrim(v_name),
      btrim(v_contact),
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

revoke all on function public.request_booking(uuid, timestamptz, timestamptz, integer, boolean, text)
  from public, anon, authenticated;
grant execute on function public.request_booking(uuid, timestamptz, timestamptz, integer, boolean, text)
  to authenticated;
