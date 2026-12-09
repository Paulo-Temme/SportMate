// Unit-Tests: Bilder beim Anlegen einer Halle vormerken, entfernen, Titelbild wählen, Reihenfolge zum Hochladen (F-61 AK6).
import { describe, expect, it } from 'vitest';
import { addPendingImages, choosePendingCover, emptyPendingImages, orderPendingForUpload, removePendingImage } from './pending-venue-images';

const png = (name: string, size = 10) => ({ name, type: 'image/png', size });

describe('pending-venue-images', () => {
  it('F-61 AK6: gültige Dateien werden vorgemerkt, ungültige mit Dateiname und Meldung abgelehnt', () => {
    const result = addPendingImages(emptyPendingImages(), [png('eins.png'), { name: 'a.gif', type: 'image/gif', size: 5 }, png('gross.png', 5 * 1024 * 1024 + 1)]);
    expect(result.state.files.map((file) => file.name)).toEqual(['eins.png']);
    expect(result.errors).toEqual(['a.gif: Nur Bilder im Format JPEG, PNG oder WebP.', 'gross.png: Ein Bild darf höchstens 5 MB groß sein.']);
  });

  it('F-61 AK6: höchstens 8 Bilder, auch über mehrere Auswahlen hinweg', () => {
    const seven = addPendingImages(emptyPendingImages(), Array.from({ length: 7 }, (_, index) => png(`b${index}.png`))).state;
    const result = addPendingImages(seven, [png('acht.png'), png('neun.png')]);
    expect(result.state.files).toHaveLength(8);
    expect(result.errors).toEqual(['neun.png: Höchstens 8 Bilder je Halle.']);
  });

  it('F-61 AK6: Titelbild wählen, Entfernen verschiebt das Titelbild passend', () => {
    let state = addPendingImages(emptyPendingImages(), [png('a.png'), png('b.png'), png('c.png')]).state;
    expect(state.coverIndex).toBe(0);
    state = choosePendingCover(state, 2);
    expect(state.coverIndex).toBe(2);
    state = removePendingImage(state, 0);
    expect(state.files.map((file) => file.name)).toEqual(['b.png', 'c.png']);
    expect(state.coverIndex).toBe(1);
    state = removePendingImage(state, 1);
    expect(state.files.map((file) => file.name)).toEqual(['b.png']);
    expect(state.coverIndex).toBe(0);
  });

  it('F-61 AK6: zum Hochladen steht das Titelbild vorn, die übrigen in Auswahlreihenfolge', () => {
    const state = choosePendingCover(addPendingImages(emptyPendingImages(), [png('a.png'), png('b.png'), png('c.png')]).state, 1);
    expect(orderPendingForUpload(state).map((file) => file.name)).toEqual(['b.png', 'a.png', 'c.png']);
    expect(orderPendingForUpload(emptyPendingImages())).toEqual([]);
  });
});
