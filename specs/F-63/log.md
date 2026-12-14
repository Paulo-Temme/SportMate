# Protokoll F-63

Freigabe: Auftrag im Chat vom 09.12.2026 (nife1060); Sperre automatisch ab 3 verschiedenen Meldenden (Antwort des Menschen im Chat).

## 2026-12-09 · planner + tester + coder (Orchestrator im Auftrag, eine Sitzung)
- **Besondere Vorsicht: Datenbankschema, Rechte, Trigger – Mensch liest selbst.** `supabase/migrations/0010_block_and_report.sql`: Spalte `profiles.banned_at` (kein Update-Recht für Konten), Tabellen `user_blocks` (RLS: nur eigene lesen) und `user_reports` (kein Lesezugriff), Trigger `private.enforce_participation_rules` (BEFORE INSERT auf `participations`) und `private.enforce_organizer_not_banned` (BEFORE INSERT auf `events`), RPCs `block_user`, `unblock_user`, `list_blocked_users`, `report_user` (security definer, nur authenticated).
- Hinweis zum Lesen: `profiles` ist tabellenweit öffentlich lesbar (seit 0001), damit ist auch `banned_at` lesbar. Bewusst hingenommen (zeigt nur, dass ein Konto gesperrt ist); die Oberfläche zeigt es nur der Person selbst.
- Geänderte Dateien: `src/lib/moderation/*` (neu), `src/lib/data/moderation-repository.ts`, `local-moderation-store.ts`, `local-moderation-repository.ts`, `supabase-moderation-repository.ts` (neu), `local-event-repository.ts`, `data-services.ts`, `supabase-error-translation.ts`, `src/lib/events/failure-message.ts`, `src/components/moderation/*` (neu), `src/hooks/use-blocked-users.ts` (neu), `src/components/profile/profile-view.tsx`, `public-profile-view.tsx`, `src/components/app/app-services.tsx`; Test-Mock in `profile-pages.test.tsx` um `moderation` ergänzt.
- Abweichung vom Ablauf: Tests und Code in einer Sitzung gemeinsam geschrieben und zusammen committet. Reviewer-Agent nicht gelaufen; menschliches Review offen.
- Ausgeführte Befehle und Ergebnis: `make check` grün (1116 bestanden, 2 übersprungen); Sichtprüfung im Demo-Modus (375 px): Profil Tom, Melden-Dialog, Blockieren mit Bestätigung, Liste „Blockierte Personen“.
- Versuche: 1
