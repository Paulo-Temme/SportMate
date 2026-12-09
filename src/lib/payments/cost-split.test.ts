import { describe, expect, it } from 'vitest';
import { describeSplitDrift, findShareError, splitEvenly } from './cost-split';
import { parseEuroInput } from './euro-input';
import type { PaymentShare } from './payment-model';

const people = [
  { userId: 'lea', displayName: 'Lea' },
  { userId: 'tom', displayName: 'Tom' },
  { userId: 'alex', displayName: 'Alex' },
];
const participantIds = ['lea', 'tom', 'alex'];
const full = { mode: 'full' } as const;

function shares(lea: number, tom: number, alex: number): PaymentShare[] {
  return [
    { userId: 'lea', displayName: 'Lea', amountCents: lea },
    { userId: 'tom', displayName: 'Tom', amountCents: tom },
    { userId: 'alex', displayName: 'Alex', amountCents: alex },
  ];
}

function amounts(result: readonly PaymentShare[]): number[] {
  return result.map((share) => share.amountCents);
}

describe('F-66 AK1 bis AK3b: splitEvenly', () => {
  it('F-66 AK1: 12 000 Cent ergeben lea 4000, tom 4000, alex 4000 (mit Namen, in Eingabereihenfolge)', () => {
    expect(splitEvenly(12_000, people)).toEqual(shares(4000, 4000, 4000));
  });

  it.each([
    [10_001, [3334, 3334, 3333]],
    [5000, [1667, 1667, 1666]],
    [10_002, [3334, 3334, 3334]],
  ])('F-66 AK2: %i Cent ergeben %j', (target, expected) => {
    expect(amounts(splitEvenly(target, people))).toEqual(expected);
  });

  it('F-66 AK3: 5000 Cent und nur lea ergeben lea 5000', () => {
    expect(splitEvenly(5000, [people[0]])).toEqual([{ userId: 'lea', displayName: 'Lea', amountCents: 5000 }]);
  });

  it('F-66 AK3: 2 Cent und drei Personen ergeben lea 1, tom 1, alex 0', () => {
    expect(amounts(splitEvenly(2, people))).toEqual([1, 1, 0]);
  });

  it('F-66 AK3: 0 Cent ergibt dreimal 0', () => {
    expect(amounts(splitEvenly(0, people))).toEqual([0, 0, 0]);
  });

  it('F-66 AK3a: 10 000 000 001 Cent ergeben 3 333 333 334, 3 333 333 334, 3 333 333 333', () => {
    expect(amounts(splitEvenly(10_000_000_001, people))).toEqual([3_333_333_334, 3_333_333_334, 3_333_333_333]);
  });

  it('F-66 AK3a: Number.MAX_SAFE_INTEGER ergibt 3 002 399 751 580 331, …330, …330 mit genauer Summe', () => {
    const result = amounts(splitEvenly(9_007_199_254_740_991, people));
    expect(result).toEqual([3_002_399_751_580_331, 3_002_399_751_580_330, 3_002_399_751_580_330]);
    expect(result.every(Number.isSafeInteger)).toBe(true);
    expect(result[0] + result[1] + result[2]).toBe(9_007_199_254_740_991);
  });

  it('F-66 AK3: eine leere Personenliste wirft RangeError', () => {
    expect(() => splitEvenly(5000, [])).toThrow(RangeError);
  });

  it.each([-1, 33.5, Number.NaN])('F-66 AK3: der Zielbetrag %s wirft RangeError', (target) => {
    expect(() => splitEvenly(target, people)).toThrow(RangeError);
  });
});

describe('F-66 AK4 bis AK6, AK8, AK9, AK14: findShareError', () => {
  it('F-66 AK4: 6000, 3000, 3000 bei 12 000 Cent sind gültig', () => {
    expect(findShareError(12_000, shares(6000, 3000, 3000), participantIds, full)).toBeNull();
  });

  it('F-66 AK5: Summe 11 000 bei 12 000 meldet „Es fehlen 10 €.“', () => {
    expect(findShareError(12_000, shares(5000, 4000, 2000), participantIds, full)).toEqual({
      message: 'Die Anteile ergeben 110 €, die Buchung kostet 120 €. Es fehlen 10 €.',
    });
  });

  it('F-66 AK5: Summe 13 000 bei 12 000 meldet „Es sind 10 € zu viel.“', () => {
    expect(findShareError(12_000, shares(7000, 4000, 2000), participantIds, full)).toEqual({
      message: 'Die Anteile ergeben 130 €, die Buchung kostet 120 €. Es sind 10 € zu viel.',
    });
  });

  it.each([-100, 33.5])('F-66 AK6: der Anteil %s von Tom meldet den Fehler am Feld von tom', (amount) => {
    expect(findShareError(12_000, shares(6000, amount, 6000), participantIds, full)).toEqual({
      message: 'Bitte für jede Person einen Betrag von 0 € oder mehr angeben.',
      userId: 'tom',
    });
  });

  it('F-66 AK3b: lea 9 007 199 254 740 991 plus tom 1 meldet „Dieser Betrag ist zu groß.“ ohne Ausnahme', () => {
    const overflow = shares(9_007_199_254_740_991, 1, 0);
    expect(findShareError(9_007_199_254_740_991, overflow, participantIds, full)?.message).toBe('Dieser Betrag ist zu groß.');
  });

  it('F-66 AK8: alex 0 bei korrekter Summe ist gültig', () => {
    expect(findShareError(12_000, shares(6000, 6000, 0), participantIds, full)).toBeNull();
  });

  it('F-66 AK9: alex 200 bei Anzahlung 20 % (40 Cent) liegt unter der Stripe-Grenze', () => {
    expect(findShareError(10_000, shares(5800, 4000, 200), participantIds, { mode: 'deposit', depositPercent: 20 })).toEqual({
      message: 'Der Anteil von Alex liegt unter 0,50 € und lässt sich nicht online bezahlen.',
      userId: 'alex',
    });
  });

  it('F-66 AK9: alex 250 bei Anzahlung 20 % (50 Cent) ist gültig', () => {
    expect(findShareError(10_000, shares(5750, 4000, 250), participantIds, { mode: 'deposit', depositPercent: 20 })).toBeNull();
  });

  it('F-66 AK14: ein Anteil für kim, der nicht teilnimmt, meldet „Kim nimmt nicht an diesem Treffen teil.“', () => {
    const withKim: PaymentShare[] = [...shares(6000, 3000, 0).slice(0, 2), { userId: 'kim', displayName: 'Kim', amountCents: 3000 }];
    expect(findShareError(12_000, withKim, participantIds, full)).toEqual({ message: 'Kim nimmt nicht an diesem Treffen teil.', userId: 'kim' });
  });
});

describe('F-66 AK7: parseEuroInput für die Betragsfelder', () => {
  it.each([
    ['33,34', 3334],
    ['33.34', 3334],
    ['33', 3300],
    ['0', 0],
  ])('F-66 AK7: "%s" ergibt %i Cent', (text, cents) => {
    expect(parseEuroInput(text)).toBe(cents);
  });

  it.each(['33,345', '-1', '', 'abc'])('F-66 AK7: "%s" ergibt null', (text) => {
    expect(parseEuroInput(text)).toBeNull();
  });
});

describe('F-66 AK21: eingefrorene Teilnehmerliste', () => {
  const saved = shares(1667, 1667, 1666);

  it('F-66 AK21: Kim tritt bei, Alex tritt aus – die Organisatorin sieht den Hinweis, die Anteile bleiben unverändert', () => {
    expect(describeSplitDrift(saved, ['lea', 'tom', 'kim'])).toBe('Die Teilnehmerliste hat sich seit der Aufteilung geändert.');
    expect(saved.find((share) => share.userId === 'kim')).toBeUndefined();
    expect(saved.find((share) => share.userId === 'alex')?.amountCents).toBe(1666);
  });

  it('F-66 AK21: nur ein Beitritt (Kim) oder nur ein Austritt (Alex) ist ebenfalls eine Änderung', () => {
    expect(describeSplitDrift(saved, ['lea', 'tom', 'alex', 'kim'])).not.toBeNull();
    expect(describeSplitDrift(saved, ['lea', 'tom'])).not.toBeNull();
  });

  it('F-66 AK21: ohne Änderung (auch bei anderer Reihenfolge) ist das Ergebnis null', () => {
    expect(describeSplitDrift(saved, ['lea', 'tom', 'alex'])).toBeNull();
    expect(describeSplitDrift(saved, ['alex', 'lea', 'tom'])).toBeNull();
  });

  it('F-66 AK21: ohne gespeicherte Aufteilung gibt es keinen Hinweis', () => {
    expect(describeSplitDrift([], ['lea', 'tom'])).toBeNull();
  });
});
