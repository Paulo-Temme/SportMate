# Protokoll F-82

- 2026-12-13 · tester+coder (A-04): Spec, Tests AK1–AK3 (rot, mit Stub), Umsetzung: `describePaymentTone` in `src/lib/payments/booking-payment-state.ts`, Töne an den Zahlungs-Schildern der Betreiberkarte, Preiszeilen (Label links, Wert rechts) in `card.module.css`. Logik „alle bezahlt“ geprüft (Summe >= Endpreis), korrekt, unverändert. Versuche: 2 (1. Lauf: Endpreis-Hinweis bei offener Anfrage wieder entfernt, F-71 AK13). E2E nicht ausgeführt.
- BESONDERE VORSICHT: Zahlungsanzeige (nur Darstellung, keine Beträge geändert). Bitte lesen: `src/components/venues/operator-request-card.tsx`.
