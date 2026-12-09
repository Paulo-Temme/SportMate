// Hallenbilder im Demo-Modus: nur im Arbeitsspeicher, die Bilder als Object-URL der gewählten Datei; Neuladen = keine Bilder (F-61).
import { VenueError, venueAccessMessages } from '../venues/venue-error';
import type { Venue } from '../venues/venue-model';
import { nextVenueImagePosition, sortVenueImages, validateVenueImageFile, venueImageMessages, type VenueImage } from '../venues/venue-images';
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
 * Es gibt keine vorgegebenen Bilder (keine erfundenen Fotos in den Demodaten).
 * Feature: F-61
 */
export class LocalVenueImageRepository implements VenueImageRepository {
  private readonly session: LocalSession;
  private readonly findVenue: (venueId: string) => Promise<Venue | null>;
  private readonly createUrl: (file: File) => string;
  private readonly revokeUrl: (url: string) => void;
  private readonly createId: () => string;
  private images: VenueImage[] = [];

  constructor(options: LocalVenueImageRepositoryOptions) {
    this.session = options.session;
    this.findVenue = options.findVenue;
    this.createUrl = options.createUrl ?? ((file) => URL.createObjectURL(file));
    this.revokeUrl = options.revokeUrl ?? ((url) => URL.revokeObjectURL(url));
    this.createId = options.createId ?? (() => crypto.randomUUID());
  }

  async listImages(venueId: string): Promise<VenueImage[]> {
    return sortVenueImages(this.imagesOf(venueId));
  }

  async uploadImage(venueId: string, file: File): Promise<VenueImage> {
    await this.requireOperator(venueId);
    const existing = this.imagesOf(venueId);
    validateVenueImageFile(file, existing.length);
    const created: VenueImage = { id: this.createId(), venueId, url: this.createUrl(file), position: nextVenueImagePosition(existing), isCover: false };
    this.images = [...this.images, created];
    return created;
  }

  async deleteImage(venueId: string, imageId: string): Promise<void> {
    await this.requireOperator(venueId);
    const image = this.findImage(venueId, imageId);
    this.images = this.images.filter((candidate) => candidate !== image);
    this.revokeUrl(image.url);
  }

  async setCoverImage(venueId: string, imageId: string): Promise<void> {
    await this.requireOperator(venueId);
    this.findImage(venueId, imageId);
    this.images = this.images.map((image) => (image.venueId === venueId ? { ...image, isCover: image.id === imageId } : image));
  }

  private imagesOf(venueId: string): VenueImage[] {
    return this.images.filter((image) => image.venueId === venueId);
  }

  private findImage(venueId: string, imageId: string): VenueImage {
    const image = this.images.find((candidate) => candidate.venueId === venueId && candidate.id === imageId);
    if (!image) throw new VenueError(venueImageMessages.notFound);
    return image;
  }

  /** Angemeldet und Betreiber der Halle, sonst `VenueError` (anmelden, Halle unbekannt, fremde Halle). */
  private async requireOperator(venueId: string): Promise<void> {
    if (!this.session.getUser()) throw new VenueError(venueAccessMessages.authRequired);
    const venue = await this.findVenue(venueId);
    if (!venue) throw new VenueError(venueAccessMessages.venueNotFound);
    if (!venue.isViewerOperator) throw new VenueError(venueImageMessages.notOperator);
  }
}
