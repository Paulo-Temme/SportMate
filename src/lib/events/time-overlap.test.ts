import { describe, expect, it } from 'vitest';
import { describeOverlap, findOverlappingEvent, type OverlapCandidate } from './time-overlap';

// Berliner Zeiten am Donnerstag, 10.12.2026 (Winterzeit, +01:00); der Folgetag ist der 11.12.2026.
const day = (hour: number, date = '2026-12-10') => `${date}T${String(hour).padStart(2, '0')}:00:00+01:00`;

function ownEvent(id: string, startsAt: string, endsAt: string, status: OverlapCandidate['status'] = 'published'): OverlapCandidate & { title: string } {
  return { id, title: `Treffen ${id}`, status, startsAt, endsAt };
}

describe('F-53 AK1: findOverlappingEvent mit halb offenen Zeiträumen [Beginn, Ende)', () => {
  it.each([
    ['gleicher Zeitraum', '17:00–18:00', day(17), day(18), day(17), day(18), true],
    ['Teilüberschneidung', '17:00–19:00', day(18), day(20), day(17), day(19), true],
    ['eigenes Treffen ganz innen', '17:00–20:00', day(18), day(19), day(17), day(20), true],
    ['Ziel ganz innen', '18:00–19:00 im eigenen 17:00–20:00', day(18), day(19), day(17), day(20), true],
    ['Ziel schließt direkt an', '17:00–18:00 vor Ziel 18:00–19:00', day(18), day(19), day(17), day(18), false],
    ['Ziel liegt direkt davor', '18:00–19:00 nach Ziel 17:00–18:00', day(17), day(18), day(18), day(19), false],
    ['gleiche Uhrzeit am Folgetag', '17:00–18:00 am Folgetag', day(17), day(18), day(17, '2026-12-11'), day(18, '2026-12-11'), false],
  ])('F-53 AK1: %s (%s)', (_name, _note, targetStart, targetEnd, ownStart, ownEnd, overlaps) => {
    const own = ownEvent('eigen', ownStart, ownEnd);
    expect(findOverlappingEvent({ startsAt: targetStart, endsAt: targetEnd }, [own])).toBe(overlaps ? own : null);
  });

  it('F-53 AK1: liefert das erste überschneidende Treffen der Liste', () => {
    const early = ownEvent('frueh', day(9), day(10));
    const first = ownEvent('erstes', day(17), day(19));
    const second = ownEvent('zweites', day(18), day(20));
    expect(findOverlappingEvent({ startsAt: day(18), endsAt: day(19) }, [early, first, second])).toBe(first);
  });

  it('F-53 AK1: ohne eigene Treffen gibt es keine Überschneidung (null)', () => {
    expect(findOverlappingEvent({ startsAt: day(17), endsAt: day(18) }, [])).toBeNull();
  });

  it('F-53 AK1: abgesagte Treffen zählen nicht', () => {
    const cancelled = ownEvent('abgesagt', day(17), day(19), 'cancelled');
    expect(findOverlappingEvent({ startsAt: day(18), endsAt: day(20) }, [cancelled])).toBeNull();
    const published = ownEvent('offen', day(17), day(19));
    expect(findOverlappingEvent({ startsAt: day(18), endsAt: day(20) }, [cancelled, published])).toBe(published);
  });

  it('F-53 AK1: das Ziel selbst (gleiche Kennung) zählt nicht, ein anderes mit gleicher Zeit schon', () => {
    const itself = ownEvent('ziel', day(17), day(19));
    const other = ownEvent('anderes', day(17), day(19));
    expect(findOverlappingEvent({ id: 'ziel', startsAt: day(17), endsAt: day(19) }, [itself])).toBeNull();
    expect(findOverlappingEvent({ id: 'ziel', startsAt: day(17), endsAt: day(19) }, [itself, other])).toBe(other);
    expect(findOverlappingEvent({ startsAt: day(17), endsAt: day(19) }, [itself])).toBe(itself);
  });

  it.each([
    ['Beginn leer', '', day(19)],
    ['Ende leer', day(17), ''],
    ['Beginn kein Zeitpunkt', 'bald', day(19)],
    ['Ende kein Zeitpunkt', day(17), 'später'],
    ['beides ungültig', 'x', 'y'],
  ])('F-53 AK1: Treffen ohne gültigen Beginn oder Ende zählen nicht (%s)', (_name, startsAt, endsAt) => {
    expect(findOverlappingEvent({ startsAt: day(18), endsAt: day(19) }, [ownEvent('kaputt', startsAt, endsAt)])).toBeNull();
  });

  it.each([
    ['Beginn leer', '', day(19)],
    ['Ende leer', day(17), ''],
    ['Beginn kein Zeitpunkt', 'bald', day(19)],
    ['Ende kein Zeitpunkt', day(17), 'später'],
  ])('F-53 AK1: ein Ziel ohne gültigen Beginn oder Ende überschneidet nichts (%s)', (_name, startsAt, endsAt) => {
    expect(findOverlappingEvent({ startsAt, endsAt }, [ownEvent('eigen', day(16), day(20))])).toBeNull();
  });

  it('F-53 AK1: ändert die Eingabe nicht', () => {
    const own = [ownEvent('eigen', day(17), day(19))];
    const before = structuredClone(own);
    findOverlappingEvent({ startsAt: day(18), endsAt: day(20) }, own);
    expect(own).toEqual(before);
  });
});

describe('F-53 AK1/AK2: describeOverlap formuliert die Meldung', () => {
  it('F-53 AK2: nennt den Titel des überschneidenden Treffens', () => {
    expect(describeOverlap({ title: 'Fußball am Campus – Anfänger willkommen', startsAt: day(17), endsAt: day(19) })).toBe(
      'Zur selben Zeit bist du schon bei „Fußball am Campus – Anfänger willkommen“ dabei.',
    );
  });
});
