import { describe, expect, it } from 'vitest';
import {
  describeGalleryPosition,
  describeImageExtension,
  describeVenueImageAlt,
  describeVenueImageCount,
  findVenueImageError,
  nextVenueImagePosition,
  sortVenueImages,
  stepGalleryIndex,
  validateVenueImageFile,
  type VenueImage,
} from './venue-images';
import { VenueError } from './venue-error';

const megabyte = 1024 * 1024;

function image(id: string, position: number, isCover = false): VenueImage {
  return { id, venueId: 'halle', url: `blob:${id}`, position, isCover };
}

describe('F-61 Hallenbilder: Prüfung der Datei', () => {
  it('F-61 AK1: JPEG, PNG und WebP bis 5 MB sind erlaubt', () => {
    expect(findVenueImageError({ type: 'image/jpeg', size: 1 }, 0)).toBeNull();
    expect(findVenueImageError({ type: 'image/png', size: 2 * megabyte }, 3)).toBeNull();
    expect(findVenueImageError({ type: 'image/webp', size: 5 * megabyte }, 7)).toBeNull();
  });

  it('F-61 AK1: andere Typen werden abgelehnt (GIF, SVG, PDF, leerer Typ)', () => {
    for (const type of ['image/gif', 'image/svg+xml', 'application/pdf', '', 'IMAGE/JPEG']) {
      expect(findVenueImageError({ type, size: 100 }, 0)).toBe('Nur Bilder im Format JPEG, PNG oder WebP.');
    }
  });

  it('F-61 AK1: mehr als 5 MB wird abgelehnt (Grenze 5 × 1024 × 1024 Byte)', () => {
    expect(findVenueImageError({ type: 'image/png', size: 5 * megabyte + 1 }, 0)).toBe('Ein Bild darf höchstens 5 MB groß sein.');
  });

  it('F-61 AK1: eine leere Datei wird abgelehnt', () => {
    expect(findVenueImageError({ type: 'image/png', size: 0 }, 0)).toBe('Die Datei ist leer.');
  });

  it('F-61 AK1: das neunte Bild wird abgelehnt, das achte nicht', () => {
    expect(findVenueImageError({ type: 'image/jpeg', size: 10 }, 7)).toBeNull();
    expect(findVenueImageError({ type: 'image/jpeg', size: 10 }, 8)).toBe('Höchstens 8 Bilder je Halle.');
    expect(findVenueImageError({ type: 'image/gif', size: 0 }, 8)).toBe('Höchstens 8 Bilder je Halle.');
  });

  it('F-61 AK1: validateVenueImageFile wirft VenueError mit der Meldung, gültige Dateien nicht', () => {
    expect(() => validateVenueImageFile({ type: 'image/webp', size: 10 }, 0)).not.toThrow();
    expect(() => validateVenueImageFile({ type: 'image/gif', size: 10 }, 0)).toThrow(VenueError);
    expect(() => validateVenueImageFile({ type: 'image/gif', size: 10 }, 0)).toThrow('Nur Bilder im Format JPEG, PNG oder WebP.');
  });

  it('F-61 AK1: Dateiendung passt zum Typ, andere Typen werfen', () => {
    expect(describeImageExtension('image/jpeg')).toBe('jpg');
    expect(describeImageExtension('image/png')).toBe('png');
    expect(describeImageExtension('image/webp')).toBe('webp');
    expect(() => describeImageExtension('image/gif')).toThrow('Nur Bilder im Format JPEG, PNG oder WebP.');
  });

  it('F-61 AK1: Anzahl im Betreiberbereich', () => {
    expect(describeVenueImageCount(0)).toBe('0 von 8 Bildern');
    expect(describeVenueImageCount(1)).toBe('1 von 8 Bildern');
    expect(describeVenueImageCount(8)).toBe('8 von 8 Bildern');
  });
});

describe('F-61 Hallenbilder: Reihenfolge und Titelbild', () => {
  it('F-61 AK2: ohne Titelbild nach Position, das erste ist vorn', () => {
    const sorted = sortVenueImages([image('c', 2), image('a', 0), image('b', 1)]);
    expect(sorted.map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('F-61 AK2: das Titelbild steht zuerst, die übrigen nach Position', () => {
    const sorted = sortVenueImages([image('a', 0), image('b', 1), image('c', 2, true), image('d', 3)]);
    expect(sorted.map((entry) => entry.id)).toEqual(['c', 'a', 'b', 'd']);
  });

  it('F-61 AK2: die Eingabe bleibt unverändert', () => {
    const input = [image('b', 1), image('a', 0, true)];
    sortVenueImages(input);
    expect(input.map((entry) => entry.id)).toEqual(['b', 'a']);
  });

  it('F-61 AK2: leere Liste bleibt leer', () => {
    expect(sortVenueImages([])).toEqual([]);
  });

  it('F-61 AK2: neue Bilder kommen hinten an (größte Position + 1, sonst 0)', () => {
    expect(nextVenueImagePosition([])).toBe(0);
    expect(nextVenueImagePosition([image('a', 0), image('b', 4), image('c', 2)])).toBe(5);
  });
});

describe('F-61 Hallenbilder: Galerie', () => {
  it('F-61 AK3: Alt-Text nennt Hallenname und Nummer ab 1', () => {
    expect(describeVenueImageAlt('Halle Demo (Testdaten)', 0)).toBe('Halle Demo (Testdaten), Bild 1');
    expect(describeVenueImageAlt('Sporthalle Nord', 4)).toBe('Sporthalle Nord, Bild 5');
  });

  it('F-61 AK3: Zähler „2 / 5“', () => {
    expect(describeGalleryPosition(1, 5)).toBe('2 / 5');
    expect(describeGalleryPosition(0, 1)).toBe('1 / 1');
  });

  it('F-61 AK3: Blättern vor und zurück, am Ende geht es vorn weiter', () => {
    expect(stepGalleryIndex(0, 1, 5)).toBe(1);
    expect(stepGalleryIndex(4, 1, 5)).toBe(0);
    expect(stepGalleryIndex(0, -1, 5)).toBe(4);
    expect(stepGalleryIndex(3, -1, 5)).toBe(2);
    expect(stepGalleryIndex(0, 1, 1)).toBe(0);
    expect(stepGalleryIndex(0, 1, 0)).toBe(0);
  });
});
