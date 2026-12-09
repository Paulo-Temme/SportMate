# Protokoll F-65

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-65/spec.md` (aus `specs/_entwurf/F-65/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen** (Anzahlungsbetrag geht an Stripe). Abgetrennte Stripe-Demo, siehe F-64.

## 2026-12-09 · tester
- **Zahlungen (Mensch liest selbst): Rundung und Überlaufschutz der Anzahlung (`calculateAppAmount`), Betrag an Stripe.** Tests zu AK1–AK12 inkl. AK4a.
- Neu: `src/lib/payments/payment-plan.test.ts`, `src/lib/payments/share-status.test.ts`, `src/components/payments/payment-plan-choice.test.tsx`, `e2e/f-65-anzahlung.spec.ts` (E2E nicht ausgeführt).
  Ergänzt: `src/lib/payments/payment-rules.test.ts` (AK7, AK8), `src/lib/data/local-payment-repository.test.ts` (AK9, AK5).
- Anpassung eines F-64-Tests, von der Spec erzwungen: `src/components/payments/pay-booking-button.test.tsx` – Mock der Zahlungsablage um `getPaymentPlan`/`savePaymentPlan` ergänzt (Prüfaussagen unverändert).
