import { describe, expect, it } from 'vitest';
import { createDemoBookings } from '../venues/demo-bookings';
import { createDemoEvents, createDemoPastEvents } from './demo-events';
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

describe('F-32 AK2: Demotreffen mit Mitbringen und Ortsnamen', () => {
  const events = createDemoEvents(moments[0]);

  it('F-32 AK2: hat alle Sportarten, ein ausgebuchtes und eines ohne Altersgruppe', () => {
    expect(new Set(events.map((event) => event.sport)).size).toBe(6);
    expect(events.some((event) => event.participants.length === event.capacity)).toBe(true);
    expect(events.some((event) => event.ageGroup === '')).toBe(true);
  });

  it('F-13 AK3 (geändert, Issue #41): jedes Demotreffen hat einen Ortsnamen und ist kostenlos (Kosten 0)', () => {
    expect(events.every((event) => event.locationName.length > 0)).toBe(true);
    expect(events.every((event) => event.costCents === 0)).toBe(true);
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

  it.each(moments)('F-53 AK5: die Berliner Uhrzeiten und Tage stimmen auch an der Zeitumstellung (jetzt = %s)', (now) => {
    const events = createDemoEvents(now);
    const expected: Array<[string, number, string, string]> = [['demo-volleyball-hafen', 1, '19:00', '21:00']];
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

describe('F-56: vergangenes Demotreffen', () => {
  it.each(moments)('F-56 AK4: Tom hat ein vergangenes Treffen „Feierabendkick“ vor 7 Tagen (jetzt = %s)', (now) => {
    const [kick] = createDemoPastEvents(now);
    expect(kick.title).toBe('Feierabendkick');
    expect(kick.organizerId).toBe('tom');
    expect(Date.parse(kick.endsAt)).toBeLessThan(now.getTime());
    const daysAgo = (Date.parse(`${toBerlinDay(now)}T00:00:00Z`) - Date.parse(`${toBerlinDay(kick.startsAt)}T00:00:00Z`)) / 86_400_000;
    expect(daysAgo).toBe(7);
    expect(kick.participants.map((person) => person.id)).toEqual(['tom', 'sam']);
    expect(findEventInputError(kick, new Date(Date.parse(kick.startsAt) - 3_600_000))).toBeNull();
  });
});

describe('F-66 AK22: festes Demo-Treffen an der Demo-Buchung', () => {
  it.each(moments)('F-66 AK22: „Badminton in der Halle (Testdaten)“ hängt an demo-anfrage-lea, Zeit wie die Buchung (jetzt = %s)', (now) => {
    const event = createDemoEvents(now).find((candidate) => candidate.title === 'Badminton in der Halle (Testdaten)');
    const booking = createDemoBookings(now).find((candidate) => candidate.id === 'demo-anfrage-lea');
    expect(event).toBeDefined();
    expect(event?.bookingId).toBe('demo-anfrage-lea');
    expect(event?.organizerId).toBe('lea');
    expect(event?.participants.map((person) => person.id)).toEqual(['lea', 'tom', 'alex']);
    expect(event?.startsAt).toBe(booking?.startsAt);
    expect(event?.endsAt).toBe(booking?.endsAt);
    expect(event?.status).toBe('published');
    expect(event?.isDemo).toBe(true);
  });

  it('F-66 AK22: genau ein Demo-Treffen ist an demo-anfrage-lea gekoppelt', () => {
    expect(createDemoEvents(moments[0]).filter((event) => event.bookingId === 'demo-anfrage-lea')).toHaveLength(1);
  });
});
