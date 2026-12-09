# Protokoll F-66

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-66/spec.md` (aus `specs/_entwurf/F-66/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen**. Schnittstellenänderung `EventRepository` (`ParticipantEntry.userId`) –
  `docs/architecture.md` nachziehen (architect). Widerspricht F-50 „Nicht enthalten“ (Teilen der Hallenkosten) und dem
  Vision-Nicht-Ziel „Kostenaufteilung“; abgetrennte Stripe-Demo, siehe F-64.

## 2026-12-09 · planner/architect (Nachbesserung, Auftrag Orchestrator)
- Geänderte Dateien: `specs/F-66/spec.md` – AK-Reihenfolge geordnet (AK17, AK18 vor AK19–AK22); Nummern und Inhalte unverändert.
- Ausgeführte Befehle: keine.

## 2026-12-09 · tester
- **Zahlungen (Mensch liest selbst): Rundung und Überlaufschutz der Aufteilung (`splitEvenly`, `findShareError`), wer welchen Betrag zahlt.** Tests zu AK1–AK22 (inkl. AK3a, AK3b).
- Neu: `src/lib/payments/cost-split.test.ts`, `src/lib/payments/share-change.test.ts`, `src/components/payments/cost-split-dialog.test.tsx`, `e2e/f-66-kosten-aufteilen.spec.ts` (E2E nicht ausgeführt).
  Ergänzt: `src/lib/payments/share-status.test.ts`, `src/lib/events/demo-events.test.ts` (AK22), `src/lib/data/local-payment-repository.test.ts` (AK15, AK16), `src/lib/data/supabase-gateways.test.ts` (userId).
- Von der Spec erzwungene Anpassung eines früheren Tests: `src/lib/data/local-event-repository.test.ts` (F-20 AK1, `ParticipantEntry.userId` in den erwarteten Einträgen; Prüfaussage sonst gleich) – dadurch zunächst rot.
- Ebenfalls erzwungen (Mock der Dienste, Prüfaussagen unverändert): `pay-booking-button.test.tsx` und `payment-plan-choice.test.tsx` bekommen `events.listEvents`/`listParticipants` und `payments.listShares` im Mock, weil „Meine Anfragen“ künftig beides lädt.
- `make test`: 26 Tests rot (neu), 1216 grün, 2 übersprungen (schon vorher); 2 Dateien rot wegen fehlender Module.
