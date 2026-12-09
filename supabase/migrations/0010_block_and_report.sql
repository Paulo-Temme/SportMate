-- =====================================================================================
-- SportMate · Migration 0010 · Teilnehmende melden und blockieren, Sperre ab 3 Meldungen (F-63, Issue #62)
--
-- BESONDERE VORSICHT: Datenbankschema, Rechte, Trigger auf participations/events – menschliches Review nötig.
--
-- Reihenfolge: nach 0009. Muss VOR dem Deployment des zugehörigen Codes laufen.
-- Inhalt:
--   1. profiles.banned_at: Zeitpunkt der automatischen Sperre. Kein Spaltenrecht zum Ändern für authenticated.
--   2. user_blocks (blocker_id, blocked_id): wer wen blockiert. Lesen nur eigene Zeilen (RLS), Schreiben nur per RPC.
--   3. user_reports: Meldungen. Kein Lesezugriff für Konten (nur Projektteam über das Dashboard), Schreiben nur per RPC.
--      Je meldende Person und gemeldete Person höchstens eine Meldung (unique).
--   4. Trigger private.enforce_participation_rules (BEFORE INSERT auf participations): gesperrte Konten → ACCOUNT_BANNED,
--      vom Organisator blockierte Personen → EVENT_BLOCKED. Gilt für join_event und create_event (Organisator-Teilnahme),
--      ohne diese Funktionen zu ersetzen.
--   5. Trigger private.enforce_organizer_not_banned (BEFORE INSERT auf events): gesperrte Konten → ACCOUNT_BANNED.
--   6. RPCs block_user, unblock_user, list_blocked_users, report_user (security definer, nur authenticated).
--      report_user verlangt ein gemeinsames Treffen (beide in participations desselben Treffens; der Organisator hat eine
--      Teilnahme) und sperrt ab 3 verschiedenen Meldenden automatisch (banned_at = now()).
-- Neue Fehlercodes: ACCOUNT_BANNED, EVENT_BLOCKED, CANNOT_BLOCK_SELF, CANNOT_REPORT_SELF, PROFILE_NOT_FOUND,
--   INVALID_REASON, DETAILS_TOO_LONG, NO_SHARED_EVENT, ALREADY_REPORTED.
-- Entsperren: nur das Projektteam im SQL Editor (update public.profiles set banned_at = null where id = ...).
-- =====================================================================================

begin;

alter table public.profiles add column if not exists banned_at timestamptz;
comment on column public.profiles.banned_at is
  'Automatische Sperre ab 3 Meldungen verschiedener Personen (F-63). Nur per report_user oder durch das Projektteam.';

create table public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);

create table public.user_reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_id uuid not null references public.profiles (id) on delete cascade,
  reason      text not null
              constraint user_reports_reason_allowed check (reason in ('no_show', 'behavior', 'spam', 'other')),
  details     text constraint user_reports_details_length check (details is null or char_length(details) <= 500),
  created_at  timestamptz not null default now(),
  constraint user_reports_once unique (reporter_id, reported_id),
  constraint user_reports_not_self check (reporter_id <> reported_id)
);

create index user_reports_reported_idx on public.user_reports (reported_id);

alter table public.user_blocks  enable row level security;
alter table public.user_reports enable row level security;

create policy user_blocks_select_own on public.user_blocks
  for select to authenticated using (blocker_id = (select auth.uid()));

revoke all on public.user_blocks, public.user_reports from public, anon, authenticated;
grant select on public.user_blocks to authenticated;

-- -------------------------------------------------------------------------------------
-- Trigger: Sperre und Blockierung bei jeder neuen Teilnahme prüfen
-- -------------------------------------------------------------------------------------
create function private.enforce_participation_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_organizer_id uuid;
begin
  if exists (select 1 from public.profiles where id = new.user_id and banned_at is not null) then
    raise exception 'ACCOUNT_BANNED' using errcode = 'P0001';
  end if;
  select organizer_id into v_organizer_id from public.events where id = new.event_id;
  if v_organizer_id is not null
     and exists (select 1 from public.user_blocks
                  where blocker_id = v_organizer_id and blocked_id = new.user_id) then
    raise exception 'EVENT_BLOCKED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger participations_enforce_rules
  before insert on public.participations
  for each row execute function private.enforce_participation_rules();

create function private.enforce_organizer_not_banned()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.organizer_id is not null
     and exists (select 1 from public.profiles where id = new.organizer_id and banned_at is not null) then
    raise exception 'ACCOUNT_BANNED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger events_enforce_organizer_not_banned
  before insert on public.events
  for each row execute function private.enforce_organizer_not_banned();

revoke all on function private.enforce_participation_rules()  from public, anon, authenticated;
revoke all on function private.enforce_organizer_not_banned() from public, anon, authenticated;

-- -------------------------------------------------------------------------------------
-- RPC block_user: Person blockieren und aus eigenen kommenden Treffen entfernen (idempotent)
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, CANNOT_BLOCK_SELF, PROFILE_NOT_FOUND
-- -------------------------------------------------------------------------------------
create function public.block_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
begin
  if p_user_id = v_user_id then
    raise exception 'CANNOT_BLOCK_SELF' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'PROFILE_NOT_FOUND' using errcode = 'P0001';
  end if;

  insert into public.user_blocks (blocker_id, blocked_id) values (v_user_id, p_user_id)
  on conflict do nothing;

  delete from public.participations pa
   using public.events e
   where e.id = pa.event_id
     and pa.user_id = p_user_id
     and e.organizer_id = v_user_id
     and e.status <> 'cancelled'
     and e.starts_at > clock_timestamp();
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC unblock_user: Blockierung aufheben
-- -------------------------------------------------------------------------------------
create function public.unblock_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
begin
  delete from public.user_blocks where blocker_id = v_user_id and blocked_id = p_user_id;
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC list_blocked_users: eigene Blockierungen mit Anzeigename, neueste zuerst
-- -------------------------------------------------------------------------------------
create function public.list_blocked_users()
returns table (user_id uuid, display_name text, blocked_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
begin
  return query
    select pr.id, pr.display_name, b.created_at
      from public.user_blocks b
      join public.profiles pr on pr.id = b.blocked_id
     where b.blocker_id = v_user_id
     order by b.created_at desc;
end;
$$;

-- -------------------------------------------------------------------------------------
-- RPC report_user: Person melden; ab 3 verschiedenen Meldenden automatische Sperre
-- Fehler: AUTH_REQUIRED, PROFILE_MISSING, CANNOT_REPORT_SELF, PROFILE_NOT_FOUND, INVALID_REASON, DETAILS_TOO_LONG,
--         NO_SHARED_EVENT, ALREADY_REPORTED
-- -------------------------------------------------------------------------------------
create function public.report_user(p_user_id uuid, p_reason text, p_details text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_profile();
  v_details text := nullif(btrim(coalesce(p_details, '')), '');
begin
  if p_user_id = v_user_id then
    raise exception 'CANNOT_REPORT_SELF' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'PROFILE_NOT_FOUND' using errcode = 'P0001';
  end if;
  if p_reason is null or p_reason not in ('no_show', 'behavior', 'spam', 'other') then
    raise exception 'INVALID_REASON' using errcode = 'P0001';
  end if;
  if v_details is not null and char_length(v_details) > 500 then
    raise exception 'DETAILS_TOO_LONG' using errcode = 'P0001';
  end if;
  if not exists (
    select 1
      from public.participations mine
      join public.participations theirs on theirs.event_id = mine.event_id
     where mine.user_id = v_user_id
       and theirs.user_id = p_user_id
  ) then
    raise exception 'NO_SHARED_EVENT' using errcode = 'P0001';
  end if;

  begin
    insert into public.user_reports (reporter_id, reported_id, reason, details)
    values (v_user_id, p_user_id, p_reason, v_details);
  exception when unique_violation then
    raise exception 'ALREADY_REPORTED' using errcode = 'P0001';
  end;

  if (select count(distinct reporter_id) from public.user_reports where reported_id = p_user_id) >= 3 then
    update public.profiles set banned_at = now() where id = p_user_id and banned_at is null;
  end if;
end;
$$;

revoke all on function public.block_user(uuid)               from public, anon, authenticated;
revoke all on function public.unblock_user(uuid)             from public, anon, authenticated;
revoke all on function public.list_blocked_users()           from public, anon, authenticated;
revoke all on function public.report_user(uuid, text, text)  from public, anon, authenticated;
grant execute on function public.block_user(uuid)              to authenticated;
grant execute on function public.unblock_user(uuid)            to authenticated;
grant execute on function public.list_blocked_users()          to authenticated;
grant execute on function public.report_user(uuid, text, text) to authenticated;

commit;
