# Protokoll F-74

- 2026-12-12 · planner/Orchestrator: Spec F-74 geschrieben, freigegeben von Paulo.
- 2026-12-12 · coder (Schritt A, Versuch 1): Tests AK1 bis AK5 (`booking-status-label.test.ts`, `jetzt-bezahlen.test.tsx`, `operator-payment-amount.test.tsx`, Ergänzung in `booking-payment-state.test.ts`) mit Stub; 13 neue Tests rot. Bestehende Tests nur im Text/Klick angepasst (Statustext „Bestätigt“, vorher „Jetzt bezahlen“ klicken). E2E-Dateien nur im Statustext angepasst, nicht gelaufen. Commit „F-74: Tests (rot, mit Stub)“.
- 2026-12-12 · coder (Schritt B, Versuch 1): Umsetzung. Statustext in `booking-status.ts`; Knopf „Jetzt bezahlen“ (`aria-expanded`) in `pay-booking-button.tsx`, Optionen nur im Zustand „noch nichts gezahlt, nicht aufgeteilt“ zugeklappt; `describeBookingPaymentAmount` und Betragszeile auf der Betreiberkarte (neben dem bisherigen Schild „Zahlung: …“). `make check` grün (120 Testdateien bestanden, 1 übersprungen; 1386 Tests bestanden, 2 übersprungen).
- ACHTUNG ZAHLUNGEN: Änderung am Zahlbereich und an der Zahlungsanzeige der Betreiberkarte; der Mensch soll `pay-booking-button.tsx` und `operator-requests.tsx` selbst lesen. Kein Login/Schema-Eingriff, nur Demo-Modus.
- Offen: E2E-Dateien (F-64 bis F-67, F-71, F-73) klicken noch nicht „Jetzt bezahlen“ und müssen bei einem E2E-Lauf angepasst werden.
