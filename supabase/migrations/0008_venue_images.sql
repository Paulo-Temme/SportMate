-- =====================================================================================
-- SportMate · Migration 0008 · Hallenbilder (F-61)
--
-- BESONDERE VORSICHT: Datenbankschema, Speicher und Rechte – Mensch liest selbst.
-- (CLAUDE.md "Besondere Vorsicht". Vor dem Anwenden von einem Menschen lesen lassen.)
--
-- Entwurf: coder, 09.12.2026. Zustand: NICHT gegen eine Datenbank ausgeführt.
-- Reihenfolge: nach 0001–0007. Muss VOR dem Deployment des zugehörigen Codes laufen
-- (src/lib/data/supabase-venue-image-repository.ts liest venue_images und den Bucket venue-images).
--
-- Inhalt:
--   1. Tabelle public.venue_images (Reihenfolge, Titelbild) mit RLS:
--      SELECT für alle (anon, authenticated); INSERT/UPDATE/DELETE nur, wenn auth.uid() Betreiber der Halle ist
--      (gleiche Prüfung wie booking_requests_select_involved in 0003: venues.operator_id = auth.uid()).
--   2. Trigger: höchstens 8 Bilder je Halle (Fehlercode TOO_MANY_IMAGES).
--   3. Storage-Bucket venue-images: öffentlich lesbar, 5 MB, nur JPEG/PNG/WebP.
--      Storage-Policies: Schreiben/Löschen nur im Ordner <venue_id>/ einer eigenen Halle; kein Überschreiben (kein UPDATE).
-- Grenzen wie src/lib/venues/venue-images.ts (venueImageLimits).
--
-- Offen (bewusst): Wird eine Halle gelöscht, löschen sich die Zeilen per Kaskade, die Dateien im Bucket bleiben
-- liegen (Storage kennt keine Fremdschlüssel). Hallen lassen sich derzeit nicht löschen (kein RPC), daher kein Aufräumjob.
-- =====================================================================================

begin;

-- -------------------------------------------------------------------------------------
-- 1. Tabelle venue_images
-- -------------------------------------------------------------------------------------
create table public.venue_images (
  id          uuid primary key default gen_random_uuid(),
  venue_id    uuid not null references public.venues (id) on delete cascade,
  -- Pfad im Bucket venue-images, immer unter dem Ordner der Halle: '<venue_id>/<datei>'.
  path        text not null unique
              constraint venue_images_path_in_venue_folder
              check (starts_with(path, venue_id::text || '/')
                     and char_length(path) <= 200
                     and position('..' in path) = 0),
  position    integer not null default 0
              constraint venue_images_position_range check (position between 0 and 100000),
  is_cover    boolean not null default false,
  created_at  timestamptz not null default now()
);

comment on table public.venue_images is
  'Bilder einer Halle (F-61). Öffentlich lesbar; ändern nur der Betreiber der Halle (RLS). Dateien im Bucket venue-images.';

create index venue_images_venue_idx on public.venue_images (venue_id, position);

-- Höchstens ein Titelbild je Halle (F-61 AK2). Ohne Titelbild gilt das erste nach position (Anzeigelogik).
create unique index venue_images_one_cover_idx on public.venue_images (venue_id) where is_cover;

-- -------------------------------------------------------------------------------------
-- 2. Höchstens 8 Bilder je Halle. Advisory-Lock je Halle, damit gleichzeitige Uploads die Grenze nicht überholen
--    (SELECT … FOR UPDATE auf venues ginge nicht: authenticated hat dort kein UPDATE-Recht).
-- -------------------------------------------------------------------------------------
create function private.check_venue_image_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('venue_images:' || new.venue_id::text, 0));
  if (select count(*) from public.venue_images where venue_id = new.venue_id) >= 8 then
    raise exception 'TOO_MANY_IMAGES' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function private.check_venue_image_limit() from public, anon, authenticated;

create trigger venue_images_limit
  before insert on public.venue_images
  for each row execute function private.check_venue_image_limit();

-- -------------------------------------------------------------------------------------
-- RLS und Tabellenrechte
-- -------------------------------------------------------------------------------------
alter table public.venue_images enable row level security;

create policy venue_images_select_all on public.venue_images
  for select to anon, authenticated using (true);

create policy venue_images_insert_operator on public.venue_images
  for insert to authenticated
  with check (
    exists (select 1 from public.venues v
             where v.id = venue_images.venue_id and v.operator_id = (select auth.uid()))
  );

create policy venue_images_update_operator on public.venue_images
  for update to authenticated
  using (
    exists (select 1 from public.venues v
             where v.id = venue_images.venue_id and v.operator_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.venues v
             where v.id = venue_images.venue_id and v.operator_id = (select auth.uid()))
  );

create policy venue_images_delete_operator on public.venue_images
  for delete to authenticated
  using (
    exists (select 1 from public.venues v
             where v.id = venue_images.venue_id and v.operator_id = (select auth.uid()))
  );

revoke all on public.venue_images from public, anon, authenticated;
grant select on public.venue_images to anon, authenticated;
-- Spaltenrechte: venue_id und path sind nach dem Anlegen unveränderlich (kein Umhängen in fremde Hallen/Ordner).
grant insert (venue_id, path, position, is_cover) on public.venue_images to authenticated;
grant update (position, is_cover) on public.venue_images to authenticated;
grant delete on public.venue_images to authenticated;

-- -------------------------------------------------------------------------------------
-- 3. Storage-Bucket venue-images (öffentlich lesbar über die öffentliche URL, Größen- und MIME-Grenze)
-- -------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('venue-images', 'venue-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Lesen: alle (der Bucket ist ohnehin öffentlich; die Policy erlaubt zusätzlich Auflisten und das Löschen per API,
-- das die Zeile vorher lesen muss).
create policy venue_images_objects_select_all on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'venue-images');

-- Hochladen nur in den Ordner einer eigenen Halle: erster Pfadteil = venues.id, venues.operator_id = auth.uid().
-- Vergleich als Text, damit ein ungültiger Ordnername keinen Cast-Fehler auslöst, sondern einfach nicht passt.
-- objects.name ausdrücklich qualifiziert: In der Unterabfrage würde name sonst als venues.name (Hallenname) gelesen (BUG-11).
create policy venue_images_objects_insert_operator on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'venue-images'
    and exists (select 1 from public.venues v
                 where v.id::text = (storage.foldername(objects.name))[1]
                   and v.operator_id = (select auth.uid()))
  );

-- Löschen nur im Ordner einer eigenen Halle. Kein UPDATE-Policy: Dateien werden nie überschrieben (upsert: false).
create policy venue_images_objects_delete_operator on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'venue-images'
    and exists (select 1 from public.venues v
                 where v.id::text = (storage.foldername(objects.name))[1]
                   and v.operator_id = (select auth.uid()))
  );

commit;
