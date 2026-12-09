// Bilder, die beim Anlegen einer Halle vorgemerkt und erst nach dem Speichern hochgeladen werden (F-61 AK6).
import { findVenueImageError, type VenueImageFile } from './venue-images';

/** Eine vorgemerkte Datei (passt zu `File`). */
export type PendingImageFile = VenueImageFile & { name: string };

/** Vorgemerkte Bilder in Auswahlreihenfolge und der Index des gewählten Titelbilds. */
export type PendingImages<T extends PendingImageFile> = { files: T[]; coverIndex: number };

/**
 * Leere Auswahl. Rückgabe: keine Dateien, Titelbild-Index 0. Feature: F-61 AK6
 */
export function emptyPendingImages<T extends PendingImageFile>(): PendingImages<T> {
  return { files: [], coverIndex: 0 };
}

/**
 * Merkt Dateien vor; es gelten dieselben Regeln wie beim Hochladen (`findVenueImageError`).
 * Eingaben: bisherige Auswahl, neue Dateien. Rückgabe: neue Auswahl und Meldungen „Dateiname: Grund“ für abgelehnte Dateien.
 * Feature: F-61 AK6
 */
export function addPendingImages<T extends PendingImageFile>(state: PendingImages<T>, files: readonly T[]): { state: PendingImages<T>; errors: string[] } {
  const accepted = [...state.files];
  const errors: string[] = [];
  for (const file of files) {
    const invalid = findVenueImageError(file, accepted.length);
    if (invalid) errors.push(`${file.name}: ${invalid}`);
    else accepted.push(file);
  }
  return { state: { files: accepted, coverIndex: state.coverIndex }, errors };
}

/**
 * Entfernt eine vorgemerkte Datei; das Titelbild bleibt dieselbe Datei, fällt es weg, wird das erste Bild Titelbild.
 * Eingaben: Auswahl, Index der Datei. Rückgabe: neue Auswahl. Feature: F-61 AK6
 */
export function removePendingImage<T extends PendingImageFile>(state: PendingImages<T>, index: number): PendingImages<T> {
  const files = state.files.filter((_, position) => position !== index);
  const coverIndex = index === state.coverIndex ? 0 : index < state.coverIndex ? state.coverIndex - 1 : state.coverIndex;
  return { files, coverIndex };
}

/**
 * Wählt das Titelbild. Eingaben: Auswahl, Index. Rückgabe: neue Auswahl. Feature: F-61 AK6
 */
export function choosePendingCover<T extends PendingImageFile>(state: PendingImages<T>, index: number): PendingImages<T> {
  return { files: state.files, coverIndex: index };
}

/**
 * Reihenfolge zum Hochladen: Titelbild zuerst (erhält so die kleinste Position), dann die übrigen in Auswahlreihenfolge.
 * Eingaben: Auswahl. Rückgabe: neue Liste. Feature: F-61 AK6
 */
export function orderPendingForUpload<T extends PendingImageFile>(state: PendingImages<T>): T[] {
  const cover = state.files[state.coverIndex];
  return cover ? [cover, ...state.files.filter((file) => file !== cover)] : [...state.files];
}
