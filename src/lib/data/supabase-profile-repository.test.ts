// Unit-Tests der Supabase-Profile mit einem Client-Ersatz ohne Netz (F-03).
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { ProfileError } from '../profile/profile-error';
import { SupabaseProfileRepository } from './supabase-profile-repository';

type QueryResult = { data: unknown; error: { message: string; code?: string } | null };
const userId = '6f1d0c1e-0000-4000-8000-000000000001';
const row = { id: userId, display_name: 'Lea', bio: null, home_area: null, age_group: '20–25', sports: [], created_at: '2026-10-01T08:00:00Z' };

function createFakeClient(result: QueryResult, signedIn = true) {
  const calls: Array<[string, unknown[]]> = [];
  const query: Record<string, unknown> = {};
  for (const name of ['select', 'update', 'eq']) {
    query[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return query;
    };
  }
  query.single = async () => result;
  query.maybeSingle = async () => result;
  const from = vi.fn(() => query);
  const auth = { getSession: vi.fn(async () => ({ data: { session: signedIn ? { user: { id: userId } } : null }, error: null })) };
  return { client: { from, auth } as unknown as SupabaseClient, calls, from };
}

describe('SupabaseProfileRepository', () => {
  it('F-03 AK8: liest das öffentliche Profil per Kennung', async () => {
    const { client, calls } = createFakeClient({ data: row, error: null });
    expect(await new SupabaseProfileRepository(client).getProfile(userId)).toMatchObject({ displayName: 'Lea', ageGroup: '20–25' });
    expect(calls).toContainEqual(['eq', ['id', userId]]);
  });

  it('F-03 AK8: keine UUID ergibt null ohne Anfrage, fehlende Zeile ergibt null', async () => {
    const { client, from } = createFakeClient({ data: null, error: null });
    const repository = new SupabaseProfileRepository(client);
    expect(await repository.getProfile('lea')).toBeNull();
    expect(from).not.toHaveBeenCalled();
    expect(await repository.getProfile(userId)).toBeNull();
  });

  it('F-03 AK6: speichert nur die eigene Zeile mit bereinigten Werten', async () => {
    const { client, calls } = createFakeClient({ data: { ...row, bio: 'Hallo' }, error: null });
    const saved = await new SupabaseProfileRepository(client).updateOwnProfile({ displayName: ' Lea ', bio: ' Hallo ', homeArea: '', ageGroup: '20–25', sports: [] });
    expect(saved.bio).toBe('Hallo');
    expect(calls).toContainEqual(['update', [{ display_name: 'Lea', bio: 'Hallo', home_area: null, age_group: '20–25', sports: [] }]]);
    expect(calls).toContainEqual(['eq', ['id', userId]]);
  });

  it('F-03 AK2: ungültige Angaben gehen nicht an die Datenbank', async () => {
    const { client, from } = createFakeClient({ data: row, error: null });
    await expect(new SupabaseProfileRepository(client).updateOwnProfile({ displayName: 'L', bio: '', homeArea: '', ageGroup: null, sports: [] })).rejects.toBeInstanceOf(ProfileError);
    expect(from).not.toHaveBeenCalled();
  });

  it('F-03: ohne Anmeldung kommt „Bitte zuerst anmelden.“', async () => {
    const { client } = createFakeClient({ data: row, error: null }, false);
    await expect(new SupabaseProfileRepository(client).updateOwnProfile({ displayName: 'Lea', bio: '', homeArea: '', ageGroup: null, sports: [] })).rejects.toThrow('Bitte zuerst anmelden.');
  });

  it('F-03: Fehler der Datenbank werden zu freundlichen Meldungen', async () => {
    const { client } = createFakeClient({ data: null, error: { message: 'boom' } });
    const repository = new SupabaseProfileRepository(client);
    await expect(repository.getProfile(userId)).rejects.toThrow('Das Profil konnte nicht geladen werden. Bitte später erneut versuchen.');
    await expect(repository.updateOwnProfile({ displayName: 'Lea', bio: '', homeArea: '', ageGroup: null, sports: [] })).rejects.toThrow('Das Profil konnte nicht gespeichert werden.');
  });
});
