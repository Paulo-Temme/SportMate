# Protokoll F-58

Freigabe: Renat Schentler am 08.12.2026 im Chat (Inhalte); Wortlaut der AKs von Claude im Auftrag.

## 2026-12-08 · planner
- Geänderte Dateien: `specs/F-58/spec.md` (aus dem freigegebenen Entwurf übernommen, Inhalt unverändert), `specs/F-58/log.md`, `docs/backlog.md` (F-58 in E-2, Vermerk bei F-12).
- Ausgeführte Befehle und Ergebnis: keine (nur Doku).
- Versuche: 1
- Auffälligkeiten: Spec aus Entwurf übernommen, Freigabe Renat Schentler 08.12.2026. Quelle FB-63 (Nutzertest NT1). F-07 beschreibt nur den Filter, nicht die Anzeige; dort kein Vermerk.

## 2026-12-08 · tester
- Geänderte Dateien: `src/lib/events/event-presentation.test.ts` (F-58 AK1/AK2 neu, F-00 AK4 geändert durch F-58), `src/components/event/event-card.test.tsx` (F-58 AK3 neu, F-12 AK2 geändert durch F-58), `src/components/create-event/step-fields.test.tsx` (F-58 AK4 neu), `src/components/discover/filter-controls.test.tsx` (F-58 AK5 neu), `e2e/f-12-details.spec.ts` (F-12 AK2 / F-58 AK3), `e2e/f-05-liste.spec.ts` (F-05 AK2 / F-58 AK3, Ein-Zeilen-Prüfung bleibt), `specs/F-58/log.md`.
- Ausgeführte Befehle und Ergebnis: `make lint` grün, `make typecheck` grün, `make test`: 13 fehlgeschlagen, 895 bestanden, 2 übersprungen (bedingte Supabase-Tests). Rot sind nur die F-58-Tests und die durch F-58 geänderten Tests (AK1: 6, F-00 AK4: 1, AK3/F-12 AK2: 2, AK4: 4), jeweils aus dem richtigen Grund (Text „Alter: … Jahre“ statt „Empfohlen: … Jahre“; keine Gruppe „Altersgruppe (Empfehlung)“). E2E nicht ausgeführt (macht der Mensch).
- Versuche: 1
- Auffälligkeiten: AK2 (Randwerte) und AK5 (Filter unverändert) beschreiben unverändertes Verhalten; ihre Tests sind bewusst schon grün und sichern gegen Rückschritte. grep nach „Alter: 20–25 Jahre“ / „Jahre“: keine weiteren betroffenen Tests außer den in der Spec genannten. In der Detailansicht bleibt die Beschriftung „Alter“ am Symbol (laut Spec nicht enthalten); der E2E-Test prüft daher nur, dass „Alter: 20–25 Jahre“ fehlt.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/events/event-presentation.ts` (`describeAgeGroup` liefert „Empfohlen: … Jahre“), `src/components/create-event/choice-chips.tsx` (optional `hint`, per `aria-describedby` mit der Gruppe verknüpft, Klasse `hint` wie die anderen Hinweise), `src/components/create-event/step-details.tsx` (Legende „Altersgruppe (Empfehlung)“, Hinweis „Nur eine Empfehlung – teilnehmen können alle.“), `specs/F-58/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Exit 0); Tests: 908 bestanden, 2 übersprungen (910), 78 Testdateien bestanden, 1 übersprungen. E2E nicht ausgeführt (macht der Mensch).
- Versuche: 1
- Auffälligkeiten: keine Änderung an Datenmodell, Prüfung oder Filter. Kein Login-, Rechte- oder Datenbankcode betroffen.
