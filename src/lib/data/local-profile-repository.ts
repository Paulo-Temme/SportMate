// Profile im Demo-Modus: im Browser-Speicher, Demopersonen mit kurzen fiktiven Angaben (F-03).
import { demoPeople, isDemoPerson } from '../events/demo-people';
import { ProfileError, profileAccessMessages } from '../profile/profile-error';
import { requireValidProfileInput } from '../profile/profile-input-check';
import { createEmptyProfile, isAgeGroup, readSportSkills, type ProfileInput, type UserProfile } from '../profile/profile-model';
import { createMemoryStorage, readJson, type KeyValueStorage } from './key-value-storage';
import type { LocalSession } from './local-session';
import type { ProfileRepository } from './profile-repository';

const profilesKey = 'sportmate.profiles.v1';
const demoMemberSince = '2026-10-01T08:00:00.000Z';

// Fiktive Angaben einzelner Demopersonen, damit die Demo nicht leer wirkt (keine echten Personen).
const demoDetails: Readonly<Record<string, Partial<ProfileInput>>> = {
  lea: { bio: 'Spiele gern Volleyball nach der Uni.', homeArea: 'Flensburg-Sandberg', ageGroup: '20–25', sports: [{ sport: 'Volleyball', level: 'Fortgeschritten' }, { sport: 'Laufen', level: 'Anfänger' }] },
  tom: { homeArea: 'Flensburg-Mürwik', ageGroup: '26–35', sports: [{ sport: 'Fußball', level: 'Fortgeschritten' }] },
};

type StoredProfiles = Record<string, UserProfile>;

function isStoredProfiles(value: unknown): value is StoredProfiles {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Liest ein gespeichertes Profil vorsichtig; beschädigte Felder fallen auf leere Werte zurück.
function readStoredProfile(value: unknown, id: string): UserProfile | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.displayName !== 'string' || typeof record.memberSince !== 'string') return null;
  return {
    id,
    displayName: record.displayName,
    bio: typeof record.bio === 'string' ? record.bio : '',
    homeArea: typeof record.homeArea === 'string' ? record.homeArea : '',
    ageGroup: isAgeGroup(record.ageGroup) ? record.ageGroup : null,
    sports: readSportSkills(record.sports),
    memberSince: record.memberSince,
  };
}

/** Abhängigkeiten: geteilte Sitzung, Speicher, Uhr. */
export type LocalProfileRepositoryOptions = { session: LocalSession; storage?: KeyValueStorage; now?: () => Date };

/**
 * Demo-Umsetzung von `ProfileRepository`. Ändern darf nur die angemeldete Person ihr eigenes Profil.
 * Unbekannte Kennungen ohne gespeichertes Profil ergeben `null` (außer Demopersonen und der angemeldeten Person).
 * Feature: F-03
 */
export class LocalProfileRepository implements ProfileRepository {
  private readonly session: LocalSession;
  private readonly storage: KeyValueStorage;
  private readonly now: () => Date;

  constructor(options: LocalProfileRepositoryOptions) {
    this.session = options.session;
    this.storage = options.storage ?? createMemoryStorage();
    this.now = options.now ?? (() => new Date());
  }

  async getProfile(userId: string): Promise<UserProfile | null> {
    const stored = Object.hasOwn(this.readAll(), userId) ? readStoredProfile(this.readAll()[userId], userId) : null;
    if (stored) return stored;
    if (isDemoPerson(userId)) return { ...createEmptyProfile(userId, demoPeople[userId], demoMemberSince), ...demoDetails[userId] };
    const user = this.session.getUser();
    if (user && user.id === userId) return createEmptyProfile(user.id, user.displayName, this.now().toISOString());
    return null;
  }

  async updateOwnProfile(input: ProfileInput): Promise<UserProfile> {
    const user = this.session.getUser();
    if (!user) throw new ProfileError(profileAccessMessages.authRequired);
    const normalized = requireValidProfileInput(input);
    const current = await this.getProfile(user.id);
    const saved: UserProfile = { ...normalized, id: user.id, memberSince: current?.memberSince ?? this.now().toISOString() };
    this.storage.setItem(profilesKey, JSON.stringify({ ...this.readAll(), [user.id]: saved }));
    if (user.displayName !== saved.displayName) this.session.setUser({ ...user, displayName: saved.displayName });
    return saved;
  }

  private readAll(): StoredProfiles {
    return readJson(this.storage, profilesKey, isStoredProfiles) ?? {};
  }
}
