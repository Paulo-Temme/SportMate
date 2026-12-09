import { describe, expect, it } from 'vitest';
import { calculateGuidePriceCents, describeGuidePrice } from './booking-price';
import { describeHourlyPrice } from './venue-presentation';

describe('F-34 AK1: Richtpreis vor dem Absenden', () => {
  it('F-34 AK1: 25 € pro Stunde für 18:00–20:00 ergibt „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“', () => {
    const cents = calculateGuidePriceCents(2500, '2026-12-10T17:00:00.000Z', '2026-12-10T19:00:00.000Z');
    expect(cents).toBe(5000);
    expect(describeGuidePrice(cents)).toBe('Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers');
  });

  it('F-34 AK1: 18:00–19:30 ergibt 37,50 €', () => {
    const cents = calculateGuidePriceCents(2500, '2026-12-10T17:00:00.000Z', '2026-12-10T18:30:00.000Z');
    expect(cents).toBe(3750);
    expect(describeGuidePrice(cents)).toBe('Richtpreis 37,50 € – endgültiger Preis laut Angebot des Betreibers');
  });

  it('F-34 AK1: rundet kaufmännisch auf Cent (29,99 € für 20 Minuten = 10 €)', () => {
    expect(calculateGuidePriceCents(2999, '2026-12-10T17:00:00.000Z', '2026-12-10T17:20:00.000Z')).toBe(1000);
  });

  it('F-34 AK1: kostenlose Halle ergibt 0 €, Ende vor Beginn oder unlesbare Zeit 0 Cent', () => {
    expect(describeGuidePrice(calculateGuidePriceCents(0, '2026-12-10T17:00:00.000Z', '2026-12-10T19:00:00.000Z'))).toBe(
      'Richtpreis 0 € – endgültiger Preis laut Angebot des Betreibers',
    );
    expect(calculateGuidePriceCents(2500, '2026-12-10T19:00:00.000Z', '2026-12-10T17:00:00.000Z')).toBe(0);
    expect(calculateGuidePriceCents(2500, '', '2026-12-10T17:00:00.000Z')).toBe(0);
  });

  it('F-34 AK1: Richtpreis je Stunde auf der Hallen-Seite', () => {
    expect(describeHourlyPrice(2500)).toBe('Richtpreis 25 € pro Stunde');
  });
});
