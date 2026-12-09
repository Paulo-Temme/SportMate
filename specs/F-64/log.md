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

## 2026-12-09 · coder
- **Zahlungen, Server-Routen, geheimer Stripe-Schlüssel (Mensch liest selbst):** `src/app/api/stripe/` (Routen, `stripe-handlers.ts`, `stripe-dependencies.ts`), `src/lib/data/stripe-checkout-gateway.ts`, `src/lib/payments/`.
- Schritt A (Commit „F-64: Tests (rot, mit Stub)“): Stubs für `stripe-settings`, `payment-offer`, `payment-rules`, `checkout-return`, `LocalPaymentRepository`, Handler; Typen und `CheckoutGateway`/`PaymentRepository`. `make test`: 57 neue Tests rot in 7 Dateien, 1110 grün.
- Schritt B: Kernlogik (`stripe-settings`, `payment-offer`, `payment-rules` mit `findPayableAmountError`, `checkout-request`, `checkout-return`, `payment-messages`, `payment-error`, `payment-model` mit Stripe-Grenzen 50 und 99 999 999 Cent), `LocalPaymentRepository` (`sportmate.payments`, idempotent), `StripeCheckoutGateway` (Paket `stripe` 23.3.0, neue Abhängigkeit: ADR-0015), `CheckoutClient` (`startCheckout`, `fetchSession`, `PaymentError`), `DataServices.payments` (Supabase: `null`), Routen `status`, `checkout`, `session`, Oberfläche `PayBookingSection`, `PaymentCancelledNotice`, `usePaymentOffered`, `CheckoutReturnView`, Seite `/zahlung/rueckkehr`.
- Schlüssel: nur `process.env.STRIPE_SECRET_KEY` in `stripe-dependencies.ts` auf dem Server; Antworten enthalten nur feste Meldungen; `connection()` in den Routen, damit die Umgebung zur Laufzeit gelesen wird (`dynamic` ist mit `cacheComponents` nicht erlaubt).
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint ohne Fehler, eine Warnung `_bookingId` in `tests/integration/stripe-routes.int.test.ts`, Typprüfung ohne Fehler, 101 Testdateien grün, 1167 Tests grün, 2 übersprungen). `STRIPE_SECRET_KEY=sk_test_pruefwert npm run build` grün, kein Treffer in `.next/static` (Q1/M2). `next start` mit und ohne Testschlüssel: `/api/stripe/status` liefert `{"enabled":true}` bzw. `{"enabled":false}`.
- Nicht ausgeführt: E2E `e2e/f-64-halle-bezahlen.spec.ts` (auf Port 3000 läuft bereits ein fremder `next dev`-Prozess im selben Ordner, Playwright konnte keinen zweiten starten); AK28/M1 (echter Stripe-Testschlüssel) offen.
- Versuche: 2 (erster Lauf: Typfehler `payment_method_types` entfällt im Paket, ersetzt durch `allowed_payment_method_types`; `dynamic` mit `cacheComponents` unzulässig, ersetzt durch `connection()`).
- Auffälligkeiten: `allowed_payment_method_types: ['card']` ist nur gegen die Typen des Pakets geprüft, nicht gegen die echte Stripe-API; mit M1 bestätigen. Während des Ladens von `isEnabled` ist der Zahlbereich unsichtbar (Spec nennt „Knopf deaktiviert“), damit AK3 auch im Ladezustand gilt.
