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
