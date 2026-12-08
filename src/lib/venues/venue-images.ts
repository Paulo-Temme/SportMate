// Regeln für Hallenbilder: erlaubte Dateien, Anzahl, Reihenfolge mit Titelbild, Alt-Text und Blättern in der Galerie (F-61).
import { VenueError } from './venue-error';

/** Ein gespeichertes Bild einer Halle. `url` ist direkt anzeigbar; `position` ordnet in Hochladereihenfolge. */
export type VenueImage = { id: string; venueId: string; url: string; position: number; isCover: boolean };

/** Was die Prüfung von einer Datei braucht (passt zu `File`). */
export type VenueImageFile = { type: string; size: number };

/** Grenzen je Bild und je Halle (F-61 AK1); dieselben Werte stehen in Migration 0008 (Bucket und Trigger). */
export const venueImageLimits = {
  maxBytes: 5 * 1024 * 1024,
  maxCount: 8,
  mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

/** Meldungen zu Hallenbildern. Einzige Stelle für diese Texte (auch für die Übersetzung von Datenbank- und Speicherfehlern). */
export const venueImageMessages = {
  wrongType: 'Nur Bilder im Format JPEG, PNG oder WebP.',
  tooLarge: 'Ein Bild darf höchstens 5 MB groß sein.',
  empty: 'Die Datei ist leer.',
  tooMany: 'Höchstens 8 Bilder je Halle.',
  notFound: 'Dieses Bild gibt es nicht.',
  notOperator: 'Nur der Betreiber dieser Halle darf ihre Bilder ändern.',
} as const;

/**
 * Prüft eine Datei vor dem Hochladen.
 * Eingaben: Datei (Typ, Größe in Byte), Anzahl schon vorhandener Bilder der Halle.
 * Rückgabe: deutsche Meldung des ersten Verstoßes oder `null`. Reihenfolge: Anzahl, Typ, leer, Größe.
 * Feature: F-61 AK1
 */
export function findVenueImageError(file: VenueImageFile, existingCount: number): string | null {
  void file;
  void existingCount;
  throw new Error('nicht umgesetzt');
}

/**
 * Wie `findVenueImageError`, wirft aber.
 * Fehlerfälle: `VenueError` mit der Meldung des Verstoßes.
 * Feature: F-61 AK1
 */
export function validateVenueImageFile(file: VenueImageFile, existingCount: number): void {
  const message = findVenueImageError(file, existingCount);
  if (message) throw new VenueError(message);
}

/**
 * Ordnet Bilder für die Anzeige: das Titelbild zuerst, danach die übrigen nach `position`. Ohne Titelbild gilt das erste nach `position`.
 * Eingaben: Bilder in beliebiger Reihenfolge. Rückgabe: neue, geordnete Liste (Eingabe bleibt unverändert).
 * Feature: F-61 AK2
 */
export function sortVenueImages(images: readonly VenueImage[]): VenueImage[] {
  void images;
  throw new Error('nicht umgesetzt');
}

/**
 * Position für ein neues Bild: eins größer als die größte vorhandene, sonst 0.
 * Eingaben: vorhandene Bilder. Rückgabe: ganze Zahl ≥ 0. Feature: F-61 AK2
 */
export function nextVenueImagePosition(images: readonly VenueImage[]): number {
  void images;
  throw new Error('nicht umgesetzt');
}

/**
 * Dateiendung für den Speicherpfad aus dem MIME-Typ.
 * Eingaben: erlaubter MIME-Typ. Rückgabe: `jpg`, `png` oder `webp`. Fehlerfälle: anderer Typ → `VenueError` (wrongType).
 * Feature: F-61 AK1
 */
export function describeImageExtension(type: string): 'jpg' | 'png' | 'webp' {
  void type;
  throw new Error('nicht umgesetzt');
}

/**
 * Alt-Text eines Bildes: Hallenname und Nummer in Anzeigereihenfolge (ab 1).
 * Eingaben: Hallenname, Index ab 0. Rückgabe: z. B. „Halle Demo, Bild 2“. Feature: F-61 AK3
 */
export function describeVenueImageAlt(venueName: string, index: number): string {
  void venueName;
  void index;
  throw new Error('nicht umgesetzt');
}

/**
 * Zähler der Galerie. Eingaben: Index ab 0, Anzahl. Rückgabe: z. B. „2 / 5“. Feature: F-61 AK3
 */
export function describeGalleryPosition(index: number, total: number): string {
  void index;
  void total;
  throw new Error('nicht umgesetzt');
}

/**
 * Blättert in der Galerie um `step` Bilder, am Ende geht es vorn weiter (und umgekehrt).
 * Eingaben: aktueller Index, Schritt (±1), Anzahl. Rückgabe: neuer Index; bei 0 Bildern 0. Feature: F-61 AK3
 */
export function stepGalleryIndex(index: number, step: number, total: number): number {
  void index;
  void step;
  void total;
  throw new Error('nicht umgesetzt');
}

/**
 * Anzahl für den Betreiberbereich. Eingaben: Anzahl Bilder. Rückgabe: z. B. „3 von 8 Bildern“. Feature: F-61 AK1
 */
export function describeVenueImageCount(count: number): string {
  void count;
  throw new Error('nicht umgesetzt');
}
