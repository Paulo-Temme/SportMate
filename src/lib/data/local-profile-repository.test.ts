// Unit-Tests der Demo-Profile: lesen, eigenes Profil speichern, Rechte und Prüfung (F-03).
import { describe, expect, it } from 'vitest';
import { ProfileError } from '../profile/profile-error';
import type { ProfileInput } from '../profile/profile-model';
import { createMemoryStorage } from './key-value-storage';
import { LocalProfileRepository } from './local-profile-repository';
import { LocalSession } from './local-session';

const leaInput: ProfileInput = { displayName: 'Lea', bio: 'Beachvolleyball am Abend', homeArea: 'Mürwik', ageGroup: '20–25', sports: [{ sport: 'Volleyball', level: 'Anfänger' }] };

function setup(user: { id: string; displayName: string } | null = { id: 'konto-1', displayName: 'Lea' }) {
  const session = new LocalSession();
  if (user) session.setUser({ ...user, email: 'lea@example.org' });
  const storage = createMemoryStorage();
  const repository = new LocalProfileRepository({ session, storage, now: () => new Date('2026-12-09T10:00:00Z') });
  return { session, storage, repository };
}

describe('LocalProfileRepository', () => {
  it('F-03 AK1: gespeicherte Werte kommen genau so zurück', async () => {
    const { repository } = setup();
    await repository.updateOwnProfile(leaInput);
    expect(await repository.getProfile('konto-1')).toMatchObject({ displayName: 'Lea', ageGroup: '20–25', sports: [{ sport: 'Volleyball', level: 'Anfänger' }], bio: 'Beachvolleyball am Abend', homeArea: 'Mürwik' });
  });

  it('F-03 AK3: das Profil enthält keine E-Mail', async () => {
    const { repository } = setup();
    const profile = await repository.updateOwnProfile(leaInput);
    expect(JSON.stringify(profile)).not.toContain('example.org');
    expect(Object.keys(profile)).not.toContain('email');
  });

  it('F-03 AK2: Anzeigename „L“ wird nicht gespeichert und meldet das Feld', async () => {
    const { repository } = setup();
    const failure = await repository.updateOwnProfile({ ...leaInput, displayName: 'L' }).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ProfileError);
    expect((failure as ProfileError).fieldErrors.displayName).toContain('2–40 Zeichen');
    expect((await repository.getProfile('konto-1'))?.bio).toBe('');
  });

  it('F-03: ohne Anmeldung ist Speichern nicht möglich', async () => {
    const { repository } = setup(null);
    await expect(repository.updateOwnProfile(leaInput)).rejects.toThrow('Bitte zuerst anmelden.');
  });

  it('F-03 AK10: die angemeldete Person ohne gespeichertes Profil bekommt ein leeres Profil', async () => {
    const { repository } = setup();
    expect(await repository.getProfile('konto-1')).toEqual({ id: 'konto-1', displayName: 'Lea', bio: '', homeArea: '', ageGroup: null, sports: [], memberSince: '2026-12-09T10:00:00.000Z' });
  });

  it('F-03 AK8: Demoperson „tom“ hat ein Profil, unbekannte Kennung ergibt null', async () => {
    const { repository } = setup();
    expect((await repository.getProfile('tom'))?.displayName).toBe('Tom');
    expect(await repository.getProfile('niemand')).toBeNull();
    expect(await repository.getProfile('__proto__')).toBeNull();
  });

  it('F-03 AK6: ein geänderter Anzeigename gilt auch für die Sitzung', async () => {
    const { repository, session } = setup();
    await repository.updateOwnProfile({ ...leaInput, displayName: 'Lea M.' });
    expect(session.getUser()?.displayName).toBe('Lea M.');
  });

  it('F-03: das Beitrittsdatum bleibt beim erneuten Speichern erhalten', async () => {
    const { repository } = setup();
    const first = await repository.updateOwnProfile(leaInput);
    const second = await repository.updateOwnProfile({ ...leaInput, bio: 'Neu' });
    expect(second.memberSince).toBe(first.memberSince);
  });

  it('F-03: beschädigte gespeicherte Felder fallen auf leere Werte zurück', async () => {
    const { repository, storage } = setup();
    storage.setItem('sportmate.profiles.v1', JSON.stringify({ 'konto-1': { displayName: 'Lea', memberSince: '2026-10-01', ageGroup: 'falsch', sports: 'kaputt', bio: 5 } }));
    expect(await repository.getProfile('konto-1')).toMatchObject({ ageGroup: null, sports: [], bio: '' });
  });
});
