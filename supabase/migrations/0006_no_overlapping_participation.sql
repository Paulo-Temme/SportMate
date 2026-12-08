-- =====================================================================================
-- SportMate · Migration 0006 · Keine Teilnahme an zeitlich überschneidenden Treffen (F-53, AK7, Ticket #17)
--
-- BESONDERE VORSICHT: Datenbank, RPCs join_event und create_event – menschliches Review nötig.
-- (CLAUDE.md "Besondere Vorsicht". Vor dem Anwenden von einem Menschen lesen lassen.)
--
-- Zustand: NICHT gegen eine Datenbank ausgeführt. Reihenfolge: nach 0005. Muss VOR dem Deployment des
-- zugehörigen Codes laufen (die Oberfläche erwartet den Fehlercode EVENT_OVERLAP).
-- Inhalt: join_event und create_event werden ersetzt (gleiche Signatur wie in 0001 bzw. 0003, daher create or replace).
--   1. Beide sperren zuerst die Profilzeile der Person (for no key update). Zwei gleichzeitige Aufrufe derselben Person
--      laufen dadurch nacheinander; der zweite sieht die Teilnahme des ersten (Q2).
--      for no key update statt for update: blockiert sich selbst untereinander, aber nicht die Fremdschlüsselprüfung
--      (Insert in participations/events) und nicht das Aktualisieren des Profils.
--      Annahme: Transaktionsisolation READ COMMITTED (Standard von PostgreSQL/Supabase). Nach dem Warten auf die
--      Sperre liest die folgende Abfrage den frischen Stand; unter REPEATABLE READ gälte das nicht.
--   2. Beide lehnen mit EVENT_OVERLAP ab, wenn die Person an einem nicht abgesagten anderen Treffen teilnimmt
--      (Organisation zählt, weil der Organisator eine Teilnahme hat), für das gilt:
--      starts_at < neues Ende und neuer Beginn < ends_at (halb offene Zeiträume, direkt anschließend ist erlaubt).
--      In join_event steht die Prüfung hinter allen bisherigen Prüfungen (Vorrang der bisherigen Gründe, idempotenter
--      Wiederbeitritt bleibt ohne Fehler).
-- Rechte (nur authenticated, security definer, search_path = '') und alle bisherigen Fehlercodes bleiben.
-- Neuer Fehlercode: EVENT_OVERLAP (ohne Titel, die Datenbank sendet keinen).
-- Bestehende Überschneidungen in der Datenbank bleiben unberührt (keine Bereinigung).
-- =====================================================================================

begin;

-- -------------------------------------------------------------------------------------
-- RPC join_event: an einem Treffen teilnehmen (idempotent), jetzt mit Überschneidungsprüfung
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, EVENT_NOT_FOUND, EVENT_CANCELLED, EVENT_STARTED, EVENT_FULL, EVENT_OVERLAP
-- -------------------------------------------------------------------------------------
create or replace function public.join_event(p_event_id uuid)
returns public.events
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
  v_event   public.events;
begin
  -- Profilzeile sperren: serialisiert alle Beitritte und Erstellungen derselben Person (F-53 Q2). FOUND stammt aus perform.
  perform 1 from public.profiles where id = v_user_id for no key update;
  if not found then
    raise exception 'PROFILE_MISSING' using errcode = 'P0001';
  end if;

  select * into v_event from public.events where id = p_event_id for update;
  if not found then
    raise exception 'EVENT_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_event.status = 'cancelled' then
    raise exception 'EVENT_CANCELLED' using errcode = 'P0001';
  end if;
  if v_event.starts_at <= clock_timestamp() then
    raise exception 'EVENT_STARTED' using errcode = 'P0001';
  end if;

  -- Bereits dabei: keine Änderung, aktueller Stand zurück.
  if exists (select 1 from public.participations
              where event_id = p_event_id and user_id = v_user_id) then
    return v_event;
  end if;

  if v_event.participant_count + v_event.external_participants >= v_event.capacity then
    raise exception 'EVENT_FULL' using errcode = 'P0001';
  end if;

  if exists (
    select 1
      from public.participations p
      join public.events e on e.id = p.event_id
     where p.user_id = v_user_id
       and e.id <> p_event_id
       and e.status <> 'cancelled'
       and e.starts_at < v_event.ends_at
       and v_event.starts_at < e.ends_at
  ) then
    raise exception 'EVENT_OVERLAP' using errcode = 'P0001';
  end if;

  insert into public.participations (event_id, user_id) values (p_event_id, v_user_id);

  select * into v_event from public.events where id = p_event_id;
  return v_event;
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC create_event: Treffen anlegen, jetzt mit Überschneidungsprüfung (Basis: Fassung aus 0003)
-- Zusätzlicher Fehler: EVENT_OVERLAP
-- -------------------------------------------------------------------------------------
create or replace function public.create_event(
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
  -- Profilzeile sperren: serialisiert alle Beitritte und Erstellungen derselben Person (F-53 Q2). FOUND stammt aus perform.
  perform 1 from public.profiles where id = v_user_id for no key update;
  if not found then
    raise exception 'PROFILE_MISSING' using errcode = 'P0001';
  end if;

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

  -- Nur bei gültigem Zeitraum prüfen (Ende fehlt oder liegt nicht nach dem Beginn): dann hat INVALID_INPUT des Inserts Vorrang.
  if p_ends_at > p_starts_at and exists (
    select 1
      from public.participations p
      join public.events e on e.id = p.event_id
     where p.user_id = v_user_id
       and e.status <> 'cancelled'
       and e.starts_at < p_ends_at
       and p_starts_at < e.ends_at
  ) then
    raise exception 'EVENT_OVERLAP' using errcode = 'P0001';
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

-- Rechte erneut setzen (create or replace behält sie, ausdrücklich zur Sicherheit).
revoke all on function public.join_event(uuid) from public, anon, authenticated;
grant execute on function public.join_event(uuid) to authenticated;

revoke all on function public.create_event(text, text, text, double precision, double precision,
  timestamptz, timestamptz, integer, integer, text, text, text, text, integer, text, uuid)
  from public, anon, authenticated;
grant execute on function public.create_event(text, text, text, double precision, double precision,
  timestamptz, timestamptz, integer, integer, text, text, text, text, integer, text, uuid)
  to authenticated;

commit;
