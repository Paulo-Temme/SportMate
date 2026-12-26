# Protokoll F-79

- 2026-12-12 · planner/Orchestrator: Spec F-79 geschrieben, freigegeben von Paulo (Zahlungen robust verbuchen, nie doppelt auslösen).
- 2026-12-12 · coder, Schritt A: Tests AK1–AK10 (AK10 nur E2E-Datei, nicht gelaufen) mit minimalen Stubs; Typecheck und Lint grün, neue Tests rot (Versuche: 1). Commit „F-79: Tests (rot, mit Stub)“.
- 2026-12-12 · coder, Schritt B: Umsetzung (`checkout-intent.ts`, Merkzettel im `LocalPaymentRepository`, Sperre in `checkSharePayable`/`checkPaymentAllowed` und `use-start-payment`, `settle-return.ts`, `pending-payment.tsx`). `make check` grün: 135 Testdateien bestanden, 1 übersprungen; 1469 Tests bestanden, 2 übersprungen (Versuche: 1).
- Abweichung: `?zahlung=abgebrochen` nennt keine Session; der Abbruch löscht den jüngsten Merkzettel der angemeldeten Person.
- Besondere Vorsicht: Zahlungen. Der Merkzettel im localStorage enthält Hallenname und Zeiten, keine Kartendaten. Die Sperre ist nur clientseitig (Demo-Modus), keine serverseitige Sperre.
