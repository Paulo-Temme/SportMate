// Schnittstelle des Datenzugriffs auf Hallenbilder. Oberfläche kennt nur diese Schnittstelle (F-61).
import type { VenueImage } from '../venues/venue-images';

/**
 * Speicher für Bilder einer Halle. Umsetzungen: Demo-Modus (`LocalVenueImageRepository`) und Supabase (Storage + Tabelle).
 * Lesen dürfen alle, auch Gäste; ändern nur der Betreiber der Halle (F-61 AK5).
 * Fehler: Fachregelverstöße werfen `VenueError` mit deutscher Meldung; technische Fehler werfen `Error`.
 * Feature: F-61
 */
export interface VenueImageRepository {
  /** Bilder einer Halle, Titelbild zuerst (`sortVenueImages`). Auch für Gäste. */
  listImages(venueId: string): Promise<VenueImage[]>;

  /** Lädt ein Bild hoch und hängt es hinten an. Fehler: Gast, fremde/unbekannte Halle, Typ, Größe, Anzahl. */
  uploadImage(venueId: string, file: File): Promise<VenueImage>;

  /** Löscht ein Bild. War es das Titelbild, gilt danach das erste übrige. Fehler: Gast, fremde Halle, unbekanntes Bild. */
  deleteImage(venueId: string, imageId: string): Promise<void>;

  /** Legt das Titelbild fest; höchstens eines je Halle. Fehler: Gast, fremde Halle, unbekanntes Bild. */
  setCoverImage(venueId: string, imageId: string): Promise<void>;
}
