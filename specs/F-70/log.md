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
