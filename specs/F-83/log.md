# Protokoll F-83

- 2026-12-13 · tester+coder (A-04): Spec, Tests AK1–AK5 (rot, mit Stub), Umsetzung: `selectBookingEntries` in `src/lib/events/booking-entries.ts` (nutzt `booking-payment-state`, `share-progress`), `booking-entry-card.tsx`, `use-booking-entries.ts`, Einbindung in `my-events-view.tsx` (Reiter „Ich nehme teil“). Versuche: 2 (1. Lauf: Testfehler in AK4 Reihenfolge, vom tester korrigiert). E2E nicht ausgeführt.
- BESONDERE VORSICHT: Zahlungsanzeige (nur Darstellung, keine Beträge geändert). Bitte lesen: `src/lib/events/booking-entries.ts`.
