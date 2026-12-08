// Tests der Anzeigetexte einer Treffen-Karte: Termin, Niveau und Dauer, Plätze als Kreise, Preisfeld (F-54).
import { describe, expect, it } from 'vitest';
import { buildPlaceDots, describeCardPrice, describeLevelAndDuration, formatCardSchedule } from './event-card-details';

describe('formatCardSchedule', () => {
  it('F-54 AK1: zeigt Wochentag, Datum und Uhrzeit in Berliner Zeit ("Do, 10.12. | 18:00 Uhr")', () => {
    expect(formatCardSchedule('2026-12-10T17:00:00.000Z')).toBe('Do, 10.12. | 18:00 Uhr');
  });

  it('F-54 AK1: rechnet die Sommerzeit richtig um', () => {
    expect(formatCardSchedule('2026-06-05T07:30:00.000Z')).toBe('Fr, 05.06. | 09:30 Uhr');
  });

  it('F-54 AK1: wirft RangeError bei ungültigem Datum', () => {
    expect(() => formatCardSchedule('kein Datum')).toThrow(RangeError);
  });
});

describe('describeLevelAndDuration', () => {
  it('F-54 AK2: zeigt Niveau und Dauer aus Beginn und Ende ("Anfänger · 90 min")', () => {
    expect(describeLevelAndDuration({ level: 'Anfänger', startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T18:30:00.000Z' })).toBe(
      'Anfänger · 90 min',
    );
  });

  it('F-54 AK2: lässt die Dauer weg, wenn das Ende nicht nach dem Beginn liegt oder ungültig ist', () => {
    expect(describeLevelAndDuration({ level: 'Erfahren', startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T17:00:00.000Z' })).toBe('Erfahren');
    expect(describeLevelAndDuration({ level: 'Erfahren', startsAt: '2026-12-10T17:00:00.000Z', endsAt: '' })).toBe('Erfahren');
  });
});

describe('buildPlaceDots', () => {
  it('F-54 AK3: wenige Plätze erscheinen alle als Kreise, belegte gefüllt, freie mit "+"', () => {
    expect(buildPlaceDots({ participantCount: 2, capacity: 4 })).toEqual({ filled: 2, open: 2, more: 0, label: '2/4' });
  });

  it('F-54 AK3: viele Plätze zeigen höchstens drei Kreise und "+n" für den Rest ("3/8")', () => {
    expect(buildPlaceDots({ participantCount: 3, capacity: 8 })).toEqual({ filled: 3, open: 0, more: 5, label: '3/8' });
    expect(buildPlaceDots({ participantCount: 0, capacity: 12 })).toEqual({ filled: 0, open: 3, more: 9, label: '0/12' });
    expect(buildPlaceDots({ participantCount: 1, capacity: 5 })).toEqual({ filled: 1, open: 2, more: 2, label: '1/5' });
  });

  it('F-54 AK3: volles Treffen zeigt nur gefüllte Kreise und den Rest', () => {
    expect(buildPlaceDots({ participantCount: 6, capacity: 6 })).toEqual({ filled: 3, open: 0, more: 3, label: '6/6' });
  });

  it('F-54 AK3: liefert null bei unvollständigen oder widersprüchlichen Angaben', () => {
    expect(buildPlaceDots({ participantCount: 3, capacity: 0 })).toBeNull();
    expect(buildPlaceDots({ participantCount: 9, capacity: 8 })).toBeNull();
    expect(buildPlaceDots({ participantCount: -1, capacity: 8 })).toBeNull();
    expect(buildPlaceDots({ participantCount: 1.5, capacity: 8 })).toBeNull();
  });
});

describe('describeCardPrice', () => {
  it('F-54 AK4: 0 Cent ergibt "Kostenlos"', () => {
    expect(describeCardPrice(0)).toBe('Kostenlos');
  });

  it('F-54 AK4: ganze Euro ohne Nachkommastellen, sonst mit Komma', () => {
    expect(describeCardPrice(500)).toBe('5 €');
    expect(describeCardPrice(350)).toBe('3,50 €');
  });

  it('F-54 AK4: ungültige Werte ergeben "Preis offen"', () => {
    expect(describeCardPrice(-1)).toBe('Preis offen');
    expect(describeCardPrice(1.5)).toBe('Preis offen');
    expect(describeCardPrice(undefined)).toBe('Preis offen');
  });
});
