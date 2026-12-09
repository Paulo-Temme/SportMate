// Tests des Erstellen-Entwurfs: Umwandlung der Formularwerte und Prüfung je Schritt über validateEventInput (F-17, F-25).
import { describe, expect, it } from 'vitest';
import { buildEventInput, createDraftFromEvent, createEmptyDraft, findStepErrors, stepOfField, type EventDraft } from './event-draft';

const now = new Date('2026-11-25T10:00:00');

function validDraft(overrides: Partial<EventDraft> = {}): EventDraft {
  return {
    ...createEmptyDraft(now),
    title: 'Volleyball am Abend',
    sport: 'Volleyball',
    date: '2026-11-26',
    startTime: '18:00',
    endTime: '20:00',
    capacity: '8',
    minParticipants: '2',
    level: 'Alle Niveaus',
    meetingPoint: 'Halle Sandberg, Eingang Nord',
    ...overrides,
  };
}

describe('buildEventInput', () => {
  it('F-17 AK1: wandelt Datum, Uhrzeit und Zahlen in die Eingabe der Kernlogik um', () => {
    const input = buildEventInput(validDraft());
    expect(input.startsAt).toBe(new Date('2026-11-26T18:00').toISOString());
    expect(input.endsAt).toBe(new Date('2026-11-26T20:00').toISOString());
    expect(input.capacity).toBe(8);
  });

  it('F-13 AK3 (geändert, Issue #41): der Entwurf hat kein Kostenfeld, neue Treffen werden mit Kosten 0 gespeichert', () => {
    expect(createEmptyDraft(now)).not.toHaveProperty('cost');
    expect(buildEventInput(validDraft()).costCents).toBe(0);
  });
});

describe('BUG-09: Stadt aus der Ortssuche', () => {
  it('BUG-09: die gefundene Adresse der Ortssuche landet im gespeicherten Treffpunkt', () => {
    expect(buildEventInput(validDraft({ placeAddress: '24103 Kiel' })).meetingPoint).toBe('Halle Sandberg, Eingang Nord, 24103 Kiel');
  });

  it('BUG-09: ohne Ortssuche bleibt der Treffpunkt wie eingegeben', () => {
    expect(buildEventInput(validDraft()).meetingPoint).toBe('Halle Sandberg, Eingang Nord');
  });
});

describe('findStepErrors', () => {
  it('F-17 AK1: ein gültiger Entwurf hat in keinem Schritt Fehler', () => {
    expect(findStepErrors(validDraft(), 1, now)).toEqual({});
    expect(findStepErrors(validDraft(), 2, now)).toEqual({});
    expect(findStepErrors(validDraft(), 3, now)).toEqual({});
  });

  it('F-17 AK1: Schritt 1 meldet einen zu kurzen Titel am Feld', () => {
    expect(findStepErrors(validDraft({ title: 'V' }), 1, now)).toHaveProperty('title');
  });

  it('F-17 AK1: Schritt 1 ignoriert Fehler späterer Schritte', () => {
    expect(findStepErrors(validDraft({ meetingPoint: '', date: '' }), 1, now)).toEqual({});
  });

  it('F-17 AK3: Termin in der Vergangenheit wird in Schritt 2 gemeldet', () => {
    const errors = findStepErrors(validDraft({ date: '2026-11-25', startTime: '09:00', endTime: '10:00' }), 2, now);
    expect(errors.startsAt).toBe('Der Termin muss in der Zukunft liegen.');
  });

  it('F-17 AK3: Ende vor Beginn wird in Schritt 2 gemeldet', () => {
    const errors = findStepErrors(validDraft({ startTime: '18:00', endTime: '17:00' }), 2, now);
    expect(errors.endsAt).toBe('Das Ende muss nach dem Beginn liegen.');
  });

  it('F-17 AK2: fehlender Treffpunkt wird in Schritt 3 gemeldet', () => {
    expect(findStepErrors(validDraft({ meetingPoint: '' }), 3, now)).toHaveProperty('meetingPoint');
  });

  it('F-17 AK4: Kapazität 1 oder 51 wird in Schritt 3 gemeldet', () => {
    expect(findStepErrors(validDraft({ capacity: '1', minParticipants: '1' }), 3, now)).toHaveProperty('capacity');
    expect(findStepErrors(validDraft({ capacity: '51' }), 3, now)).toHaveProperty('capacity');
  });

  it('F-25 AK3: Mindestzahl über den Plätzen wird gemeldet', () => {
    expect(findStepErrors(validDraft({ capacity: '8', minParticipants: '9' }), 3, now)).toHaveProperty('minParticipants');
  });
});

describe('stepOfField', () => {
  it('F-17 AK2: ordnet Felder ihrem Schritt zu, damit Serverfehler am richtigen Schritt erscheinen', () => {
    expect(stepOfField('title')).toBe(1);
    expect(stepOfField('startsAt')).toBe(2);
    expect(stepOfField('meetingPoint')).toBe(3);
  });
});

describe('createDraftFromEvent', () => {
  // Vorlage: Donnerstag, 19.11.2026, 18:00–19:30 Uhr (Gerätezeit); heute ist Mittwoch, 25.11.2026.
  const template = {
    title: 'Feierabendkick',
    sport: 'Fußball',
    locationName: 'Campus',
    meetingPoint: 'Sportplatz Campus, Eingang Süd',
    latitude: 54.77,
    longitude: 9.45,
    startsAt: new Date('2026-11-19T18:00:00').toISOString(),
    endsAt: new Date('2026-11-19T19:30:00').toISOString(),
    capacity: 12,
    minParticipants: 4,
    level: 'Anfänger',
    ageGroup: '20–25',
    costCents: 350,
    bringAlong: 'Hallenschuhe',
    description: 'Lockeres Spiel',
    bookingId: 'b-alt',
  } as const;

  it('F-56 AK3: übernimmt alle Angaben des alten Treffens, Uhrzeiten in Gerätezeit', () => {
    const draft = createDraftFromEvent({ ...template }, now);
    expect(draft).toMatchObject({
      title: 'Feierabendkick',
      sport: 'Fußball',
      locationName: 'Campus',
      meetingPoint: 'Sportplatz Campus, Eingang Süd',
      latitude: 54.77,
      longitude: 9.45,
      startTime: '18:00',
      endTime: '19:30',
      capacity: '12',
      minParticipants: '4',
      level: 'Anfänger',
      ageGroup: '20–25',
      bringAlong: 'Hallenschuhe',
      description: 'Lockeres Spiel',
    });
  });

  it('F-56 AK3: schlägt als Datum den nächsten gleichen Wochentag nach heute vor', () => {
    expect(createDraftFromEvent({ ...template }, now).date).toBe('2026-11-26');
    expect(createDraftFromEvent({ ...template }, new Date('2026-11-26T08:00:00')).date).toBe('2026-12-03');
  });

  it('F-56 AK3 / F-13 AK3 (geändert, Issue #41): übernimmt weder Hallenbuchung noch Kosten, das neue Treffen kostet 0', () => {
    const draft = createDraftFromEvent({ ...template, costCents: 500 }, now);
    expect(draft.bookingId).toBeUndefined();
    expect(draft).not.toHaveProperty('cost');
    expect(buildEventInput(draft).costCents).toBe(0);
  });

  it('F-56 AK3: der vorausgefüllte Entwurf ist ohne Änderung gültig', () => {
    expect(findStepErrors(createDraftFromEvent({ ...template }, now), 3, now)).toEqual({});
  });
});
