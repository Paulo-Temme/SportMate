// Speicher für Sperren und Blockierungen im Demo-Modus; Treffen und Profile lesen daraus (F-63).
import { createMemoryStorage, readJson, type KeyValueStorage } from './key-value-storage';
import type { ReportReason } from '../moderation/moderation-model';

const moderationKey = 'sportmate.moderation.v1';

type StoredBlock = { blockerId: string; blockedId: string; displayName: string; blockedAt: string };
type StoredReport = { reporterId: string; reportedId: string; reason: ReportReason; details: string; reportedAt: string };
/** Gespeicherter Stand: Blockierungen, Meldungen und gesperrte Konten. */
export type ModerationState = { blocks: StoredBlock[]; reports: StoredReport[]; banned: string[] };

function isModerationState(value: unknown): value is ModerationState {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<ModerationState>;
  return Array.isArray(candidate.blocks) && Array.isArray(candidate.reports) && Array.isArray(candidate.banned);
}

/**
 * Hält Blockierungen, Meldungen und Sperren im Browser-Speicher.
 * Eingaben: Speicher (Standard: Arbeitsspeicher). Feature: F-63
 */
export class LocalModerationStore {
  private readonly storage: KeyValueStorage;

  constructor(storage: KeyValueStorage = createMemoryStorage()) {
    this.storage = storage;
  }

  /** Gespeicherter Stand; beschädigte Daten gelten als leer. */
  read(): ModerationState {
    return readJson(this.storage, moderationKey, isModerationState) ?? { blocks: [], reports: [], banned: [] };
  }

  /** Schreibt den ganzen Stand. */
  write(state: ModerationState): void {
    this.storage.setItem(moderationKey, JSON.stringify(state));
  }

  /** `true`, wenn `blockerId` die Person `blockedId` blockiert hat. Feature: F-63 AK1 */
  isBlocked(blockerId: string, blockedId: string): boolean {
    return this.read().blocks.some((block) => block.blockerId === blockerId && block.blockedId === blockedId);
  }

  /** `true`, wenn das Konto gesperrt ist. Feature: F-63 AK8 */
  isBanned(userId: string): boolean {
    return this.read().banned.includes(userId);
  }
}
