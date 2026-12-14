// Unit-Tests der Supabase-Umsetzung von Melden und Blockieren mit einem Client-Ersatz ohne Netz (F-63).
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { ModerationError } from '../moderation/moderation-error';
import { SupabaseModerationRepository, translateModerationError } from './supabase-moderation-repository';

const me = '6f1d0c1e-0000-4000-8000-000000000001';
const kim = '6f1d0c1e-0000-4000-8000-000000000002';

function createFakeClient(options: { rpcResult?: { data: unknown; error: { message: string } | null }; bannedAt?: string | null; signedIn?: boolean } = {}) {
  const rpc = vi.fn(async () => options.rpcResult ?? { data: null, error: null });
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => ({ data: { banned_at: options.bannedAt ?? null }, error: null }),
  };
  const auth = { getSession: vi.fn(async () => ({ data: { session: options.signedIn === false ? null : { user: { id: me } } }, error: null })) };
  return { client: { rpc, from: vi.fn(() => query), auth } as unknown as SupabaseClient, rpc };
}

describe('SupabaseModerationRepository', () => {
  it('F-63 AK1/AK2: blockUser ruft block_user mit der Kennung auf', async () => {
    const { client, rpc } = createFakeClient();
    await new SupabaseModerationRepository(client).blockUser(kim);
    expect(rpc).toHaveBeenCalledWith('block_user', { p_user_id: kim });
  });

  it('F-63 AK3: unblockUser und listBlockedUsers', async () => {
    const { client, rpc } = createFakeClient({ rpcResult: { data: [{ user_id: kim, display_name: 'Kim', blocked_at: '2026-12-09T10:00:00Z' }], error: null } });
    const repository = new SupabaseModerationRepository(client);
    expect(await repository.listBlockedUsers()).toEqual([{ userId: kim, displayName: 'Kim', blockedAt: '2026-12-09T10:00:00Z' }]);
    await repository.unblockUser(kim);
    expect(rpc).toHaveBeenCalledWith('unblock_user', { p_user_id: kim });
  });

  it('F-63: Gäste bekommen eine leere Liste ohne Anfrage und gelten als nicht gesperrt', async () => {
    const { client, rpc } = createFakeClient({ signedIn: false });
    const repository = new SupabaseModerationRepository(client);
    expect(await repository.listBlockedUsers()).toEqual([]);
    expect(await repository.isOwnAccountBanned()).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('F-63 AK5: reportUser sendet Grund und bereinigten Text', async () => {
    const { client, rpc } = createFakeClient();
    await new SupabaseModerationRepository(client).reportUser(kim, { reason: 'no_show', details: '  zweimal  ' });
    expect(rpc).toHaveBeenCalledWith('report_user', { p_user_id: kim, p_reason: 'no_show', p_details: 'zweimal' });
  });

  it('F-63 AK5: ungültige Meldung und keine UUID gehen nicht an die Datenbank', async () => {
    const { client, rpc } = createFakeClient();
    const repository = new SupabaseModerationRepository(client);
    await expect(repository.reportUser(kim, { reason: 'other', details: 'x'.repeat(501) })).rejects.toThrow('Höchstens 500 Zeichen');
    await expect(repository.blockUser('kim')).rejects.toThrow('Diese Person gibt es nicht.');
    expect(rpc).not.toHaveBeenCalled();
  });

  it('F-63 AK6/AK7: Fehlercodes der Datenbank werden zu Fachmeldungen', async () => {
    const { client } = createFakeClient({ rpcResult: { data: null, error: { message: 'ALREADY_REPORTED' } } });
    const failure = await new SupabaseModerationRepository(client).reportUser(kim, { reason: 'spam', details: '' }).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ModerationError);
    expect((failure as Error).message).toBe('Du hast diese Person bereits gemeldet.');
    expect(translateModerationError({ message: 'NO_SHARED_EVENT' }).message).toBe('Melden geht nur, wenn ihr gemeinsam in einem Treffen wart.');
    expect(translateModerationError({ message: 'CANNOT_BLOCK_SELF' }).message).toBe('Du kannst dich nicht selbst blockieren.');
  });

  it('F-63: unbekannte Fehler werden zu einer freundlichen Meldung, auch „__proto__“', () => {
    expect(translateModerationError({ message: 'boom' })).not.toBeInstanceOf(ModerationError);
    expect(translateModerationError({ message: '__proto__' }).message).toBe('Das hat nicht geklappt. Bitte später erneut versuchen.');
  });

  it('F-63 AK8: isOwnAccountBanned liest banned_at', async () => {
    expect(await new SupabaseModerationRepository(createFakeClient({ bannedAt: '2026-12-09T10:00:00Z' }).client).isOwnAccountBanned()).toBe(true);
    expect(await new SupabaseModerationRepository(createFakeClient({ bannedAt: null }).client).isOwnAccountBanned()).toBe(false);
  });
});
