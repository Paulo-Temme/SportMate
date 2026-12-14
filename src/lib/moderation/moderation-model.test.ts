// Unit-Tests der Regeln zu Melden und Blockieren (F-63).
import { describe, expect, it } from 'vitest';
import { createDemoEvents } from '../events/demo-events';
import { haveSharedEvent, isReportReason, moderationMessages, removeBlockedFromUpcoming, reportReasons, shouldBan, validateReport } from './moderation-model';

const now = new Date('2026-12-09T09:00:00Z');
const events = createDemoEvents(now);
const campus = events.find((event) => event.id === 'demo-fussball-campus');

describe('validateReport', () => {
  it('F-63 AK5: Grund „Nicht erschienen“ ohne Text ist gültig', () => {
    expect(validateReport({ reason: 'no_show', details: '' })).toBeNull();
    expect(reportReasons.no_show).toBe('Nicht erschienen');
  });

  it('F-63 AK5: unbekannter Grund und Text über 500 Zeichen werden abgelehnt', () => {
    expect(validateReport({ reason: 'langweilig' as never, details: '' })).toBe(moderationMessages.invalidReason);
    expect(validateReport({ reason: 'other', details: 'x'.repeat(501) })).toBe('Höchstens 500 Zeichen');
    expect(validateReport({ reason: 'other', details: 'x'.repeat(500) })).toBeNull();
  });

  it('F-63 AK5: isReportReason kennt genau die vier Gründe, auch nicht „__proto__“', () => {
    expect(Object.keys(reportReasons)).toEqual(['no_show', 'behavior', 'spam', 'other']);
    expect(isReportReason('spam')).toBe(true);
    expect(isReportReason('__proto__')).toBe(false);
  });
});

describe('shouldBan', () => {
  it('F-63 AK8: zwei verschiedene Meldende sperren nicht, drei schon', () => {
    expect(shouldBan(['lea', 'tom'])).toBe(false);
    expect(shouldBan(['lea', 'tom', 'kim'])).toBe(true);
  });

  it('F-63 AK7/AK8: Wiederholungen derselben Person zählen einmal', () => {
    expect(shouldBan(['lea', 'lea', 'lea', 'tom'])).toBe(false);
  });
});

describe('haveSharedEvent', () => {
  it('F-63 AK6: Organisator und Teilnehmerin desselben Treffens haben ein gemeinsames Treffen', () => {
    expect(campus?.organizerId).toBe('alex');
    expect(haveSharedEvent(events, 'alex', 'kim')).toBe(true);
  });

  it('F-63 AK6: ohne gemeinsames Treffen ergibt es false', () => {
    expect(haveSharedEvent(events, 'alex', 'niemand')).toBe(false);
  });
});

describe('removeBlockedFromUpcoming', () => {
  it('F-63 AK2: entfernt Kim aus den kommenden Treffen von Alex', () => {
    const result = removeBlockedFromUpcoming(events, 'alex', 'kim', now);
    const updated = result.find((event) => event.id === 'demo-fussball-campus');
    expect(updated?.participants.map((member) => member.id)).not.toContain('kim');
  });

  it('F-63 AK2: Treffen anderer Organisatoren und vergangene Treffen bleiben unverändert', () => {
    const result = removeBlockedFromUpcoming(events, 'alex', 'kim', now);
    events.forEach((event, index) => {
      if (event.organizerId !== 'alex') expect(result[index]).toBe(event);
    });
    const later = new Date(new Date(campus?.startsAt ?? now).getTime() + 1000);
    expect(removeBlockedFromUpcoming(events, 'alex', 'kim', later).find((event) => event.id === 'demo-fussball-campus')).toBe(campus);
  });

  it('F-63 AK2: abgesagte Treffen bleiben unverändert', () => {
    const cancelled = events.map((event) => (event.id === 'demo-fussball-campus' ? { ...event, status: 'cancelled' as const } : event));
    const result = removeBlockedFromUpcoming(cancelled, 'alex', 'kim', now);
    expect(result.find((event) => event.id === 'demo-fussball-campus')?.participants.map((member) => member.id)).toContain('kim');
  });
});
