// Bilder, die beim Anlegen einer Halle vorgemerkt und erst nach dem Speichern hochgeladen werden (F-61 AK6).
import type { VenueImageFile } from './venue-images';

/** Eine vorgemerkte Datei (passt zu `File`). */
export type PendingImageFile = VenueImageFile & { name: string };

/** Vorgemerkte Bilder in Auswahlreihenfolge und der Index des gewählten Titelbilds. */
export type PendingImages<T extends PendingImageFile> = { files: T[]; coverIndex: number };

/** Leere Auswahl. Feature: F-61 AK6 */
export function emptyPendingImages<T extends PendingImageFile>(): PendingImages<T> {
  throw new Error('noch nicht umgesetzt');
}

/** Stub. Feature: F-61 AK6 */
export function addPendingImages<T extends PendingImageFile>(_state: PendingImages<T>, _files: readonly T[]): { state: PendingImages<T>; errors: string[] } {
  throw new Error('noch nicht umgesetzt');
}

/** Stub. Feature: F-61 AK6 */
export function removePendingImage<T extends PendingImageFile>(_state: PendingImages<T>, _index: number): PendingImages<T> {
  throw new Error('noch nicht umgesetzt');
}

/** Stub. Feature: F-61 AK6 */
export function choosePendingCover<T extends PendingImageFile>(_state: PendingImages<T>, _index: number): PendingImages<T> {
  throw new Error('noch nicht umgesetzt');
}

/** Stub. Feature: F-61 AK6 */
export function orderPendingForUpload<T extends PendingImageFile>(_state: PendingImages<T>): T[] {
  throw new Error('noch nicht umgesetzt');
}
