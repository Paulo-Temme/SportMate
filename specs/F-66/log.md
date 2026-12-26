# Protokoll F-66

Jeder Agent hängt nach seinem Schritt einen Eintrag an.

## 2026-12-09 · planner/architect
- Spec-Entwurf erstellt und nach Entscheidungen von Paulo überarbeitet, freigegeben 2026-12-09.
- Geänderte Dateien: `specs/F-66/spec.md` (aus `specs/_entwurf/F-66/spec.md` übernommen, Inhalt unverändert).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1.
- Auffälligkeiten / Mensch muss selbst lesen: **Zahlungen**. Schnittstellenänderung `EventRepository` (`ParticipantEntry.userId`) –
  `docs/architecture.md` nachziehen (architect). Widerspricht F-50 „Nicht enthalten“ (Teilen der Hallenkosten) und dem
  Vision-Nicht-Ziel „Kostenaufteilung“; abgetrennte Stripe-Demo, siehe F-64.

## 2026-12-09 · planner/architect (Nachbesserung, Auftrag Orchestrator)
- Geänderte Dateien: `specs/F-66/spec.md` – AK-Reihenfolge geordnet (AK17, AK18 vor AK19–AK22); Nummern und Inhalte unverändert.
- Ausgeführte Befehle: keine.

## 2026-12-09 · planner/architect (Prüfung Ersatz für Alex, Auftrag Orchestrator)
- Auftrag: Alex im Demo-Treffen (AK22, morgen 18–20 Uhr) durch eine Demo-Person ersetzen, die morgen 18–20 Uhr frei ist (F-53).
- Geprüft in `src/lib/events/demo-events.ts` und `src/lib/events/demo-people.ts` (Demo-Personen: lea, tom, alex, kim, sam, nora, emi):
  morgen 17–19 `demo-fussball-campus` mit alex, kim, sam, nora, emi; morgen 19–21 `demo-volleyball-hafen` mit alex, kim, sam, nora.
  Außer Lea und Tom überschneidet sich **jede** Demo-Person mit 18–20 Uhr (alle fünf sind im Fußball 17–19).
- Ergebnis: kein zulässiger Ersatz vorhanden. Spec **nicht geändert**; Entscheidung an den Orchestrator zurückgegeben.
- Geänderte Dateien: nur dieses Protokoll.

## 2026-12-09 · planner/architect (Demo-Treffen nur Lea und Tom, Entscheidung Orchestrator: Option 3)
- Geänderte Dateien: `specs/F-66/spec.md`, `specs/F-67/spec.md`, `specs/F-70/spec.md` (je Vermerk unter „Änderungen“).
- F-66: Szenario, AK15 (`[lea 2500, tom 2500]`), AK16 (2500), AK17 (zwei Zeilen, „Lea 25 € · Tom 25 €“), AK18 („Aufgeteilt auf 2 Personen“,
  „Anteil bezahlen: 25 € (Testmodus)“), AK22 (Mitglieder `lea`, `tom`), Oberfläche, M1 (Lea 30 €, Tom 15 € → fehlen 5 €). Unit-AK mit eigenen
  Drei-Personen-Daten (AK1–AK9, AK14, AK21) unverändert.
- Nachgerechnet (ganzzahlig): 5000 / 2 = 2500, Rest 0 → `lea 2500, tom 2500`, Summe 5000. 20 % von 2500 = 500 (2500 = 100·25 + 0 → 25·20 = 500),
  Rest vor Ort 2000. Anzahlung beider: 500 + 500 = 1000 von 5000 → `partial`. M1: 3000 + 1500 = 4500, fehlen 500 Cent = 5 €.
- Ausgeführte Befehle: keine. Hinweis für den coder: `demo-events.ts` (`demo-badminton-halle-testdaten`) hat noch `participants: ['lea', 'tom', 'alex']`;
  AK22 verlangt `['lea', 'tom']`.

## 2026-12-09 · tester
- **Zahlungen (Mensch liest selbst): Rundung und Überlaufschutz der Aufteilung (`splitEvenly`, `findShareError`), wer welchen Betrag zahlt.** Tests zu AK1–AK22 (inkl. AK3a, AK3b).
- Neu: `src/lib/payments/cost-split.test.ts`, `src/lib/payments/share-change.test.ts`, `src/components/payments/cost-split-dialog.test.tsx`, `e2e/f-66-kosten-aufteilen.spec.ts` (E2E nicht ausgeführt).
  Ergänzt: `src/lib/payments/share-status.test.ts`, `src/lib/events/demo-events.test.ts` (AK22), `src/lib/data/local-payment-repository.test.ts` (AK15, AK16), `src/lib/data/supabase-gateways.test.ts` (userId).
- Von der Spec erzwungene Anpassung eines früheren Tests: `src/lib/data/local-event-repository.test.ts` (F-20 AK1, `ParticipantEntry.userId` in den erwarteten Einträgen; Prüfaussage sonst gleich) – dadurch zunächst rot.
- Ebenfalls erzwungen (Mock der Dienste, Prüfaussagen unverändert): `pay-booking-button.test.tsx` und `payment-plan-choice.test.tsx` bekommen `events.listEvents`/`listParticipants` und `payments.listShares` im Mock, weil „Meine Anfragen“ künftig beides lädt.
- `make test`: 26 Tests rot (neu), 1216 grün, 2 übersprungen (schon vorher); 2 Dateien rot wegen fehlender Module.
- 2026-12-09 · tester (Anpassung an geänderte Specs): Demo-Treffen nur Lea und Tom. Angepasst: `demo-events.test.ts` (AK22), `local-payment-repository.test.ts` (AK15/AK16: 2500/2500), `cost-split-dialog.test.tsx` und `e2e/f-66-kosten-aufteilen.spec.ts` (zwei Personen, 25 €).
  Durch das neue Demo-Treffen gebrochene frühere Tests (Aussage unverändert): `local-event-repository.test.ts` (F-53 AK3/AK4: freie Ersatzpersonen statt Lea/Tom), `tests/integration/event-booking-link.int.test.ts` (F-50 AK4/AK5: Demo-Treffen vorher absagen; AK4 „ohne Buchung“ nimmt das Demo-Treffen aus), `e2e/f-50-treffen-mit-halle.spec.ts` (Demo-Treffen vorher absagen), `e2e/f-53-ueberschneidung.spec.ts` (16–18 statt 18–20), `e2e/f-22-teilnahme.spec.ts` (F-24 AK4: Lea organisiert 3 statt 2). E2E nicht ausgeführt.

## 2026-12-09 · coder
- **Zahlungen (Mensch liest selbst): Rundung und Überlaufschutz in `splitEvenly`/`findShareError`, wer welchen Anteil zahlt, Prüfung bei der Rückkehr (eigener Anteil, dann Plan).**
- Schritt A (Commit „F-66: Tests (rot, mit Stub)“): 55 Tests rot in 8 Dateien, 1232 grün. Danach Testanpassung des testers (Demo-Treffen nur mit Lea und Tom), eigener Commit.
- Schritt B: neu `src/lib/payments/cost-split.ts` (`splitEvenly` mit `Rest = Ziel % Anzahl`, `findShareError`, `describeSplitDrift`), `share-change.ts`, `src/components/payments/cost-split-dialog.tsx`; geändert `payment-messages`, `payment-rules` (`shares`: mit Aufteilung zahlt jede Person ihren Anteil, nur eigene Zahlungen zählen), `share-status` („Nichts zu zahlen“), `LocalPaymentRepository` (`listShares`, `saveShares`, Schlüssel `sportmate.payment-shares`, Prüfung über `SplitContext`), `data-services` (Verdrahtung mit Sitzung, Buchungen, Treffen), `ParticipantEntry.userId` (`stored-event`, `supabase-event-repository`), `demo-events` (Treffen „Badminton in der Halle (Testdaten)“, Lea und Tom), `pay-booking-button.tsx`, `checkout-return-view.tsx` (erwartet den eigenen Anteil nach Plan).
- Hinweis: `PaymentPlanChoice` prüft die Anzahlung nur gegen den eigenen Anteil, nicht gegen alle Anteile.
- E2E nicht ausgeführt (Port 3000 durch fremden `next dev` belegt). Bekanntes Risiko: `e2e/f-54-meine-treffen-karten.spec.ts` („Nächstes Treffen“ erwartet Strandlauf, Leas nächstes Treffen ist jetzt das Demo-Treffen morgen).
