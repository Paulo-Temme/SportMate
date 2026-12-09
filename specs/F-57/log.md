# Protokoll F-57

Freigabe: Renat Schentler am 08.12.2026 im Chat (Inhalte); Wortlaut der AKs von Claude im Auftrag. Verkleinert am 08.12.2026 von Renat Schentler, Überblick → F-59.

## 2026-12-08 · planner
- Geänderte Dateien: `specs/F-57/spec.md` (aus dem Entwurf, verkleinert), `specs/F-57/log.md`, `specs/_entwurf/F-57.md` (gelöscht), `docs/backlog.md` (F-57 und F-59 in E-4, Vermerk bei F-17), `docs/feedback.md` (FB-60 → F-59), `docs/testing/nutzertests/2026-12-08-runde-1/auswertung.md` (Zusammenfassung → F-59).
- Ausgeführte Befehle und Ergebnis: nur lesend `grep` nach „Beginn“, „Ende“, „toBeFocused“ in `e2e/` und `src/`.
- Versuche: 1
- Auffälligkeiten: Ohne Überblick bleibt der Ablauf Schritt 3 → „Veröffentlichen“; bestehende Tests müssen voraussichtlich nicht geändert werden, nur grün bleiben. Ein E2E-Test (AK7), sonst Unit und Komponente.

## 2026-12-08 · tester
- Geänderte Dateien: `src/components/create-event/create-wizard.test.tsx` (AK2, AK5, AK7, AK8 Fokus, AK9), `src/components/create-event/step-fields.test.tsx` (AK6, AK8 Verknüpfung und `role="alert"`), `e2e/f-57-erstellen-fehler.spec.ts` (AK7, 375 × 812), `specs/F-57/log.md`.
- Ausgeführte Befehle und Ergebnis: `make test` – 13 neue F-57-Tests rot aus dem richtigen Grund (Ende nicht verschoben, kein Fokus/Scrollen, Hinweis alt, Gruppenfehler nicht verknüpft), alle alten grün; `make lint` grün; `make typecheck` grün. E2E nicht ausgeführt.
- Versuche: 2 (erst fehlten Wartezeiten auf den Schrittwechsel der Animation).
- Auffälligkeiten: Unit-Test für AK1/AK3/AK4 (`src/lib/events/end-time.test.ts`) ist entworfen, aber nicht committet: `src/lib/events/end-time.ts` fehlt, ein Import ließe `make typecheck` scheitern. Der coder legt zuerst den Stub `shiftEndTime` an (wie F-52 „Schnittstellen-Stubs“), danach folgt der Test. Der Fachfehler mit Feld (AK7) nutzt `startsAt`; dessen Meldung steht bisher am Feld „Datum“, darum erwartet der Test den Fokus dort.

## 2026-12-08 · tester (Nachtrag)
- Geänderte Dateien: `src/lib/events/end-time.test.ts` (AK1, AK3, AK4), `specs/F-57/log.md`.
- Ausgeführte Befehle und Ergebnis: `make test`: 6 neue Unit-Tests rot gegen den Stub (068602f). Die 7 AK4-Fälle „Ende bleibt unverändert“ sind schon gegen den Stub grün, weil er `previousEnd` zurückgibt; sie sichern das Verhalten der späteren Umsetzung ab. Insgesamt 19 F-57-Tests rot, alle alten grün; `make lint` und `make typecheck` grün.
- Versuche: 1

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/events/end-time.ts` (`shiftEndTime` statt Stub), `src/components/create-event/step-place-time.tsx` (Beginn verschiebt Ende), `step-details.tsx` (Hinweis Treffpunkt), `choice-chips.tsx` (Fehler per `aria-describedby` verknüpft, `aria-invalid`), `create-wizard.tsx` (Scrollen und Fokus zum ersten fehlerhaften Feld, neuer Schritt oben mit Fokus auf der Überschrift), `src/components/map/location-picker.tsx` (Gruppe fokussierbar, Meldung verknüpft als `role="alert"`), `specs/F-57/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün: Lint ohne Befund, Typprüfung grün, Tests 942 bestanden, 2 übersprungen (80 Dateien); alle 19 F-57-Tests grün. E2E nicht ausgeführt.
- Versuche: 3 (1: Überschrift blieb dasselbe Element, Fokus galt vor dem Schrittwechsel als erreicht → `key={step}` an der Überschrift; 2: Lint-Warnung `aria-invalid` an `role="group"` → Kartengruppe trägt stattdessen `data-error`).
- Auffälligkeiten: Der Fokus läuft in einer kleinen Komponente im Schrittrahmen, damit er erst greift, wenn der neue Schritt nach der Übergangsanimation im DOM steht. Scrollen ohne Animation bei `prefers-reduced-motion` (Q1). Kein Login-, Rechte- oder Datenbankcode berührt.

## 2026-12-09 · reviewer
- Geänderte Dateien: `specs/F-57/review.md`, `specs/F-57/log.md`.
- Ausgeführte Befehle und Ergebnis: `git diff 962cf7a..HEAD`; `make check` grün (942 bestanden, 2 übersprungen); `make coverage` gesamt 94,13 % Anweisungen, `src/lib/events` 100 % Zeilen. E2E nicht ausgeführt (läuft parallel).
- Versuche: 1
- Auffälligkeiten: Freigabe, 5 × Hinweis. Kartengruppe ohne `aria-invalid` ist vertretbar: Meldung per `aria-describedby` und `role="alert"` verknüpft, Fokus auf der Gruppe; Abweichung von Q1 in der Spec vermerken (REV-03). Kein Login-, Rechte- oder Datenbankcode.
