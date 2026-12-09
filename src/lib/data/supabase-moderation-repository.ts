// Melden und Blockieren über Supabase-RPCs (F-63, Migration 0010). Die Datenbank prüft alle Regeln; hier nur Bedienhilfe.
import type { SupabaseClient } from '@supabase/supabase-js';
import { ModerationError } from '../moderation/moderation-error';
import { moderationMessages, validateReport, type BlockedPerson, type ReportInput } from '../moderation/moderation-model';
import type { ModerationRepository } from './moderation-repository';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const failedMessage = 'Das hat nicht geklappt. Bitte später erneut versuchen.';

// Fehlercodes der RPCs aus Migration 0010 → Fachmeldung.
const moderationCodes: Record<string, string> = {
  AUTH_REQUIRED: moderationMessages.authRequired,
  PROFILE_MISSING: moderationMessages.authRequired,
  CANNOT_BLOCK_SELF: moderationMessages.cannotBlockSelf,
  CANNOT_REPORT_SELF: moderationMessages.cannotReportSelf,
  PROFILE_NOT_FOUND: moderationMessages.personNotFound,
  INVALID_REASON: moderationMessages.invalidReason,
  DETAILS_TOO_LONG: moderationMessages.detailsTooLong,
  NO_SHARED_EVENT: moderationMessages.noSharedEvent,
  ALREADY_REPORTED: moderationMessages.alreadyReported,
};

type BlockedRow = { user_id: string; display_name: string; blocked_at: string };

/**
 * Übersetzt einen Fehler der Moderations-RPCs.
 * Eingaben: Fehler mit Code in `message`. Rückgabe: `ModerationError` für bekannte Codes, sonst `Error` mit freundlicher Meldung.
 * Fehler: keine.
 * Feature: F-63
 */
export function translateModerationError(error: { message: string }): Error {
  const known = Object.hasOwn(moderationCodes, error.message) ? moderationCodes[error.message] : undefined;
  return known ? new ModerationError(known) : new Error(failedMessage);
}

/**
 * Supabase-Umsetzung von `ModerationRepository`.
 * Eingaben: Supabase-Client. Fehler: `ModerationError` für Fachfehler, `Error` für Technisches.
 * Feature: F-63
 */
export class SupabaseModerationRepository implements ModerationRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async blockUser(userId: string): Promise<void> {
    await this.call('block_user', { p_user_id: this.requireId(userId) });
  }

  async unblockUser(userId: string): Promise<void> {
    await this.call('unblock_user', { p_user_id: this.requireId(userId) });
  }

  async listBlockedUsers(): Promise<BlockedPerson[]> {
    if (!(await this.currentUserId())) return [];
    const rows = (await this.call('list_blocked_users', {})) as BlockedRow[] | null;
    return (rows ?? []).map((row) => ({ userId: row.user_id, displayName: row.display_name, blockedAt: row.blocked_at }));
  }

  async reportUser(userId: string, input: ReportInput): Promise<void> {
    const problem = validateReport(input);
    if (problem) throw new ModerationError(problem);
    await this.call('report_user', { p_user_id: this.requireId(userId), p_reason: input.reason, p_details: input.details.trim() });
  }

  async isOwnAccountBanned(): Promise<boolean> {
    const userId = await this.currentUserId();
    if (!userId) return false;
    const { data, error } = await this.client.from('profiles').select('banned_at').eq('id', userId).maybeSingle();
    if (error) throw new Error(failedMessage);
    return Boolean((data as { banned_at: string | null } | null)?.banned_at);
  }

  private requireId(userId: string): string {
    if (!uuidPattern.test(userId)) throw new ModerationError(moderationMessages.personNotFound);
    return userId;
  }

  private async currentUserId(): Promise<string | null> {
    const { data } = await this.client.auth.getSession();
    return data.session?.user.id ?? null;
  }

  private async call(name: string, parameters: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.client.rpc(name, parameters);
    if (error) throw translateModerationError(error);
    return data;
  }
}
