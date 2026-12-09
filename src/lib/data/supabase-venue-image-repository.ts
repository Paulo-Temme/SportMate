// Hallenbilder über Supabase: Dateien im Storage-Bucket `venue-images` unter `<venue_id>/`, Reihenfolge und Titelbild in `venue_images` (F-61, Migration 0008).
import type { SupabaseClient } from '@supabase/supabase-js';
import { VenueError, venueAccessMessages } from '../venues/venue-error';
import {
  describeImageExtension,
  nextVenueImagePosition,
  sortVenueImages,
  validateVenueImageFile,
  venueImageMessages,
  type VenueImage,
} from '../venues/venue-images';
import type { VenueImageRepository } from './venue-image-repository';

/** Name des öffentlich lesbaren Buckets (Migration 0008). */
export const venueImageBucket = 'venue-images';

const imageColumns = 'id, venue_id, path, position, is_cover';
const loadFailedMessage = 'Die Bilder konnten nicht geladen werden. Bitte später erneut versuchen.';
const saveFailedMessage = 'Das Bild konnte nicht gespeichert werden. Bitte später erneut versuchen.';

type VenueImageRow = { id: string; venue_id: string; path: string; position: number; is_cover: boolean };
type FailureLike = { message: string; code?: string; statusCode?: string };

// Übersetzt Fehler aus Tabelle (RLS 42501, Trigger TOO_MANY_IMAGES) und Speicher (403/413/415) in Fachmeldungen.
function translateImageError(error: FailureLike): Error {
  if (error.message.includes('TOO_MANY_IMAGES')) return new VenueError(venueImageMessages.tooMany);
  if (error.code === '42501' || error.statusCode === '403' || error.message.includes('row-level security')) {
    return new VenueError(venueImageMessages.notOperator);
  }
  if (error.statusCode === '413') return new VenueError(venueImageMessages.tooLarge);
  if (error.statusCode === '415') return new VenueError(venueImageMessages.wrongType);
  return new Error(saveFailedMessage);
}

/**
 * Supabase-Umsetzung von `VenueImageRepository`. Die Datenbank (RLS, Storage-Policies) ist die Sicherheitsgrenze; Prüfungen hier sind Bedienhilfe.
 * Eingaben: Supabase-Client, optional Kennungserzeuger für Dateinamen. Fehler: Fachfehler als `VenueError`, Netzfehler als `Error`.
 * Feature: F-61
 */
export class SupabaseVenueImageRepository implements VenueImageRepository {
  private readonly client: SupabaseClient;
  private readonly createId: () => string;

  constructor(client: SupabaseClient, createId: () => string = () => crypto.randomUUID()) {
    this.client = client;
    this.createId = createId;
  }

  async listImages(venueId: string): Promise<VenueImage[]> {
    const { data, error } = await this.client.from('venue_images').select(imageColumns).eq('venue_id', venueId).order('position');
    if (error) throw new Error(loadFailedMessage);
    return sortVenueImages((data as VenueImageRow[]).map((row) => this.mapRow(row)));
  }

  async uploadImage(venueId: string, file: File): Promise<VenueImage> {
    await this.requireOperator(venueId);
    // Typ und Größe zuerst (ohne Netz), danach die Anzahl der vorhandenen Bilder.
    validateVenueImageFile(file, 0);
    const existing = await this.listImages(venueId);
    validateVenueImageFile(file, existing.length);
    const path = `${venueId}/${this.createId()}.${describeImageExtension(file.type)}`;
    const bucket = this.client.storage.from(venueImageBucket);
    const upload = await bucket.upload(path, file, { contentType: file.type, upsert: false });
    if (upload.error) throw translateImageError(upload.error);
    const { data, error } = await this.client
      .from('venue_images')
      .insert({ venue_id: venueId, path, position: nextVenueImagePosition(existing), is_cover: false })
      .select(imageColumns)
      .single();
    if (error) {
      await bucket.remove([path]);
      throw translateImageError(error);
    }
    return this.mapRow(data as VenueImageRow);
  }

  async deleteImage(venueId: string, imageId: string): Promise<void> {
    await this.requireOperator(venueId);
    const { data, error } = await this.client.from('venue_images').delete().eq('id', imageId).eq('venue_id', venueId).select('path');
    if (error) throw translateImageError(error);
    const rows = data as Array<{ path: string }>;
    if (rows.length === 0) throw new VenueError(venueImageMessages.notFound);
    await this.client.storage.from(venueImageBucket).remove(rows.map((row) => row.path));
  }

  async setCoverImage(venueId: string, imageId: string): Promise<void> {
    await this.requireOperator(venueId);
    // Erst zurücksetzen, dann setzen: der eindeutige Teilindex erlaubt höchstens ein Titelbild je Halle.
    const reset = await this.client.from('venue_images').update({ is_cover: false }).eq('venue_id', venueId).eq('is_cover', true);
    if (reset.error) throw translateImageError(reset.error);
    const { data, error } = await this.client.from('venue_images').update({ is_cover: true }).eq('id', imageId).eq('venue_id', venueId).select('id');
    if (error) throw translateImageError(error);
    if ((data as unknown[]).length === 0) throw new VenueError(venueImageMessages.notFound);
  }

  private mapRow(row: VenueImageRow): VenueImage {
    const url = this.client.storage.from(venueImageBucket).getPublicUrl(row.path).data.publicUrl;
    return { id: row.id, venueId: row.venue_id, url, position: row.position, isCover: row.is_cover };
  }

  /** Bedienhilfe vor dem Schreiben: angemeldet, Halle vorhanden, eigene Halle. */
  private async requireOperator(venueId: string): Promise<void> {
    const { data: sessionData } = await this.client.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) throw new VenueError(venueAccessMessages.authRequired);
    const { data, error } = await this.client.from('venues').select('operator_id').eq('id', venueId).maybeSingle();
    if (error) throw new Error(loadFailedMessage);
    if (!data) throw new VenueError(venueAccessMessages.venueNotFound);
    if ((data as { operator_id: string | null }).operator_id !== userId) throw new VenueError(venueImageMessages.notOperator);
  }
}
