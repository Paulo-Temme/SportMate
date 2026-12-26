import { describe, expect, it } from 'vitest';
import { parseEuroInput } from './euro-input';

describe('F-71 AK1: parseEuroInput wandelt Euro-Eingaben in Cent', () => {
  it.each([
    ['45', 4500],
    ['45,50', 4550],
    ['45.50', 4550],
    ['0', 0],
    ['2500000', 250_000_000],
    ['45,5', 4550],
    ['0,01', 1],
  ])('F-71 AK1: "%s" ergibt %i Cent', (text, cents) => {
    expect(parseEuroInput(text)).toBe(cents);
  });

  it.each(['45,555', '-1', '', 'abc', '1e3', '45,', ' ', '4 5'])('F-71 AK1: "%s" ist keine gültige Eingabe und ergibt null', (text) => {
    expect(parseEuroInput(text)).toBeNull();
  });

  it('F-71 AK1: rechnet ohne Gleitkommafehler (19,99 sind genau 1999 Cent)', () => {
    expect(parseEuroInput('19,99')).toBe(1999);
    expect(parseEuroInput('0,29')).toBe(29);
  });
});

describe('F-71 AK2a: parseEuroInput bei Überlauf', () => {
  it('F-71 AK2a: "90071992547409.91" (genau Number.MAX_SAFE_INTEGER Cent) wird exakt gelesen', () => {
    expect(parseEuroInput('90071992547409.91')).toBe(9_007_199_254_740_991);
  });

  it('F-71 AK2a: "90071992547409.92" (ein Cent zu viel) ergibt null und wirft nicht', () => {
    expect(parseEuroInput('90071992547409.92')).toBeNull();
  });

  it('F-71 AK2a: sehr lange Ziffernfolgen ergeben null statt Ausnahme', () => {
    expect(parseEuroInput('9'.repeat(40))).toBeNull();
  });
});
