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

## 2026-12-09 · coder
- **Zahlungen (Mensch liest selbst): Rundung und Überlaufschutz in `calculateAppAmount`, Betrag an Stripe, Prüfung bei Rückkehr.**
- Schritt A (Commit „F-65: Tests (rot, mit Stub)“): Stubs und Schnittstellen; 33 F-65-Tests rot in 5 Dateien, 1182 grün.
- Schritt B: neu `src/lib/payments/payment-plan.ts` (Rechenweg `q·Prozent + gerundet(r·Prozent/100)`, ohne Produkt Anteil × Prozent), `share-status.ts`, `src/components/payments/payment-plan-choice.tsx`; geändert `payment-messages`, `payment-rules` (`plan?`, App-Betrag statt Endpreis), `PaymentRepository` und `LocalPaymentRepository` (Schlüssel `sportmate.payment-plans`, `getPaymentPlan`, `savePaymentPlan`), `pay-booking-button.tsx`, `checkout-return-view.tsx`.
- Rückkehrseite erwartet jetzt den App-Betrag aus dem gespeicherten Plan (`calculateAppAmount`), nicht den Endpreis.
- `make check` grün: Lint 0 Fehler (1 Warnung in einer F-64-Testdatei), Typprüfung ohne Fehler, 104 Testdateien grün, 1215 Tests grün, 2 übersprungen. E2E nicht ausgeführt (Port 3000 durch fremden `next dev` belegt).
- Versuche: 2 (Typfehler wegen verlorener Einengung in `startPayment`).
- Hinweis: Der Mindestbetrag der Anzahlung (AK4) wird in der Oberfläche gegen den Endpreis geprüft; das Repository prüft nur Prozentbereich und Sperre nach der ersten Zahlung, weil es den Anteil nicht kennt.
