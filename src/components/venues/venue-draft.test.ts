import { describe, expect, it } from 'vitest';
import { addCustomEquipment } from './venue-draft';

describe('F-43 AK10: eigene Ausstattung hinzufügen ohne Doppelte', () => {
  it('F-43 AK10: „Kletterwand“ zweimal hinzugefügt ergibt genau einen Eintrag', () => {
    const once = addCustomEquipment([], 'Kletterwand');
    expect(addCustomEquipment(once, 'Kletterwand')).toEqual(['Kletterwand']);
  });

  it('F-43 AK10: „kletterwand“ nach „Kletterwand“ wird ohne Rücksicht auf Groß- und Kleinschreibung ignoriert', () => {
    expect(addCustomEquipment(['Kletterwand'], 'kletterwand')).toEqual(['Kletterwand']);
  });

  it('F-43 AK10: ein anderer Punkt wird angehängt, Leerzeichen werden getrimmt', () => {
    expect(addCustomEquipment(['Kletterwand'], '  Sauna ')).toEqual(['Kletterwand', 'Sauna']);
  });
});
