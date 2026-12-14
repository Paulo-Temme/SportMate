import { describe, expect, it } from 'vitest';
import { validInput } from '../../../tests/fixtures/sample-events';
import { EventError } from '../events/event-error';
import { emptyFilters } from '../events/event-model';
import { createMemoryStorage, type KeyValueStorage } from './key-value-storage';
import { LocalEventRepository } from './local-event-repository';
import { LocalSession } from './local-session';

const storageKey = 'sportmate.events.v2';
const lea = { id: 'lea', displayName: 'Lea', email: null };
const tom = { id: 'tom', displayName: 'Tom', email: null };
const mia = { id: 'mia', displayName: 'Mia', email: null };

function createRepository(now: Date, storage: KeyValueStorage = createMemoryStorage(), session = new LocalSession()) {
  let counter = 0;
  const repository = new LocalEventRepository({ storage, session, now: () => now, createId: () => `eigen-${++counter}` });
  return { repository, session };
}

function signedIn(now: Date, user = lea, storage: KeyValueStorage = createMemoryStorage()) {
  const setup = createRepository(now, storage);
  setup.session.setUser(user);
  return setup;
}

describe('F-32: lokaler Datenzugriff', () => {
  const now = new Date('2026-10-26T11:00:00Z');

  it('F-32 AK2: startet als Gast mit Demotreffen', async () => {
    const { repository } = createRepository(now);
    expect(await repository.getCurrentUserId()).toBeNull();
    const events = await repository.listEvents();
    expect(events.length).toBeGreaterThanOrEqual(6);
    expect(events.every((event) => event.status === 'published' && event.isDemo)).toBe(true);
    expect(events.every((event) => !event.isViewerParticipant && !event.isViewerOrganizer)).toBe(true);
    expect(await repository.getEvent('demo-fussball-campus')).not.toBeNull();
    expect(await repository.getEvent('gibt-es-nicht')).toBeNull();
  });

  it('F-32: speichert Änderungen im übergebenen Speicher', async () => {
    const storage = createMemoryStorage();
    await signedIn(now, lea, storage).repository.joinEvent('demo-badminton-halle');
    const reloaded = signedIn(now, lea, storage).repository;
    const event = await reloaded.getEvent('demo-badminton-halle');
    expect(event?.participantCount).toBe(2);
    expect(event?.isViewerParticipant).toBe(true);
  });

  it('F-01: liest die angemeldete Person aus der geteilten Sitzung', async () => {
    const { repository, session } = createRepository(now);
    session.setUser(tom);
    expect(await repository.getCurrentUserId()).toBe('tom');
    session.setUser(null);
    expect(await repository.getCurrentUserId()).toBeNull();
  });

  it('F-02 AK2: Gäste können nichts ändern', async () => {
    const { repository } = createRepository(now);
    await expect(repository.joinEvent('demo-badminton-halle')).rejects.toThrow('anmelden');
    await expect(repository.createEvent(validInput)).rejects.toThrow('anmelden');
    expect((await repository.getEvent('demo-badminton-halle'))?.participantCount).toBe(1);
  });

  it('F-22: meldet unbekannte Treffen', async () => {
    const { repository } = signedIn(now);
    await expect(repository.joinEvent('gibt-es-nicht')).rejects.toThrow('gibt es nicht');
    await expect(repository.leaveEvent('gibt-es-nicht')).rejects.toThrow('gibt es nicht');
    await expect(repository.cancelEvent('gibt-es-nicht')).rejects.toThrow('gibt es nicht');
    expect(await repository.listParticipants('gibt-es-nicht')).toEqual([]);
  });

  it('F-32: befüllt beschädigte oder fremde Daten neu', async () => {
    for (const content of ['kein json', '{"version":1}', 'null']) {
      const storage = createMemoryStorage();
      storage.setItem(storageKey, content);
      expect((await createRepository(now, storage).repository.listEvents()).length).toBeGreaterThan(3);
    }
  });

  it('F-32: erneuert Demotreffen an einem neuen Tag und behält eigene Treffen', async () => {
    const storage = createMemoryStorage();
    const created = await signedIn(now, lea, storage).repository.createEvent(validInput);
    const nextDay = new Date('2026-10-27T09:00:00Z');
    const { repository } = signedIn(nextDay, lea, storage);
    expect(await repository.getEvent(created.id)).toEqual(created);
    const today = await repository.listEvents({ ...emptyFilters, period: 'today' });
    expect(today.length).toBeGreaterThanOrEqual(1);
  });

  it('F-17 AK1: neues Treffen hat Belegung 1 und die Person als Organisatorin', async () => {
    const { repository } = signedIn(now);
    const created = await repository.createEvent(validInput);
    expect(created).toMatchObject({ participantCount: 1, isViewerParticipant: true, isViewerOrganizer: true, organizerName: 'Lea', isDemo: false });
  });

  it('F-20 AK1 (F-03 AK9: mit Kennung für den Profil-Link): Teilnehmende sehen die Anzeigenamen, Organisator zuerst', async () => {
    const { repository } = signedIn(now, { id: 'kim', displayName: 'Kim', email: null });
    expect(await repository.listParticipants('demo-fussball-campus')).toEqual([
      { userId: 'alex', displayName: 'Alex', isOrganizer: true },
      { userId: 'kim', displayName: 'Kim', isOrganizer: false },
      { userId: 'sam', displayName: 'Sam', isOrganizer: false },
      { userId: 'nora', displayName: 'Nora', isOrganizer: false },
      { userId: 'emi', displayName: 'Emi', isOrganizer: false },
    ]);
  });

  it('F-20 AK2: Nicht-Teilnehmende und Gäste sehen keine Namen', async () => {
    expect(await signedIn(now).repository.listParticipants('demo-fussball-campus')).toEqual([]);
    expect(await createRepository(now).repository.listParticipants('demo-fussball-campus')).toEqual([]);
  });
});

describe('F-53: keine Teilnahme an zeitlich überschneidenden Treffen (lokaler Modus)', () => {
  const now = new Date('2026-10-26T11:00:00Z');
  // Lea und Tom sind seit F-66 morgen 18–20 im Demo-Treffen „Badminton in der Halle“. Diese Tests brauchen Personen ohne Termin,
  // darum stehen hier freie Demo-Konten für „Lea“ und „Tom“; die Aussagen (Überschneidung 17–19 / 18–20 / 19–21) bleiben dieselben.
  const lea = { id: 'jule', displayName: 'Jule', email: null };
  const tom = { id: 'ben', displayName: 'Ben', email: null };
  const overlapMessage = (title: string) => `Zur selben Zeit bist du schon bei „${title}“ dabei.`;
  // Berliner Zeit am Dienstag, 27.10.2026 (Winterzeit).
  const at = (hour: number) => `2026-10-27T${String(hour).padStart(2, '0')}:00:00+01:00`;
  const meeting = (title: string, from: number, to: number) => ({ ...validInput, title, startsAt: at(from), endsAt: at(to) });

  /** Ein Repository je Person über demselben Speicher; Kennungen der neuen Treffen nennt der Test. */
  function setup() {
    const storage = createMemoryStorage();
    const forUser = (user: typeof lea, ...ids: string[]) => {
      const session = new LocalSession();
      session.setUser(user);
      const queue = [...ids];
      return new LocalEventRepository({ storage, session, now: () => now, createId: () => queue.shift() ?? 'zu-viele-ids' });
    };
    return { forUser };
  }

  it('F-53 AK3: Organisatorin eines Treffens 17–19 kann keinem Treffen 18–20 beitreten, die Zahl bleibt gleich', async () => {
    const { forUser } = setup();
    await forUser(tom, 'tom-18-20').createEvent(meeting('Tom Abendrunde', 18, 20));
    const leaRepository = forUser(lea, 'lea-17-19');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    await expect(leaRepository.joinEvent('tom-18-20')).rejects.toThrow(overlapMessage('Leas Training'));
    await expect(leaRepository.joinEvent('tom-18-20')).rejects.toBeInstanceOf(EventError);
    const after = await leaRepository.getEvent('tom-18-20');
    expect(after).toMatchObject({ participantCount: 1, isViewerParticipant: false });
    expect(await leaRepository.listParticipants('tom-18-20')).toEqual([]);
  });

  it('F-53 AK3: auch wer einem Treffen 17–19 beigetreten ist, kann keinem Treffen 18–20 beitreten', async () => {
    const { forUser } = setup();
    await forUser(tom, 'tom-17-19').createEvent(meeting('Tom Nachmittag', 17, 19));
    await forUser(mia, 'mia-18-20').createEvent(meeting('Mia Abendrunde', 18, 20));
    const leaRepository = forUser(lea);
    await leaRepository.joinEvent('tom-17-19');
    await expect(leaRepository.joinEvent('mia-18-20')).rejects.toThrow(overlapMessage('Tom Nachmittag'));
    expect((await leaRepository.getEvent('mia-18-20'))?.participantCount).toBe(1);
  });

  it('F-53 AK3: einem direkt anschließenden Treffen 19–21 kann sie beitreten', async () => {
    const { forUser } = setup();
    await forUser(tom, 'tom-19-21').createEvent(meeting('Tom Spätrunde', 19, 21));
    const leaRepository = forUser(lea, 'lea-17-19');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    expect(await leaRepository.joinEvent('tom-19-21')).toMatchObject({ participantCount: 2, isViewerParticipant: true });
  });

  it('F-53 AK3: ein abgesagtes eigenes Treffen sperrt den Beitritt nicht', async () => {
    const { forUser } = setup();
    await forUser(tom, 'tom-18-20').createEvent(meeting('Tom Abendrunde', 18, 20));
    const leaRepository = forUser(lea, 'lea-17-19');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    await leaRepository.cancelEvent('lea-17-19');
    expect(await leaRepository.joinEvent('tom-18-20')).toMatchObject({ participantCount: 2, isViewerParticipant: true });
  });

  it('F-53 AK3: Beitritt zu Demo-Treffen wird gegen eigene Treffen geprüft (Fußball 17–19 gesperrt, Volkspark heute möglich)', async () => {
    const { forUser } = setup();
    const leaRepository = forUser(lea, 'lea-18-20');
    await leaRepository.createEvent(meeting('Leas Abendrunde', 18, 20));
    await expect(leaRepository.joinEvent('demo-fussball-campus')).rejects.toThrow(overlapMessage('Leas Abendrunde'));
    expect((await leaRepository.getEvent('demo-fussball-campus'))?.participantCount).toBe(5);
    expect((await leaRepository.joinEvent('demo-laufen-volkspark')).isViewerParticipant).toBe(true);
  });

  it('F-53 AK3 (REV-01): erneuter Beitritt bleibt ohne Fehler und Wirkung, auch wenn schon eine Überschneidung gespeichert ist', async () => {
    const storage = createMemoryStorage();
    const forUser = (user: typeof lea, ...ids: string[]) => {
      const session = new LocalSession();
      session.setUser(user);
      return new LocalEventRepository({ storage, session, now: () => now, createId: () => ids.shift() ?? 'zu-viele-ids' });
    };
    await forUser(tom, 'tom-17-19').createEvent(meeting('Tom Nachmittag', 17, 19));
    await forUser(mia, 'mia-18-20').createEvent(meeting('Mia Abendrunde', 18, 20));
    // Altbestand aus der Zeit vor F-53: Lea steht schon in beiden überschneidenden Treffen.
    const state = JSON.parse(storage.getItem(storageKey) ?? '{}');
    for (const event of state.events) if (event.id === 'tom-17-19' || event.id === 'mia-18-20') event.participants.push({ id: lea.id, displayName: lea.displayName });
    storage.setItem(storageKey, JSON.stringify(state));
    const leaRepository = forUser(lea);
    expect(await leaRepository.joinEvent('tom-17-19')).toMatchObject({ participantCount: 2, isViewerParticipant: true });
    expect(await leaRepository.joinEvent('mia-18-20')).toMatchObject({ participantCount: 2, isViewerParticipant: true });
    expect(await leaRepository.listParticipants('mia-18-20')).toHaveLength(2);
  });

  it('F-53 AK3 (REV-01): ein volles Treffen meldet die Ausgebucht-Meldung, nicht die Überschneidung', async () => {
    const { forUser } = setup();
    const miaRepository = forUser(mia, 'mia-18-20');
    await miaRepository.createEvent({ ...meeting('Mia Abendrunde', 18, 20), capacity: 2, minParticipants: 2 });
    await forUser(tom).joinEvent('mia-18-20');
    const leaRepository = forUser(lea, 'lea-17-19');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    await expect(leaRepository.joinEvent('mia-18-20')).rejects.toThrow('Leider gerade ausgebucht.');
    expect((await leaRepository.getEvent('mia-18-20'))?.participantCount).toBe(2);
  });

  it('F-53 AK4: createEvent 18–20 wirft bei eigenem Treffen 17–19 den Fehler und speichert nichts', async () => {
    const { forUser } = setup();
    const leaRepository = forUser(lea, 'lea-17-19', 'lea-18-20');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    const before = await leaRepository.listEvents({ ...emptyFilters, mine: true });
    const rejected = leaRepository.createEvent(meeting('Leas Abendrunde', 18, 20));
    await expect(rejected).rejects.toBeInstanceOf(EventError);
    await expect(rejected).rejects.toThrow(overlapMessage('Leas Training'));
    expect(await leaRepository.getEvent('lea-18-20')).toBeNull();
    expect(await leaRepository.listEvents({ ...emptyFilters, mine: true })).toEqual(before);
  });

  it('F-53 AK4: createEvent prüft auch gegen ein Treffen, dem Lea nur beigetreten ist', async () => {
    const { forUser } = setup();
    await forUser(tom, 'tom-17-19').createEvent(meeting('Tom Nachmittag', 17, 19));
    const leaRepository = forUser(lea, 'lea-18-20');
    await leaRepository.joinEvent('tom-17-19');
    await expect(leaRepository.createEvent(meeting('Leas Abendrunde', 18, 20))).rejects.toThrow(overlapMessage('Tom Nachmittag'));
    expect(await leaRepository.getEvent('lea-18-20')).toBeNull();
  });

  it('F-53 AK4: createEvent 19–21 wird nach eigenem Treffen 17–19 gespeichert', async () => {
    const { forUser } = setup();
    const leaRepository = forUser(lea, 'lea-17-19', 'lea-19-21');
    await leaRepository.createEvent(meeting('Leas Training', 17, 19));
    expect(await leaRepository.createEvent(meeting('Leas Spätrunde', 19, 21))).toMatchObject({ id: 'lea-19-21', participantCount: 1 });
    expect(await leaRepository.getEvent('lea-19-21')).not.toBeNull();
  });
});
