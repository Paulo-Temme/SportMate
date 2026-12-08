// Unit-Tests der Auswahl und Zählung kommender Treffen für Laufband und Kacheln der Startseite (F-31).
import { describe, expect, it } from 'vitest';
import { buildViewerEvent } from '@/components/test-support/sample-viewer-event';
import { countUpcomingBySport, describeFreeSpots, describeMeetupCount, selectNextEvents } from './upcoming-highlights';

const now = new Date('2026-11-25T10:00:00+01:00');

const later = buildViewerEvent({ id: 'later', startsAt: '2026-11-28T17:00:00.000Z' });
const soon = buildViewerEvent({ id: 'soon', sport: 'Fußball', startsAt: '2026-11-25T15:00:00.000Z' });
const middle = buildViewerEvent({ id: 'middle', sport: 'Laufen', startsAt: '2026-11-26T06:30:00.000Z' });
const past = buildViewerEvent({ id: 'past', startsAt: '2026-11-25T08:00:00.000Z' });
const cancelled = buildViewerEvent({ id: 'cancelled', status: 'cancelled', startsAt: '2026-11-27T17:00:00.000Z' });
const custom = buildViewerEvent({ id: 'custom', sport: 'Padel', startsAt: '2026-11-27T12:00:00.000Z' });

describe('F-31 AK1: nächste kommende Treffen für das Laufband', () => {
  it('F-31 AK1: wählt nur veröffentlichte, noch nicht begonnene Treffen, nach Beginn sortiert und auf die Anzahl begrenzt', () => {
    const input = [later, past, soon, cancelled, middle, custom];
    const before = structuredClone(input);
    expect(selectNextEvents(input, now, 3).map((event) => event.id)).toEqual(['soon', 'middle', 'custom']);
    expect(selectNextEvents(input, now, 10).map((event) => event.id)).toEqual(['soon', 'middle', 'custom', 'later']);
    expect(input).toEqual(before);
  });

  it('F-31 AK1: liefert eine leere Liste ohne kommende Treffen oder bei Anzahl 0', () => {
    expect(selectNextEvents([], now, 5)).toEqual([]);
    expect(selectNextEvents([past, cancelled], now, 5)).toEqual([]);
    expect(selectNextEvents([soon], now, 0)).toEqual([]);
  });

  it('F-31 AK1: ein Treffen genau zum aktuellen Zeitpunkt gilt nicht mehr als kommend', () => {
    const startingNow = buildViewerEvent({ id: 'jetzt', startsAt: now.toISOString() });
    expect(selectNextEvents([startingNow], now, 5)).toEqual([]);
  });

  it('F-31 AK1: freie Plätze kurz: "4 Plätze frei", "1 Platz frei", "Ausgebucht", leer bei fehlender Angabe', () => {
    expect(describeFreeSpots(buildViewerEvent({ capacity: 10, participantCount: 6 }))).toBe('4 Plätze frei');
    expect(describeFreeSpots(buildViewerEvent({ capacity: 10, participantCount: 9 }))).toBe('1 Platz frei');
    expect(describeFreeSpots(buildViewerEvent({ capacity: 10, participantCount: 10 }))).toBe('Ausgebucht');
    expect(describeFreeSpots(buildViewerEvent({ capacity: 0, participantCount: 0 }))).toBe('');
  });
});

describe('F-31 AK2: Anzahl kommender Treffen je Sportart', () => {
  it('F-31 AK2: zählt je feste Sportart nur kommende, veröffentlichte Treffen; Sportarten ohne Treffen haben 0', () => {
    const second = buildViewerEvent({ id: 'later-2', startsAt: '2026-11-29T17:00:00.000Z' });
    const counts = countUpcomingBySport([later, second, soon, past, cancelled, middle, custom], now);
    expect(counts).toEqual({ Fußball: 1, Volleyball: 2, Badminton: 0, Basketball: 0, Laufen: 1, Tischtennis: 0 });
  });

  it('F-31 AK2: Text "3 Treffen", "1 Treffen", "Noch keine Treffen"', () => {
    expect(describeMeetupCount(3)).toBe('3 Treffen');
    expect(describeMeetupCount(1)).toBe('1 Treffen');
    expect(describeMeetupCount(0)).toBe('Noch keine Treffen');
  });
});
