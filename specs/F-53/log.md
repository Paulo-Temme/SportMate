# Protokoll F-53

Freigabe: durch Orchestrator im Auftrag am 08.12.2026, menschliche Bestätigung offen (Renat arbeitet vom Handy und hat
Detailentscheidungen übertragen; Wunsch „muss unbedingt“ vom 07.12.2026).

## 2026-12-08 · planner (Orchestrator im Auftrag)
- Geänderte Dateien: `specs/F-53/spec.md` (neu), `specs/F-53/log.md`, `docs/backlog.md` (F-53 neu in E-5); Issue #17 angelegt (Labels `prio:must`, `epic:E-5` neu).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbank (Migration 0006, RPCs) – menschliches Review nötig.** Quelle ist Annahme. Demo-Zeiten von drei Treffen werden geändert.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/events/time-overlap.ts` (neu, nur Stubs `findOverlappingEvent`, `describeOverlap`), `src/lib/events/participation.ts` (`JoinBlockReason` um `overlap`, Parameter `ownEvents` an `checkJoinAvailability`, Platzhaltermeldung), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` (siehe Commit; grün).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Nur Schnittstellen-Stubs für den tester; Rümpfe werfen „noch nicht umgesetzt“, Meldung für `overlap` ist Platzhalter. Umsetzung folgt nach den Tests.

## 2026-12-08 · tester
- Geänderte Dateien: neu `src/lib/events/time-overlap.test.ts`, `src/components/create-event/create-wizard.test.tsx`, `e2e/f-53-ueberschneidung.spec.ts`; ergänzt `src/lib/events/participation.test.ts`, `src/lib/events/demo-events.test.ts`, `src/lib/data/local-event-repository.test.ts`, `src/lib/data/supabase-error-translation.test.ts`; `specs/F-53/spec.md` (Zuordnung), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` und `npx tsc --noEmit` grün; `npx vitest run` vorher (ohne meine Änderungen) 603 bestanden, 2 übersprungen; jetzt 52 neue Tests: 40 rot (aus dem richtigen Grund: Stub wirft, Demo-Zeiten alt, keine Prüfung, kein `role="alert"`, `EVENT_OVERLAP` unbekannt), 12 grün (Schutz: anschließend erlaubt, bisherige Gründe haben Vorrang, ohne `ownEvents` wie bisher); alle 603 alten bleiben grün. `npx playwright test --list`: 10 neue Fälle (5 Tests × 2 Projekte), nicht ausgeführt.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **AK5 der Spec widerspricht AK1** (Beachvolleyball ist abgesagt, kann also Tischtennis nicht sperren); E2E weicht deshalb ab, Begründung in der Zuordnung der Spec. Keine bestehenden Tests mussten wegen der Demo-Zeiten angepasst werden (Begründung in der Zuordnung). Für den Erstell-Assistenten muss der Coder die Meldung ohne Feld als `role="alert"` im Formular zeigen (bisher Toast). Datenbank-Migration (AK7) nur manuell prüfbar (M1, M2).

## 2026-12-08 · tester (Anpassung an Spec-Nachtrag AK5)
- Geänderte Dateien: `src/lib/events/demo-events.test.ts` (Test zu Badminton/Tischtennis entfernt, Zeitentabelle nur noch Volleyball; beides in diesem Branch neu geschrieben), `e2e/f-53-ueberschneidung.spec.ts` (Badminton-/Tischtennis-Fälle raus, Fall 15:00–17:00 rein), `specs/F-53/spec.md` (Nachtrag des Orchestrators, Zuordnung, Abweichungsabsatz entfernt), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: siehe Bericht (eslint, vitest, `playwright --list`).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Keine bestehenden Tests wegen der Volleyball-Zeit angepasst (Begründung in der Zuordnung).

## 2026-12-08 · tester (Korrektur AK3-Test)
- Geänderte Dateien: `src/lib/data/local-event-repository.test.ts` (Arrange im Test „auch wer einem Treffen 17–19 beigetreten ist …“: das Treffen 18–20 erstellt jetzt Mia (nicht in den Demodaten; Kim ist im Demo-Fußball 17–19) statt Tom, weil Tom nach AK4 keine zwei überschneidenden Treffen erstellen darf), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `npx vitest run src/lib/data/local-event-repository.test.ts` (siehe Bericht).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Absicht und Erwartung unverändert.

## 2026-12-08 · coder
- Geänderte Dateien: neu `supabase/migrations/0006_no_overlapping_participation.sql`; `src/lib/events/time-overlap.ts`, `participation.ts`, `demo-events.ts`; `src/lib/data/local-event-repository.ts`, `supabase-error-translation.ts`; `src/components/event/join-action.ts`, `detail-action.tsx`, `event-detail.tsx`; `src/components/create-event/create-wizard.tsx`, `create-wizard.module.css`; `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (62 Testdateien bestanden, 1 übersprungen; 654 Tests bestanden, 2 übersprungen; ESLint und Typprüfung ohne Befund). E2E nicht ausgeführt (macht der Orchestrator). Migration nicht ausgeführt (keine Datenbank).
- Versuche: 2 (erster Lauf stoppte an einem fehlerhaften Test)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Migration 0006 – menschliches Review nötig** (Profilsperre, `EVENT_OVERLAP`, Basis `create_event` aus 0003, Prüfung in `join_event` nach EVENT_FULL; manuelle Fälle M1, M2). STOPP im ersten Lauf: Der AK3-Test „auch wer einem Treffen 17–19 beigetreten ist…“ ließ Tom zwei überschneidende Treffen erstellen und widersprach damit AK4; nicht geändert, gemeldet, vom Orchestrator korrigiert (6b1adc8, dritte Person). Die Meldung im Erstell-Assistenten steht zusätzlich zum Toast als `role="alert"`.

## 2026-12-08 · security-reviewer
- Geänderte Dateien: `specs/F-53/sicherheit.md` (neu), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `diff` der Funktionsrümpfe `join_event` (0001 → 0006) und `create_event` (0003 → 0006): nur Ergänzungen (Profilsperre, Block `EVENT_OVERLAP`), nichts entfernt; `grep` über alle sperrenden RPCs in 0001–0005; `git diff 129cb6f~1..HEAD` (kein `service_role`/Secret, kein `dangerouslySetInnerHTML`). Migration nicht ausgeführt (keine Datenbank).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Migration 0006 – menschliches Review nötig.** Keine blockierenden Befunde, Urteil Freigabe. Rechte, `security definer`, `search_path = ''`, alle bisherigen Fehlercodes und Rückgaben bleiben; Sperrreihenfolge Profil → Treffen ohne Deadlock-Gefahr gegenüber leave_event, cancel_event und den Hallen-RPCs; Q2 unter READ COMMITTED erfüllt. Empfohlen: SEC-02 (`if not found` nach der Profilsperre), SEC-01 (`for no key update`); Hinweise SEC-03 (Q2 hängt an READ COMMITTED), SEC-04 (EVENT_OVERLAP vor INVALID_INPUT bei vertauschtem/zu langem Zeitraum), SEC-05 (`docs/architecture.md:173` nachziehen), SEC-06 (künftiges „Treffen bearbeiten“ muss prüfen). M1, M2, N1–N10 offen.

## 2026-12-08 · reviewer
- Geänderte Dateien: `specs/F-53/review.md` (neu), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint und Typprüfung ohne Befund; Vitest 62 Dateien bestanden, 1 übersprungen; 654 Tests bestanden, 2 übersprungen); `vitest run --coverage` (`time-overlap.ts` 90,9 % Anweisungen/87,5 % Zweige, `participation.ts` 100 %, `local-event-repository.ts` 98,7/93,9); Sonde gegen `LocalEventRepository` (Wiederbeitritt bei gespeicherter Überschneidung idempotent, volles überschneidendes Treffen → „Leider gerade ausgebucht.“). E2E nicht selbst ausgeführt (Orchestrator).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Migration 0006 – menschliches Review nötig.** Urteil: Freigabe mit Auflagen, nichts blockierend. REV-01 (wichtig): Idempotenz des Wiederbeitritts und Vorrang „ausgebucht“ im lokalen Repository ungetestet (Verhalten richtig). Hinweise REV-02 bis REV-09: Lade-/Fehlerzustand der eigenen Treffen in der Detailansicht, zusätzliche Abfragen, doppelter Meldungstext, schwacher Vorrangtest `unknown-date`, Doppelansage Toast + `role="alert"`, Stil laut Spec, ADR-Grundlage TS ↔ SQL, doppeltes `readState`.

## 2026-12-08 · tester (Tests zu Review-Befunden)
- Geänderte Dateien: `src/lib/data/local-event-repository.test.ts` (REV-01: 2 Tests), `src/lib/events/time-overlap.test.ts` und `src/lib/events/participation.test.ts` (REV-05: Test ungültiges Ziel; Vorrangtest `unknown-date` mit gültigem eigenem Zeitraum), `src/components/create-event/create-wizard.test.tsx` (REV-06: Toast gemockt; kein Toast bei Überschneidung, Netzfehler nur Toast), `specs/F-53/spec.md` (Zuordnung), `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` und `npx tsc --noEmit` grün; `npx vitest run`: 661 bestanden, 1 rot, 2 übersprungen. Rot ist nur der REV-06-Test (Toast wird bisher zusätzlich gezeigt). REV-01 und REV-05 sind Schutztests (Verhalten stimmt schon, deshalb grün).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: REV-02 nicht getestet: `ReadyDetail` lädt die eigenen Treffen über `useEventList` und `useParticipation` (Datenzugriff, Sitzung); ein Komponententest bräuchte ein großes Mock-Gerüst, und der Zustand „lädt“ ist erst mit der Umsetzung des Befunds (deaktivierter Knopf) beobachtbar. Besser über E2E oder nach der Umsetzung gezielt. REV-05: Bei ungültigem Ziel liefert `findOverlappingEvent` ohnehin `null`; der Vorrangtest beweist die Reihenfolge dort nur schwach, die Prüfung bleibt wie vom Review verlangt.

## 2026-12-08 · coder
- Geänderte Dateien: `supabase/migrations/0006_no_overlapping_participation.sql` (SEC-01 `for no key update`, SEC-02 `PROFILE_MISSING` bei fehlender Zeile, SEC-03 Annahme READ COMMITTED im Kopf, SEC-04 Prüfung in `create_event` nur bei `p_ends_at > p_starts_at`); `src/lib/events/time-overlap.ts`, `participation.ts`, `src/lib/data/supabase-error-translation.ts` (REV-04: Konstante `overlapWithoutTitleMessage`, `describeOverlap` mit Pflichttitel ohne Ersatztext); `src/lib/data/local-event-repository.ts` (REV-09: Stand wird an den Callback übergeben); `src/components/create-event/create-wizard.tsx` (REV-06: Fachfehler nur als `role="alert"`, Netzfehler als Toast); `src/components/event/detail-action.tsx`, `detail-action.module.css`, `event-detail.tsx` (REV-02: `aria-disabled` beim Laden der eigenen Treffen, Fokus bleibt; bei Ladefehler aktiv); `specs/F-53/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` (siehe Commit; grün). Migration nicht ausgeführt (keine Datenbank). E2E nicht ausgeführt.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Migration 0006 geändert** (Sperrmodus, PROFILE_MISSING, Zeitraumprüfung), menschliches Review nötig. Nicht umgesetzt wie angewiesen: REV-03, REV-08, SEC-05, SEC-06.
