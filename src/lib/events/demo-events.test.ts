import { describe, expect, it } from 'vitest';
import { createDemoEvents } from './demo-events';
import { isDemoPerson } from './demo-people';
import { emptyFilters } from './event-model';
import { searchEvents, toBerlinDay } from './event-search';
import { findEventInputError } from './event-validation';
import { toViewerEvent, type StoredEvent } from './stored-event';

const asGuest = (events: StoredEvent[]) => events.map((event) => toViewerEvent(event, null));

// Verschiedene Tageszeiten, auch an der Zeitumstellung (25.10.2026) und kurz vor Mitternacht.
const moments = [
  '2026-10-26T07:00:00Z',
  '2026-10-26T15:30:00Z',
  '2026-10-26T21:40:00Z',
  '2026-10-24T22:30:00Z',
  '2026-07-01T20:30:00Z',
  '2026-03-28T23:00:00Z',
].map((iso) => new Date(iso));

describe('F-00 AK6: Demodaten relativ zum aktuellen Datum', () => {
  it.each(moments)('F-00 AK6: hat heute und morgen Treffer (jetzt = %s)', (now) => {
    const events = asGuest(createDemoEvents(now));
    expect(searchEvents(events, { ...emptyFilters, period: 'today' }, now).length).toBeGreaterThanOrEqual(1);
    expect(searchEvents(events, { ...emptyFilters, period: 'tomorrow' }, now).length).toBeGreaterThanOrEqual(2);
  });

  it('F-00 AK6: legt Treffen zur Berliner Uhrzeit an, auch an der Zeitumstellung', () => {
    const now = new Date('2026-10-24T10:00:00Z');
    const football = createDemoEvents(now).find((event) => event.id === 'demo-fussball-campus') as StoredEvent;
    expect(football.startsAt).toBe('2026-10-25T16:00:00.000Z');
    expect(toBerlinDay(football.startsAt)).toBe('2026-10-25');
  });

  it('F-00 AK6: alle Demotreffen sind gültig, eindeutig und nutzen nur Demopersonen', () => {
    const now = moments[0];
    const events = createDemoEvents(now);
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length);
    for (const event of events) {
      expect(findEventInputError(event, now)).toBeNull();
      expect(event.id.startsWith('demo-')).toBe(true);
      const memberIds = event.participants.map((person) => person.id);
      expect([event.organizerId, ...memberIds].every(isDemoPerson)).toBe(true);
      expect(memberIds).toContain(event.organizerId);
      expect(event.isDemo).toBe(true);
      expect(event.organizerName.length).toBeGreaterThan(1);
    }
  });

  it('F-00 AK6: enthält ein ausgebuchtes und ein abgesagtes Treffen', () => {
    const events = createDemoEvents(moments[0]);
    expect(events.some((event) => event.participants.length === event.capacity)).toBe(true);
    expect(events.filter((event) => event.status === 'cancelled')).toHaveLength(1);
  });

  it('F-00 AK6: liefert bei jedem Aufruf frische Objekte', () => {
    const first = createDemoEvents(moments[0]);
    first[0].participants.push({ id: 'lea', displayName: 'Lea' });
    expect(createDemoEvents(moments[0])[0].participants.map((person) => person.id)).not.toContain('lea');
  });

  it('F-00 AK6: erkennt nur echte Demopersonen', () => {
    expect(isDemoPerson('lea')).toBe(true);
    for (const userId of ['', 'unbekannt', '__proto__', 'constructor']) expect(isDemoPerson(userId)).toBe(false);
  });
});

describe('F-32 AK2: Demotreffen mit Kosten, Mitbringen und Ortsnamen', () => {
  const events = createDemoEvents(moments[0]);

  it('F-32 AK2: hat alle Sportarten, ein ausgebuchtes und eines ohne Altersgruppe', () => {
    expect(new Set(events.map((event) => event.sport)).size).toBe(6);
    expect(events.some((event) => event.participants.length === event.capacity)).toBe(true);
    expect(events.some((event) => event.ageGroup === '')).toBe(true);
  });

  it('F-13 AK1: jedes Demotreffen hat einen Ortsnamen, mindestens eines kostet etwas und eines ist kostenlos', () => {
    expect(events.every((event) => event.locationName.length > 0)).toBe(true);
    expect(events.some((event) => event.costCents > 0)).toBe(true);
    expect(events.some((event) => event.costCents === 0)).toBe(true);
    expect(events.some((event) => event.bringAlong.length > 0)).toBe(true);
  });

  it('F-32 AK2: ein Treffen heißt Anfänger willkommen', () => {
    expect(events.some((event) => event.title.includes('Anfänger willkommen'))).toBe(true);
  });
});

describe('F-53: Demotreffen ohne Überschneidung', () => {
  const berlinClock = (iso: string) =>
    new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
  const dayOffset = (iso: string, now: Date) => (Date.parse(`${toBerlinDay(iso)}T00:00:00Z`) - Date.parse(`${toBerlinDay(now)}T00:00:00Z`)) / 86_400_000;
  const find = (events: StoredEvent[], id: string) => events.find((event) => event.id === id) as StoredEvent;

  it('F-53 AK5: Volleyball an der Hafenspitze liegt morgen 19:00–21:00 (im Winter 18:00–20:00 UTC)', () => {
    const volleyball = find(createDemoEvents(moments[0]), 'demo-volleyball-hafen');
    expect(volleyball.startsAt).toBe('2026-10-27T18:00:00.000Z');
    expect(volleyball.endsAt).toBe('2026-10-27T20:00:00.000Z');
  });

  it('F-53 AK5: Badminton zu zweit liegt übermorgen 17:00–18:00 und Tischtennis in der Duburg übermorgen 19:00–21:00', () => {
    const events = createDemoEvents(moments[0]);
    const badminton = find(events, 'demo-badminton-halle');
    const tableTennis = find(events, 'demo-tischtennis-duburg');
    expect([badminton.startsAt, badminton.endsAt]).toEqual(['2026-10-28T16:00:00.000Z', '2026-10-28T17:00:00.000Z']);
    expect([tableTennis.startsAt, tableTennis.endsAt]).toEqual(['2026-10-28T18:00:00.000Z', '2026-10-28T20:00:00.000Z']);
  });

  it.each(moments)('F-53 AK5: die Berliner Uhrzeiten und Tage stimmen auch an der Zeitumstellung (jetzt = %s)', (now) => {
    const events = createDemoEvents(now);
    const expected: Array<[string, number, string, string]> = [
      ['demo-volleyball-hafen', 1, '19:00', '21:00'],
      ['demo-badminton-halle', 2, '17:00', '18:00'],
      ['demo-tischtennis-duburg', 2, '19:00', '21:00'],
    ];
    for (const [id, days, from, to] of expected) {
      const event = find(events, id);
      expect([dayOffset(event.startsAt, now), berlinClock(event.startsAt), berlinClock(event.endsAt)]).toEqual([days, from, to]);
    }
  });

  it.each(moments)('F-53 AK5: keine Demo-Person ist in zwei überschneidenden, nicht abgesagten Treffen (jetzt = %s)', (now) => {
    const active = createDemoEvents(now).filter((event) => event.status !== 'cancelled');
    const people = new Set(active.flatMap((event) => event.participants.map((person) => person.id)));
    for (const personId of people) {
      const mine = active.filter((event) => event.participants.some((person) => person.id === personId));
      for (const [index, first] of mine.entries()) {
        for (const second of mine.slice(index + 1)) {
          const overlaps = Date.parse(first.startsAt) < Date.parse(second.endsAt) && Date.parse(second.startsAt) < Date.parse(first.endsAt);
          expect(overlaps, `${personId}: ${first.title} und ${second.title}`).toBe(false);
        }
      }
    }
  });
});
