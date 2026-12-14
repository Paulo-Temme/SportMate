# Protokoll F-67

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-67/spec.md` (aus `specs/_entwurf/F-67/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen** (Teilnehmende zahlen Anteile über Stripe), Datenschutz „x von y“ nur für
  die organisierende Person. Abgetrennte Stripe-Demo, siehe F-64.

## 2026-12-09 · planner/architect (Nachbesserung, Auftrag Orchestrator)
- Geänderte Dateien: `specs/F-67/spec.md` – Querverweise: AK9 → F-64 AK18, AK14 → F-64 AK21, AK10 → F-64 AK20 (statt nicht vorhandener O3).
- Ausgeführte Befehle: keine.

## 2026-12-09 · planner/architect (Demo-Treffen nur Lea und Tom, Entscheidung Orchestrator: Option 3)
- Geänderte Dateien: `specs/F-67/spec.md` – Aufteilung `lea 2500, tom 2500`; „x von 2“; Beträge 25 €; AK3 nur `tom 0`; AK4 500 Cent,
  „Anzahlung bezahlt: 5 € · Rest 20 € vor Ort“; AK6 zweite Person `lea` 2500; AK9 angemeldet Lea; AK10 „statt 2500“; Q1; M1.
- Nachgerechnet: 20 % von 2500 = 500, 2500 − 500 = 2000; 1000 ≠ 2500 (AK10 bleibt Fehlerfall). Ausgeführte Befehle: keine.

## 2026-12-09 · tester
- **Zahlungen (Mensch liest selbst): wer welchen Anteil zahlen darf, Zählung „x von y bezahlt“, Prüfung des Betrags bei der Rückkehr.** Tests zu AK1–AK14 und Q1 (Demo-Treffen nur Lea und Tom, Anteile 2500/2500).
- Neu: `src/lib/payments/share-progress.test.ts`, `src/components/payments/share-payment-panel.test.tsx`, `e2e/f-67-anteil-bezahlen.spec.ts` (nicht ausgeführt).
  Ergänzt: `payment-rules.test.ts` (AK5–AK8), `share-status.test.ts` (AK8), `checkout-return.test.ts` (AK9, AK10, AK5).
- Frühere Tests nicht verändert.
- `make test`: 10 neue Tests rot, 1299 grün, 2 übersprungen (schon vorher); `share-progress.test.ts` scheitert am fehlenden Modul. Schon grün (Regressionsschutz): AK5 (Tom darf 2500), AK8 (Sperre bei `cancelled`), AK9, AK10, Zähler ohne Aufteilung.

## 2026-12-09 · coder
- **Zahlungen (Mensch liest selbst): wer welchen Anteil zahlen darf, Zählung „x von y bezahlt“ (nur für die organisierende Person), Prüfung des Betrags bei der Rückkehr.**
- Schritt A (Commit „F-67: Tests (rot, mit Stub)“): 19 Tests rot in 4 Dateien, 1300 grün.
- Schritt B: neu `src/lib/payments/share-progress.ts`, `src/components/payments/{share-payment-panel,pay-button}.tsx`, `use-start-payment.ts`; geändert `payment-rules` (Meldungen „Dein Anteil ist bereits bezahlt.“, „Für dich ist kein Anteil …“, neu `checkSharePayable`), `share-status` (`bookingStatus`, `describeOwnShare`), `payment-messages`, `pay-booking-button.tsx` (Stand „x von y bezahlt“, eigener Knopf auch nach Zahlung anderer, Zahlungsart gesperrt nach erster Zahlung), `checkout-return-view.tsx` (Anteil aus der Aufteilung, Link „Zu meinen Treffen“ für Teilnehmende ohne eigene Buchung), `my-event-card.tsx` (Slot `note`), `my-events-view.tsx`, `event-detail.tsx` (Bereich „Hallenkosten“).
- Teilnehmende ohne Zugriff auf die Buchung (Tom) kommen mit `event.bookingId`, `listShares`, `listPayments` und dem Plan aus; der Panel kennt Buchung und Gesamtstand nicht.
- E2E nicht ausgeführt (Port 3000 durch fremden `next dev` belegt).
