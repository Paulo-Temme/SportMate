// Melden und Blockieren im Demo-Modus, gleiche Regeln wie im Supabase-Modus (F-63).
import { ModerationError } from '../moderation/moderation-error';
import { moderationMessages, shouldBan, validateReport, type BlockedPerson, type ReportInput } from '../moderation/moderation-model';
import type { LocalModerationStore } from './local-moderation-store';
import type { LocalSession } from './local-session';
import type { ModerationRepository } from './moderation-repository';

/** Abhängigkeiten: Sitzung, Speicher, Anzeigename nachschlagen, Treffen-Funktionen, Uhr. */
export type LocalModerationRepositoryOptions = {
  session: LocalSession;
  store: LocalModerationStore;
  /** Anzeigename einer Person oder `null`, wenn es sie nicht gibt. */
  findDisplayName: (userId: string) => Promise<string | null>;
  /** `true`, wenn beide gemeinsam in einem Treffen waren oder sind. */
  haveSharedEvent: (firstId: string, secondId: string) => boolean;
  /** Entfernt die blockierte Person aus den kommenden Treffen der blockierenden. */
  removeFromUpcomingEvents: (blockerId: string, blockedId: string) => void;
  now?: () => Date;
};

/**
 * Demo-Umsetzung von `ModerationRepository`.
 * Feature: F-63
 */
export class LocalModerationRepository implements ModerationRepository {
  private readonly options: LocalModerationRepositoryOptions;
  private readonly now: () => Date;

  constructor(options: LocalModerationRepositoryOptions) {
    this.options = options;
    this.now = options.now ?? (() => new Date());
  }

  async blockUser(userId: string): Promise<void> {
    const viewerId = this.requireViewer();
    if (userId === viewerId) throw new ModerationError(moderationMessages.cannotBlockSelf);
    const displayName = await this.requirePerson(userId);
    const { store } = this.options;
    if (!store.isBlocked(viewerId, userId)) {
      const state = store.read();
      store.write({ ...state, blocks: [...state.blocks, { blockerId: viewerId, blockedId: userId, displayName, blockedAt: this.now().toISOString() }] });
    }
    this.options.removeFromUpcomingEvents(viewerId, userId);
  }

  async unblockUser(userId: string): Promise<void> {
    const viewerId = this.requireViewer();
    const state = this.options.store.read();
    this.options.store.write({ ...state, blocks: state.blocks.filter((block) => !(block.blockerId === viewerId && block.blockedId === userId)) });
  }

  async listBlockedUsers(): Promise<BlockedPerson[]> {
    const viewerId = this.options.session.getUser()?.id;
    if (!viewerId) return [];
    return this.options.store
      .read()
      .blocks.filter((block) => block.blockerId === viewerId)
      .map((block) => ({ userId: block.blockedId, displayName: block.displayName, blockedAt: block.blockedAt }))
      .sort((first, second) => second.blockedAt.localeCompare(first.blockedAt));
  }

  async reportUser(userId: string, input: ReportInput): Promise<void> {
    const viewerId = this.requireViewer();
    if (userId === viewerId) throw new ModerationError(moderationMessages.cannotReportSelf);
    const problem = validateReport(input);
    if (problem) throw new ModerationError(problem);
    await this.requirePerson(userId);
    if (!this.options.haveSharedEvent(viewerId, userId)) throw new ModerationError(moderationMessages.noSharedEvent);
    const state = this.options.store.read();
    if (state.reports.some((report) => report.reporterId === viewerId && report.reportedId === userId)) throw new ModerationError(moderationMessages.alreadyReported);
    const reports = [...state.reports, { reporterId: viewerId, reportedId: userId, reason: input.reason, details: input.details.trim(), reportedAt: this.now().toISOString() }];
    const reporters = reports.filter((report) => report.reportedId === userId).map((report) => report.reporterId);
    const banned = shouldBan(reporters) && !state.banned.includes(userId) ? [...state.banned, userId] : state.banned;
    this.options.store.write({ ...state, reports, banned });
  }

  async isOwnAccountBanned(): Promise<boolean> {
    const viewerId = this.options.session.getUser()?.id;
    return viewerId ? this.options.store.isBanned(viewerId) : false;
  }

  private requireViewer(): string {
    const viewerId = this.options.session.getUser()?.id;
    if (!viewerId) throw new ModerationError(moderationMessages.authRequired);
    return viewerId;
  }

  private async requirePerson(userId: string): Promise<string> {
    const displayName = await this.options.findDisplayName(userId);
    if (!displayName) throw new ModerationError(moderationMessages.personNotFound);
    return displayName;
  }
}
