# Protokoll F-64

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-64/spec.md` (aus `specs/_entwurf/F-64/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen, geheimer Stripe-Schlüssel, neue Server-Routen** unter `src/app/api/stripe/`.
  Abweichung von ADR-0007 und ADR-0010: ADR-0015 muss vor dem Code entstehen (architect). Widerspruch zum Vision-Nicht-Ziel
  „Bezahlung“ (FB-08 verworfen): abgetrennte Demo auf Branch `stripe`, Team entscheidet über Übernahme.

## 2026-12-09 · planner/architect (Nachbesserung, Auftrag Orchestrator)
- Geänderte Dateien: `specs/F-64/spec.md` – in „Offene Fragen“ veralteten Verweis „Wert offen, F-71 O1“ gestrichen. Keine AK geändert.
- Ausgeführte Befehle: keine.

## 2026-12-09 · tester
- **Zahlungen (Mensch liest selbst): Server-Routen, Schlüsselbehandlung, Betragsprüfung.** Tests zu AK1–AK27 geschrieben, AK28 bleibt manuell (M1).
- Neue Dateien: `src/lib/payments/{stripe-settings,payment-offer,payment-rules,checkout-return}.test.ts`, `src/lib/data/local-payment-repository.test.ts`,
  `tests/integration/stripe-routes.int.test.ts`, `src/components/payments/pay-booking-button.test.tsx`, `e2e/f-64-halle-bezahlen.spec.ts` (E2E noch nicht ausgeführt).
- Stripe wird nie aufgerufen: Routen mit Fake-Gateway im Test, E2E fängt `/api/stripe/*` ab.
- `make test`: 7 Testdateien rot (6 Dateien scheitern am fehlenden Modul, davon alle Unit-, Repository- und Routen-Tests; Komponenten-Datei: 4 Tests rot an fehlendem Zahlbereich), 1100 Tests grün, 2 übersprungen (schon vorher). Die 5 negativen Komponententests (AK3, AK4, Status requested/declined/cancelled) sind heute schon grün und schützen vor Regression.
