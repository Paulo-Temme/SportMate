import { describe, expect, it } from 'vitest';
import { buildBooking } from '../../../tests/fixtures/sample-venues';
import { doTimesOverlap, findConfirmedConflict } from './booking-conflict';

// Zeiten am 08.12.2026 in UTC; Berliner Zeit = UTC + 1 Stunde.
const at = (berlinClock: string) => {
  const [hours, minutes] = berlinClock.split(':').map(Number);
  return new Date(Date.UTC(2026, 11, 8, hours - 1, minutes)).toISOString();
};

describe('F-35 AK3: Überlappung von Zeitspannen (halboffen)', () => {
  it.each([
    ['19:00–21:00 überlappt 18:00–20:00', '19:00', '21:00', true],
    ['17:59–18:01 überlappt 18:00–20:00', '17:59', '18:01', true],
    ['18:30–19:30 liegt innerhalb', '18:30', '19:30', true],
    ['17:00–21:00 umschließt', '17:00', '21:00', true],
    ['20:00–22:00 beginnt genau zum Ende', '20:00', '22:00', false],
    ['16:00–18:00 endet genau zum Beginn', '16:00', '18:00', false],
  ])('F-35 AK3: %s', (_label, start, end, expected) => {
    expect(doTimesOverlap({ startsAt: at(start), endsAt: at(end) }, { startsAt: at('18:00'), endsAt: at('20:00') })).toBe(expected);
    expect(doTimesOverlap({ startsAt: at('18:00'), endsAt: at('20:00') }, { startsAt: at(start), endsAt: at(end) })).toBe(expected);
  });
});

describe('F-35 AK3: bestätigte Buchung, die einer Bestätigung im Weg steht (NFR-6)', () => {
  const confirmed = buildBooking({ id: 'lea-bestaetigt', status: 'confirmed', startsAt: at('18:00'), endsAt: at('20:00') });

  it('F-35 AK3: findet die bestätigte Buchung 18:00–20:00 für eine Anfrage 19:00–21:00', () => {
    const candidate = buildBooking({ id: 'kim', requesterId: 'kim', startsAt: at('19:00'), endsAt: at('21:00') });
    expect(findConfirmedConflict(candidate, [confirmed, candidate])?.id).toBe('lea-bestaetigt');
  });

  it('F-35 AK3: 20:00–22:00 hat keinen Konflikt', () => {
    const candidate = buildBooking({ id: 'tom', startsAt: at('20:00'), endsAt: at('22:00') });
    expect(findConfirmedConflict(candidate, [confirmed, candidate])).toBeUndefined();
  });

  it('F-35 AK3: andere Halle, angefragte, abgelehnte und stornierte Buchungen stören nicht', () => {
    const candidate = buildBooking({ id: 'kim', startsAt: at('19:00'), endsAt: at('21:00') });
    const others = [
      { ...confirmed, venueId: 'andere-halle' },
      { ...confirmed, id: 'angefragt', status: 'requested' as const },
      { ...confirmed, id: 'abgelehnt', status: 'declined' as const },
      { ...confirmed, id: 'storniert', status: 'cancelled' as const },
    ];
    expect(findConfirmedConflict(candidate, others)).toBeUndefined();
  });

  it('F-35 AK3: eine bereits bestätigte Anfrage kollidiert nicht mit sich selbst', () => {
    expect(findConfirmedConflict(confirmed, [confirmed])).toBeUndefined();
  });
});
