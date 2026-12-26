import { describe, expect, it } from 'vitest';
import { describeFinalPrice, findFinalPriceError } from './final-price';

const invalidMessage = 'Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.';

describe('F-71 AK2: findFinalPriceError prüft den Endpreis in Cent', () => {
  it.each([0, 1, 4500, 250_000_000, 9_007_199_254_740_991])('F-71 AK2: %i Cent sind zulässig (keine eigene Unter- oder Obergrenze)', (cents) => {
    expect(findFinalPriceError(cents)).toBeNull();
  });

  it.each([-1, 4500.5, null])('F-71 AK2: %s ist ungültig', (cents) => {
    expect(findFinalPriceError(cents)).toBe(invalidMessage);
  });

  it('F-71 AK2: NaN und Infinity sind ungültig und werfen nicht', () => {
    expect(findFinalPriceError(Number.NaN)).toBe(invalidMessage);
    expect(findFinalPriceError(Number.POSITIVE_INFINITY)).not.toBeNull();
  });
});

describe('F-71 AK2a: Überlaufschutz', () => {
  it('F-71 AK2a: Number.MAX_SAFE_INTEGER + 1 meldet „Dieser Betrag ist zu groß.“', () => {
    expect(findFinalPriceError(9_007_199_254_740_992)).toBe('Dieser Betrag ist zu groß.');
  });
});

describe('F-71 AK7: describeFinalPrice', () => {
  it('F-71 AK7: 4500 Cent ergeben „Endpreis 45 €“', () => {
    expect(describeFinalPrice(4500)).toBe('Endpreis 45 €');
  });

  it('F-71 AK7: 4550 Cent ergeben „Endpreis 45,50 €“', () => {
    expect(describeFinalPrice(4550)).toBe('Endpreis 45,50 €');
  });

  it('F-71 AK7: null ergibt „Der Betreiber hat noch keinen Endpreis festgelegt.“', () => {
    expect(describeFinalPrice(null)).toBe('Der Betreiber hat noch keinen Endpreis festgelegt.');
  });
});
