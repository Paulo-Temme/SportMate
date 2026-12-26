# Protokoll F-70

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-70/spec.md` (aus `specs/_entwurf/F-70/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Rechte und Datenschutz (NFR-7)** – nur Betreiberin der Halle sieht den Zahlungsstand,
  keine Namen oder Konto-Kennungen der Zahlenden; **Zahlungen**. Abgetrennte Stripe-Demo, siehe F-64.

## 2026-12-09 · planner/architect (Nachbesserung, Auftrag Orchestrator)
- Geänderte Dateien: `specs/F-70/spec.md`.
- Einheitliche Signatur `describeBookingPaymentState(targetCents: number | null, paidCents: number)` in AK1, AK4 und Entwurf.
- `listPaymentStatesForVenue(venueId)` liest die angemeldete Person aus der geteilten `LocalSession`, nach dem Muster von
  `LocalVenueRepository` (`src/lib/data/local-venue-repository.ts`, `requireViewer()`); Besitz und Endpreis kommen über `VenueRepository`
  (`getVenue` → `isViewerOperator`, `listOperatorRequests`). AK9 als Integration präzisiert (Gast, fremde Halle, eigene Halle).
- Ausgeführte Befehle: keine. Mensch muss selbst lesen: **Rechte** (Prüfung „nur Betreiberin“ in AK9).

## 2026-12-09 · planner/architect (Demo-Treffen nur Lea und Tom, Entscheidung Orchestrator: Option 3)
- Geänderte Dateien: `specs/F-70/spec.md` – Szenario („Lea noch nicht“), Werte-Kopf (`lea 2500, tom 2500`), AK2 (gezahlt 2500 → `partial`),
  AK3 (500 + 500 = 1000 von 5000 → `partial`). Ausgeführte Befehle: keine.

## 2026-12-12 · tester und coder (kleine Story, ein Agent, A-04)
- **Zahlungen und Datenschutz NFR-7 (Mensch liest selbst): Die Betreiberin sieht nur Zustand und Text je Buchung, nie Konto-Kennungen oder Namen der Zahlenden.** `listPaymentStatesForVenue` prüft Anmeldung und Betrieb der Halle aus der geteilten `LocalSession`; `toOperatorRequestView` übernimmt nur `paymentState`.
- Versuche: 1 für Tests (Commit „F-70: Tests (rot, mit Stub)“, 13 neue Tests rot), 2 für die Umsetzung (erster Lauf scheiterte an Lint „refs during render“ und an einer Endlosschleife durch wechselnde Mock-Objekte; Ursache gefunden und behoben).
- Neu: `src/lib/payments/booking-payment-state.ts`, `src/lib/venues/operator-view.test.ts`. Geändert: `operator-view.ts`, `venue-model.ts`, `payment-repository.ts`, `local-payment-repository.ts`, `data-services.ts`, `payment-messages.ts`, `operator-request-card.tsx`, `operator-requests.tsx`, `local-venue-repository.ts` (Aufruf von `toOperatorRequestView`).
- Nicht umgesetzt: AK10 (E2E-Datei), Platz reservieren während des Ladens (Schild fehlt bis zum Laden).
- `make check` grün: 111 Testdateien bestanden, 1336 Tests bestanden, 2 übersprungen; Lint 0 Fehler, 1 Warnung (schon vorher).

## 2026-12-26 · tester (Nachtrag AK10, Auftrag Renat Schentler)
- Neu: `e2e/f-70-zahlungsstand-betreiber.spec.ts`. Geändert: `e2e/support.ts` (gemeinsame Schritte aus dem F-67-Test hierher gezogen),
  `e2e/f-67-anteil-bezahlen.spec.ts` (nutzt sie), `specs/F-70/spec.md` (AK10, Q1, M1 an F-78 angepasst).
- Befund: Die App verhält sich wie in F-78 entschieden: „Zahlung: teilweise“ und „Tom · 25 € · <Zeitpunkt>“, keine E-Mail, keine Konto-Kennung.
  Kein Anwendungscode geändert; der Test war deshalb sofort grün.
- `npx playwright test f-67 f-70`: 6 passed (Mobile Chrome und Desktop Chrome). Versuche: 1.
- Mensch muss selbst lesen: **Datenschutz (NFR-7)** – die geänderte Q1 erlaubt Anzeigenamen gegenüber dem Betreiber.
