// Tests für "Meine Treffen": Schilder der Karte, nächstes Treffen, Countdown und Vorschläge im Leerzustand (F-54).
import { describe, expect, it } from 'vitest';
import { buildViewerEvent } from '@/components/test-support/sample-viewer-event';
import { describeCountdown, describeMyEventBadges, findNextEvent, isPastEvent, pickSuggestedEvents, selectTabEvents } from './my-events-overview';

const now = new Date('2026-12-08T10:00:00.000Z'); // Di, 08.12.2026, 11:00 Uhr Berliner Zeit

describe('describeMyEventBadges', () => {
  it('F-54 AK5: Teilnahme ergibt "Angemeldet"', () => {
    expect(describeMyEventBadges(buildViewerEvent({ isViewerParticipant: true }))).toEqual([{ label: 'Angemeldet', tone: 'ok' }]);
  });

  it('F-54 AK5: eigene Treffen ergeben "Ich organisiere"', () => {
    expect(describeMyEventBadges(buildViewerEvent({ isViewerOrganizer: true, isViewerParticipant: true }))).toEqual([
      { label: 'Ich organisiere', tone: 'neutral' },
    ]);
  });

  it('F-54 AK5: abgesagte Treffen ergeben "Abgesagt", auch für die Organisatorin', () => {
    expect(describeMyEventBadges(buildViewerEvent({ isViewerOrganizer: true, status: 'cancelled' }))).toEqual([{ label: 'Abgesagt', tone: 'danger' }]);
  });

  it('F-54 AK5: gekoppelte Hallenbuchung ergibt zusätzlich "Halle gebucht"', () => {
    expect(describeMyEventBadges(buildViewerEvent({ isViewerParticipant: true, bookingId: 'b-1' }))).toEqual([
      { label: 'Angemeldet', tone: 'ok' },
      { label: 'Halle gebucht', tone: 'info' },
    ]);
  });
});

describe('findNextEvent', () => {
  const later = buildViewerEvent({ id: 'spaeter', startsAt: '2026-12-10T17:00:00.000Z', endsAt: '2026-12-10T18:00:00.000Z' });
  const sooner = buildViewerEvent({ id: 'frueher', startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T18:00:00.000Z' });

  it('F-54 AK6: liefert das früheste kommende Treffen, unabhängig von der Reihenfolge', () => {
    expect(findNextEvent([later, sooner], now)?.id).toBe('frueher');
  });

  it('F-54 AK6: überspringt abgesagte und schon begonnene Treffen', () => {
    const cancelled = buildViewerEvent({ id: 'abgesagt', status: 'cancelled', startsAt: '2026-12-08T12:00:00.000Z' });
    const running = buildViewerEvent({ id: 'laeuft', startsAt: '2026-12-08T09:30:00.000Z', endsAt: '2026-12-08T11:00:00.000Z' });
    expect(findNextEvent([cancelled, running, later], now)?.id).toBe('spaeter');
  });

  it('F-54 AK6: ohne kommendes Treffen null', () => {
    expect(findNextEvent([], now)).toBeNull();
    expect(findNextEvent([buildViewerEvent({ startsAt: '2026-12-01T10:00:00.000Z' })], now)).toBeNull();
  });
});

describe('describeCountdown', () => {
  it('F-54 AK7: unter einer Stunde in Minuten ("in 25 Min.")', () => {
    expect(describeCountdown('2026-12-08T10:25:00.000Z', now)).toBe('in 25 Min.');
  });

  it('F-54 AK7: am selben Tag in vollen Stunden ("in 2 Std.")', () => {
    expect(describeCountdown('2026-12-08T12:10:00.000Z', now)).toBe('in 2 Std.');
  });

  it('F-54 AK7: am nächsten Tag "morgen", danach "in n Tagen"', () => {
    expect(describeCountdown('2026-12-09T17:00:00.000Z', now)).toBe('morgen');
    expect(describeCountdown('2026-12-11T17:00:00.000Z', now)).toBe('in 3 Tagen');
  });

  it('F-54 AK7: kurz nach Mitternacht Berliner Zeit zählt schon als morgen', () => {
    expect(describeCountdown('2026-12-08T23:30:00.000Z', new Date('2026-12-08T21:00:00.000Z'))).toBe('morgen');
  });

  it('F-54 AK7: begonnene Treffen ergeben "jetzt"', () => {
    expect(describeCountdown('2026-12-08T09:00:00.000Z', now)).toBe('jetzt');
  });
});

describe('pickSuggestedEvents', () => {
  const at = (id: string, day: string, extra = {}) =>
    buildViewerEvent({ id, startsAt: `2026-12-${day}T17:00:00.000Z`, endsAt: `2026-12-${day}T18:00:00.000Z`, ...extra });

  it('F-54 AK8: liefert bis zu drei kommende Treffen, früheste zuerst', () => {
    const events = [at('d', '12'), at('a', '09'), at('c', '11'), at('b', '10')];
    expect(pickSuggestedEvents(events, now).map((event) => event.id)).toEqual(['a', 'b', 'c']);
  });

  it('F-54 AK8: lässt eigene, abgesagte, ausgebuchte und vergangene Treffen weg', () => {
    const events = [
      at('eigen', '09', { isViewerParticipant: true }),
      at('organisiert', '09', { isViewerOrganizer: true }),
      at('abgesagt', '09', { status: 'cancelled' }),
      at('voll', '09', { participantCount: 10, capacity: 10 }),
      at('vorbei', '01'),
      at('passt', '10'),
    ];
    expect(pickSuggestedEvents(events, now).map((event) => event.id)).toEqual(['passt']);
  });
});

describe('isPastEvent', () => {
  it('F-56 AK1: ein Treffen ist vergangen, sobald sein Ende erreicht ist', () => {
    const ended = buildViewerEvent({ startsAt: '2026-12-08T07:00:00.000Z', endsAt: '2026-12-08T09:00:00.000Z' });
    const running = buildViewerEvent({ startsAt: '2026-12-08T09:00:00.000Z', endsAt: '2026-12-08T11:00:00.000Z' });
    const endsNow = buildViewerEvent({ startsAt: '2026-12-08T08:00:00.000Z', endsAt: '2026-12-08T10:00:00.000Z' });
    expect(isPastEvent(ended, now)).toBe(true);
    expect(isPastEvent(endsNow, now)).toBe(true);
    expect(isPastEvent(running, now)).toBe(false);
  });
});

describe('selectTabEvents', () => {
  const past = (id: string, day: string, extra = {}) =>
    buildViewerEvent({ id, startsAt: `2026-12-${day}T17:00:00.000Z`, endsAt: `2026-12-${day}T18:00:00.000Z`, ...extra });
  const events = [
    past('kommend-teil', '10', { isViewerParticipant: true }),
    past('kommend-orga', '11', { isViewerOrganizer: true, isViewerParticipant: true }),
    past('vorbei-teil', '01', { isViewerParticipant: true }),
    past('vorbei-orga', '05', { isViewerOrganizer: true, isViewerParticipant: true }),
    past('vorbei-abgesagt', '03', { isViewerOrganizer: true, status: 'cancelled' }),
  ];

  it('F-56 AK2: "Ich nehme teil" und "Ich organisiere" zeigen nur nicht vergangene Treffen', () => {
    expect(selectTabEvents(events, 'participating', now).map((event) => event.id)).toEqual(['kommend-teil']);
    expect(selectTabEvents(events, 'organizing', now).map((event) => event.id)).toEqual(['kommend-orga']);
  });

  it('F-56 AK2: "Vergangen" zeigt vergangene Treffen beider Rollen, neueste zuerst', () => {
    expect(selectTabEvents(events, 'past', now).map((event) => event.id)).toEqual(['vorbei-orga', 'vorbei-abgesagt', 'vorbei-teil']);
  });
});
