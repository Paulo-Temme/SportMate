// Tests von Melden und Blockieren im Demo-Modus über die verdrahteten Dienste (F-63).
import { describe, expect, it } from 'vitest';
import { validInput } from '../../../tests/fixtures/sample-events';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

function setup() {
  const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
  const signInAs = (userId: string) => services.auth.signInAsDemo(userId);
  return { ...services, signInAs };
}

async function participantIds(services: ReturnType<typeof setup>, eventId: string) {
  return (await services.events.listParticipants(eventId)).map((entry) => entry.userId);
}

describe('Blockieren (Demo-Modus)', () => {
  it('F-63 AK2: Alex blockiert Kim, Kim ist danach nicht mehr in Alex’ kommendem Treffen', async () => {
    const services = setup();
    await services.signInAs('alex');
    expect(await participantIds(services, 'demo-fussball-campus')).toContain('kim');
    await services.moderation.blockUser('kim');
    expect(await participantIds(services, 'demo-fussball-campus')).not.toContain('kim');
  });

  it('F-63 AK1: Kim kann danach keinem Treffen von Alex beitreten', async () => {
    const services = setup();
    await services.signInAs('alex');
    await services.moderation.blockUser('kim');
    await services.signInAs('kim');
    await expect(services.events.joinEvent('demo-fussball-campus')).rejects.toThrow('Beitritt zu diesem Treffen nicht möglich.');
  });

  it('F-63 AK3: Liste „Blockierte Personen“ und Freigeben', async () => {
    const services = setup();
    await services.signInAs('alex');
    await services.moderation.blockUser('kim');
    await services.moderation.blockUser('kim');
    expect((await services.moderation.listBlockedUsers()).map((person) => person.displayName)).toEqual(['Kim']);
    await services.moderation.unblockUser('kim');
    expect(await services.moderation.listBlockedUsers()).toEqual([]);
    await services.signInAs('kim');
    await expect(services.events.joinEvent('demo-fussball-campus')).resolves.toMatchObject({ isViewerParticipant: true });
  });

  it('F-63 AK4: sich selbst blockieren geht nicht, unbekannte Person auch nicht', async () => {
    const services = setup();
    await services.signInAs('alex');
    await expect(services.moderation.blockUser('alex')).rejects.toThrow('Du kannst dich nicht selbst blockieren.');
    await expect(services.moderation.blockUser('niemand')).rejects.toThrow('Diese Person gibt es nicht.');
  });

  it('F-63: Gäste können nicht blockieren und haben eine leere Liste', async () => {
    const services = setup();
    await expect(services.moderation.blockUser('kim')).rejects.toThrow('Bitte zuerst anmelden.');
    expect(await services.moderation.listBlockedUsers()).toEqual([]);
  });
});

describe('Melden (Demo-Modus)', () => {
  it('F-63 AK5: Alex meldet Kim mit „Nicht erschienen“', async () => {
    const services = setup();
    await services.signInAs('alex');
    await expect(services.moderation.reportUser('kim', { reason: 'no_show', details: 'Zweimal nicht gekommen' })).resolves.toBeUndefined();
  });

  it('F-63 AK6: ohne gemeinsames Treffen ist Melden nicht möglich', async () => {
    const services = setup();
    await services.auth.signUp({ email: 'neu@example.org', password: 'sportmate1', displayName: 'Neu' });
    await expect(services.moderation.reportUser('kim', { reason: 'spam', details: '' })).rejects.toThrow('Melden geht nur, wenn ihr gemeinsam in einem Treffen wart.');
  });

  it('F-63 AK7: zweite Meldung derselben Person und Selbstmeldung werden abgelehnt', async () => {
    const services = setup();
    await services.signInAs('alex');
    await services.moderation.reportUser('kim', { reason: 'no_show', details: '' });
    await expect(services.moderation.reportUser('kim', { reason: 'behavior', details: '' })).rejects.toThrow('Du hast diese Person bereits gemeldet.');
    await expect(services.moderation.reportUser('alex', { reason: 'spam', details: '' })).rejects.toThrow('Du kannst dich nicht selbst melden.');
  });

  it('F-63 AK8: nach 3 Meldungen verschiedener Personen ist Kim gesperrt und kann nicht beitreten oder erstellen', async () => {
    const services = setup();
    for (const reporter of ['alex', 'sam', 'nora']) {
      await services.signInAs(reporter);
      await services.moderation.reportUser('kim', { reason: 'no_show', details: '' });
    }
    await services.signInAs('kim');
    expect(await services.moderation.isOwnAccountBanned()).toBe(true);
    await services.events.leaveEvent('demo-fussball-campus');
    await expect(services.events.joinEvent('demo-fussball-campus')).rejects.toThrow('Dein Konto ist wegen mehrerer Meldungen gesperrt.');
    await expect(services.events.createEvent(validInput)).rejects.toThrow('Dein Konto ist wegen mehrerer Meldungen gesperrt.');
  });

  it('F-63 AK8: nach 2 Meldungen ist Kim noch nicht gesperrt', async () => {
    const services = setup();
    for (const reporter of ['alex', 'sam']) {
      await services.signInAs(reporter);
      await services.moderation.reportUser('kim', { reason: 'no_show', details: '' });
    }
    await services.signInAs('kim');
    expect(await services.moderation.isOwnAccountBanned()).toBe(false);
  });

  it('F-63 AK5: Text über 500 Zeichen wird abgelehnt', async () => {
    const services = setup();
    await services.signInAs('alex');
    await expect(services.moderation.reportUser('kim', { reason: 'other', details: 'x'.repeat(501) })).rejects.toThrow('Höchstens 500 Zeichen');
  });
});
