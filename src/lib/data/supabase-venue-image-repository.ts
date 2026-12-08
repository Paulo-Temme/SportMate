// Hallenbilder über Supabase: Dateien im Storage-Bucket `venue-images` unter `<venue_id>/`, Reihenfolge und Titelbild in `venue_images` (F-61, Migration 0008).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { VenueImage } from '../venues/venue-images';
import type { VenueImageRepository } from './venue-image-repository';

/** Name des öffentlich lesbaren Buckets (Migration 0008). */
export const venueImageBucket = 'venue-images';

/**
 * Supabase-Umsetzung von `VenueImageRepository`. Die Datenbank (RLS, Storage-Policies) ist die Sicherheitsgrenze; Prüfungen hier sind Bedienhilfe.
 * Eingaben: Supabase-Client, optional Kennungserzeuger für Dateinamen. Fehler: Fachfehler als `VenueError`, Netzfehler als `Error`.
 * Feature: F-61
 */
export class SupabaseVenueImageRepository implements VenueImageRepository {
  constructor(client: SupabaseClient, createId?: () => string) {
    void client;
    void createId;
  }

  async listImages(venueId: string): Promise<VenueImage[]> {
    void venueId;
    throw new Error('nicht umgesetzt');
  }

  async uploadImage(venueId: string, file: File): Promise<VenueImage> {
    void venueId;
    void file;
    throw new Error('nicht umgesetzt');
  }

  async deleteImage(venueId: string, imageId: string): Promise<void> {
    void venueId;
    void imageId;
    throw new Error('nicht umgesetzt');
  }

  async setCoverImage(venueId: string, imageId: string): Promise<void> {
    void venueId;
    void imageId;
    throw new Error('nicht umgesetzt');
  }
}
