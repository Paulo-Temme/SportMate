# Protokoll F-71

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-71/spec.md` (aus `specs/_entwurf/F-71/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen** (Endpreis ist der später gezahlte Betrag). Schnittstellenänderung
  `VenueRepository.decideRequest` – `docs/architecture.md` nachziehen (architect). Teil der abgetrennten Stripe-Demo auf Branch `stripe`;
  Widerspruch zum Vision-Nicht-Ziel „Bezahlung“ siehe F-64.

## 2026-12-09 · tester
- Tests für AK1–AK14 geschrieben (AK14 als Playwright-Spec, noch nicht ausgeführt; der Nutzerwechsel Nora → Tom über Profil/Abmelden/Anmelden ist ungeprüft).
- Neue Dateien: `src/lib/payments/euro-input.test.ts`, `src/lib/payments/final-price.test.ts`, `e2e/f-71-endpreis.spec.ts`.
  Ergänzt: `src/lib/venues/booking-decision.test.ts`, `src/lib/data/local-booking-decisions.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `src/components/venues/operator-cards.test.tsx`.
  Fixture `tests/fixtures/sample-venues.ts`: `buildBooking` mit `finalPriceCents: null`.
- Annahmen für den Coder (Spec lässt offen): Komponenten lesen Stripe-Status über `useAppServices().checkout.isEnabled()` und `mode === 'local'`; Dialog (role dialog/alertdialog) liegt in `OperatorRequests`; Feldmeldung per `aria-describedby`; „Meine Anfragen“-Zeile ist `BookingRequestRow`.
- `make test`: 20 neue Tests rot (Importfehler `./euro-input`, `./final-price` in 2 Dateien; Assertions sonst), 1043 bestehende grün, 2 vorher schon übersprungene.
- Auffälligkeiten: **Zahlungen** (Endpreis = später gezahlter Betrag), Mensch liest Betragsprüfung selbst.
