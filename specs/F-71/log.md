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

## 2026-12-09 · coder (Schritt A: Stub, committet als `F-71: Tests (rot, mit Stub)`)
- Stubs `src/lib/payments/euro-input.ts`, `final-price.ts`, optionales Feld `finalPriceCents`, dritter Parameter bei `confirmBooking` und `decideRequest`. Keine Logik.
- `typecheck` und `lint` grün; `make test`: 37 F-71-Tests rot, 1058 grün, 2 übersprungen.
- Versuche: 2 (erster Stub hatte Lint-Warnungen und fehlenden Parameter in den Repository-Klassen).

## 2026-12-09 · coder (Schritt B: Umsetzung, NICHT committet, angehalten)
- **Besondere Vorsicht: Zahlungen.** Der Endpreis ist der später gezahlte Betrag; der Mensch liest `src/lib/payments/euro-input.ts`, `final-price.ts` und `confirmBooking` selbst.
- Umgesetzt: Kernlogik `src/lib/payments/` (`payment-model`, `euro-input`, `final-price`), `confirmBooking` mit Endpreis, `finalPriceCents` am Typ (Pflichtfeld) und in `booking-creation`, `operator-view`, `booking-row-mapping` (immer `null`), `demo-bookings` (Lea 5000), Local-Repository, Supabase sendet nichts, `CheckoutClient.isEnabled()` über `data-services` und `useAppServices`, Dialog `final-price-dialog`, Anzeige in Betreiberkarte und „Meine Anfragen“.
- Ergebnis: alle 37 F-71-Tests grün. `make check` ist NICHT grün: 4 ältere Tests und 1 Typfehler, alle durch das Pflichtfeld `finalPriceCents` (Spec: `number | null`):
  `src/lib/data/booking-row-mapping.test.ts` (AK1, erwartet Objekt ohne Feld), `src/lib/venues/booking-request.test.ts` (AK1, AK3, AK9, erwarten Objekt/Schlüsselliste ohne Feld), `src/lib/venues/operator-overview.test.ts` Zeile 10 (Typfehler, Feld fehlt).
- Ich ändere keine Tests; der tester muss diese drei Dateien anpassen (`finalPriceCents: null` bzw. Schlüssel `finalPriceCents` ergänzen). Danach `make check` und Commit `F-71: Umsetzung`.
- Versuche: 1.

## 2026-12-09 · tester (Folgeauftrag)
- Drei ältere Testdateien (`booking-row-mapping.test.ts`, `booking-request.test.ts`, `operator-overview.test.ts`) um das Pflichtfeld `finalPriceCents: null` ergänzt; Prüfaussagen unverändert. `make test`: 1095 grün, 0 rot; `npm run typecheck` ohne Fehler.
