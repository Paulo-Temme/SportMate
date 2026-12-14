// Schnittstelle für Melden und Blockieren. Oberfläche kennt nur diese Schnittstelle (F-63).
import type { BlockedPerson, ReportInput } from '../moderation/moderation-model';

export type { BlockedPerson, ReportInput } from '../moderation/moderation-model';

/**
 * Melden, Blockieren und eigene Sperre. Umsetzungen: lokal (`LocalModerationRepository`) und Supabase (`SupabaseModerationRepository`).
 * Fehler: Fachfehler als `ModerationError`, technische Fehler als `Error`.
 * Feature: F-63
 */
export interface ModerationRepository {
  /** Blockiert eine Person und entfernt sie aus den eigenen kommenden Treffen. Erneutes Blockieren ändert nichts. */
  blockUser(userId: string): Promise<void>;

  /** Gibt eine blockierte Person wieder frei. */
  unblockUser(userId: string): Promise<void>;

  /** Eigene Liste blockierter Personen, neueste zuerst. Gäste: leer. */
  listBlockedUsers(): Promise<BlockedPerson[]>;

  /** Meldet eine Person. Fehler: sich selbst, kein gemeinsames Treffen, schon gemeldet, ungültige Eingabe. */
  reportUser(userId: string, input: ReportInput): Promise<void>;

  /** `true`, wenn das eigene Konto wegen Meldungen gesperrt ist. Gäste: `false`. */
  isOwnAccountBanned(): Promise<boolean>;
}
