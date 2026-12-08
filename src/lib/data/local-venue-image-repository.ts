// Hallenbilder im Demo-Modus: nur im Arbeitsspeicher, die Bilder als Object-URL der gewählten Datei; Neuladen = keine Bilder (F-61).
import type { Venue } from '../venues/venue-model';
import type { VenueImage } from '../venues/venue-images';
import type { LocalSession } from './local-session';
import type { VenueImageRepository } from './venue-image-repository';

/** Abhängigkeiten: Sitzung, Halle nachschlagen (aus Sicht der aktuellen Person), URL erzeugen/freigeben, Kennungen. */
export type LocalVenueImageRepositoryOptions = {
  session: LocalSession;
  findVenue: (venueId: string) => Promise<Venue | null>;
  createUrl?: (file: File) => string;
  revokeUrl?: (url: string) => void;
  createId?: () => string;
};

/**
 * Demo-Umsetzung von `VenueImageRepository`. Rechte wie im Supabase-Modus: ändern nur der Betreiber der Halle.
 * Feature: F-61
 */
export class LocalVenueImageRepository implements VenueImageRepository {
  constructor(options: LocalVenueImageRepositoryOptions) {
    void options;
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
