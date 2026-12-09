# F-57: Erstellen-Assistent: Endzeit und sichtbare Fehler

Epic: E-4 Treffen organisieren · Priorität: mittel (Should) · Größe: S
Art: ändern (ändert Verhalten von F-17) · Issue: #32
Status: freigegeben am 08.12.2026 von Renat Schentler im Chat (Inhalte); Wortlaut der AKs von Claude im Auftrag; verkleinert am 08.12.2026 von Renat Schentler, Überblick → F-59

## Änderung oder Entfernung
- Anlass: FB-59, FB-61, FB-62 (Nutzertest NT1); KI-gestützter Probelauf 08.12.2026 (`docs/testing/nutzertests/2026-12-08-probelauf-ki/`) für den Punkt sichtbare Fehler. Entscheidung des Teams am 08.12.2026. Der Überblick vor dem Veröffentlichen (FB-60) ist ausgegliedert in F-59.
- Bisherige AKs → neue AKs (F-17):
  - F-17 AK1: unverändert (drei Schritte, „Veröffentlichen“ in Schritt 3).
  - F-17 AK2 alt: ohne Treffpunkt „Veröffentlichen“ → Feld markiert, Meldung. → neu: zusätzlich scrollt die Seite zum Feld „Treffpunkt“ und der Fokus steht darin (AK7 hier); Meldung unverändert.
  - F-17 AK3: Meldungen unverändert; „Das Ende muss nach dem Beginn liegen“ entsteht nur noch durch eine Eingabe am Feld „Ende“ (AK1–AK4 hier).
  - F-17 AK4, AK5: unverändert.
- Wegfallende Tests: keine. Die Tests der alten AKs bleiben gültig (Liste unter „Betroffene bestehende Tests“).
- Wegfallender oder geänderter Code: `create-wizard.tsx` (Fokus und Scrollen), `step-place-time.tsx` (Beginn verschiebt Ende), `step-details.tsx` (Hinweis Treffpunkt), `choice-chips.tsx` und `location-picker.tsx` (Fehler verknüpft, fokussierbar).
- Betroffene Doku und Diagramme: `docs/backlog.md` (F-17 Änderungen, F-57 und F-59 neu).

## Story
Als Organisatorin möchte ich, dass das Ende beim Verschieben des Beginns mitwandert und ich Fehler sofort finde, damit ich ein Treffen ohne Suchen und ohne falsche Angaben veröffentliche.

## Herkunft
Quelle: FB-59, FB-61, FB-62 (Nutzertest NT1, `docs/testing/nutzertests/2026-12-08-runde-1/`); für sichtbare Fehler zusätzlich KI-gestützter Probelauf 08.12.2026 (`docs/testing/nutzertests/2026-12-08-probelauf-ki/`).
Stakeholder: Organisatorinnen und Organisatoren.
Begründung: Das Team hat nach NT1 und dem Probelauf am 08.12.2026 Endzeit, Treffpunkt-Hinweis und sichtbare Fehler als Änderungen entschieden (Einzelheiten in den Feedback-Einträgen).

## Szenario
Lea erstellt ein Volleyballtreffen. In Schritt 2 stellt sie den Beginn von 18:00 auf 19:30, das Ende springt auf 21:30. In Schritt 3 vergisst sie den Treffpunkt; nach „Veröffentlichen“ springt die Seite zum Feld „Treffpunkt“ und der Cursor steht darin. Sie trägt den Treffpunkt ein und veröffentlicht.

## Akzeptanzkriterien (funktional)
Endzeit folgt dem Beginn
- AK1 (Unit): Gegeben Beginn 18:00, Ende 20:00. Wenn der Beginn auf 19:30 geändert wird, dann ist das Ende 21:30. Gegeben Beginn 19:30, Ende 21:00: Beginn 18:30 ergibt Ende 20:00. Funktion `shiftEndTime`.
- AK2 (Integration): Gegeben Schritt 2 mit Beginn 18:00, Ende 20:00. Wenn das Ende auf 21:00 und danach der Beginn auf 19:00 gesetzt wird, dann zeigt „Ende“ 22:00. Ändern des Endes selbst ändert den Beginn nicht (Ende 21:00 → Beginn bleibt 18:00).
- AK3 (Unit, Randwert Mitternacht): Gegeben Beginn 18:00, Ende 20:00. Wenn der Beginn auf 22:30 geändert wird, dann ist das Ende 23:59 (ein Treffen endet am selben Tag wie bisher). Wird der Beginn danach auf 20:00 gesetzt, bleibt die dann gültige Dauer 1 Std. 29 Min. erhalten: Ende 21:29.
- AK4 (Unit, Fehlerfall): Gegeben eine bisherige Dauer, die nicht gilt (Ende 17:00 vor Beginn 18:00, Ende gleich Beginn, Dauer über 12 Std., Ende leer oder unlesbar), oder ein neuer Beginn, der leer oder unlesbar ist. Wenn der Beginn geändert wird, dann bleibt das Ende unverändert; „Weiter“ meldet wie bisher „Das Ende muss nach dem Beginn liegen.“ bzw. die Höchstdauer (F-17 AK3, BUG-04).
- AK5 (Integration): Gegeben eine gewählte Hallenbuchung (F-50) oder eine Vorlage (F-56). Wenn Beginn und Ende daraus übernommen werden, dann gelten genau diese Zeiten (keine Verschiebung); erst eine spätere Änderung am Feld „Beginn“ verschiebt das Ende.

Treffpunkt
- AK6 (Integration): Gegeben Schritt 3. Dann heißt das Feld weiter „Treffpunkt“, bleibt Pflicht (5–200 Zeichen, Meldung „Bitte den Treffpunkt mit 5–200 Zeichen beschreiben.“ unverändert) und hat den über `aria-describedby` verknüpften Hinweis „Wo genau trefft ihr euch? z. B. „Eingang Nord, am Netz 2““.

Sichtbare Fehler
- AK7 (Integration + E2E): Gegeben ein Schritt mit einer fehlenden oder falschen Angabe (Titel „V“ in Schritt 1, Ende 17:00 in Schritt 2, kein Treffpunkt in Schritt 3). Wenn „Weiter“ oder „Veröffentlichen“ gewählt wird, dann bleibt der Schritt offen, nichts wird gespeichert, die Seite scrollt das fehlerhafte Feld in den sichtbaren Bereich und setzt den Fokus hinein (Integration: `scrollIntoView` aufgerufen, Feld hat Fokus und `aria-invalid="true"`). Liefert „Veröffentlichen“ einen Fachfehler mit Feld (z. B. Beginn liegt inzwischen in der Vergangenheit), öffnet sich der Schritt dieses Felds und es gilt dasselbe. E2E (einziger E2E-Test dieser Story) auf 375 × 812 px, Schritt 3 ohne Treffpunkt, „Veröffentlichen“: Feld „Treffpunkt“ ist `toBeInViewport()` und `toBeFocused()`.
- AK8 (Integration): Gegeben ein Fehler an einer Auswahl oder an der Karte (Sportart, Niveau, Alter; Kartenpunkt). Dann geht der Fokus auf die gewählte Option, sonst auf die erste Option der Gruppe; bei der Karte auf die Gruppe „Treffpunkt auf der Karte“. Die Meldung ist mit der Gruppe über `aria-describedby` verknüpft und steht als `role="alert"`.
- AK9 (Integration): Gegeben die Seite ist in Schritt 2 nach unten gescrollt. Wenn „Weiter“ ohne Fehler oder „Zurück“ gewählt wird, dann beginnt der neue Schritt oben (Scrollposition 0) und der Fokus steht auf der Überschrift des Schritts (z. B. „Details“). Ausnahme: hat der Schritt einen Fehler, gilt AK7.

## Qualitätsanforderungen
- Q1 Barrierefreiheit: Jede Fehlermeldung ist mit ihrem Feld oder ihrer Gruppe über `aria-describedby` verknüpft, das Feld trägt `aria-invalid="true"`, die Meldung `role="alert"`. Fokus und Scrollen ohne Animation, wenn `prefers-reduced-motion: reduce` gesetzt ist.

## Randbedingungen
- Ein Treffen beginnt und endet am selben Tag (Datum gilt für Beginn und Ende, wie bisher in `buildEventInput`); deshalb höchstens 23:59.
- Die Prüfung je Schritt bleibt `findStepErrors`; es wird höchstens ein Fehler gleichzeitig gemeldet (erster Fehler), also gibt es genau ein Ziel für Fokus und Scrollen.
- Der Assistent behält drei Schritte („Schritt n von 3“), „Veröffentlichen“ bleibt in Schritt 3.
- „Nochmal organisieren“ (F-56) beginnt weiter in Schritt 2.

## Nicht enthalten
- Überblick vor dem Veröffentlichen (FB-60) → F-59.
- Vorausgewählte Sportart, Karte nach dem Veröffentlichen, Zusammenlegen der Ortsfelder (offen).
- Treffen über Mitternacht, Endzeit-Verhalten in der Hallenanfrage (F-33).

## Entwurf
Betroffene Bausteine: Oberfläche „Erstellen-Assistent“; Kernlogik „Treffen“ (neue reine Zeitfunktion). Keine Schnittstelle zu Datenzugriff oder Datenbank ändert sich.
Neue oder geänderte Dateien: `src/lib/events/end-time.ts` (+ `end-time.test.ts`) neu; `src/components/create-event/create-wizard.tsx`, `step-place-time.tsx`, `step-details.tsx`, `choice-chips.tsx`; `src/components/map/location-picker.tsx`.
Öffentliche Funktionen:
- `shiftEndTime(previousStart: string, previousEnd: string, nextStart: string): string` – Zeiten als „HH:MM“; Rückgabe neues Ende; bei ungültiger bisheriger Dauer oder unlesbarem neuen Beginn `previousEnd` unverändert; höchstens „23:59“. Wirft nicht.
- `WizardStep` bleibt `1 | 2 | 3`; `stepOfField` unverändert.
Änderungen am Datenmodell: keine.

## Oberfläche
Schritte 1–3 wie bisher, „Veröffentlichen“ in Schritt 3. Zustände: Eingabe, Fehler am Feld (Scrollen und Fokus zum Feld, AK7, AK8), Fehler ohne Feld (Überschneidung, F-53 AK4, `role="alert"` wie bisher), veröffentlicht wird (Knopf gesperrt), Erfolg (bisherige Bestätigung „Treffen veröffentlicht“). Alles per Tastatur bedienbar.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7, Q1 | Smartphone, Bildschirmleser an | Schritt 3 ohne Treffpunkt, „Veröffentlichen“ | Bildschirmleser liest Feld „Treffpunkt“ und Meldung vor | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1, AK3, AK4 | Unit | `F-57 AK1/AK3/AK4: …` | `src/lib/events/end-time.test.ts` |
| AK2, AK5, AK7, AK9 | Integration | `F-57 AK2/AK5/AK7/AK9: …` | `src/components/create-event/create-wizard.test.tsx` |
| AK6, AK8 | Integration | `F-57 AK6/AK8: …` | `src/components/create-event/step-fields.test.tsx` |
| AK7 | E2E | `F-57 AK7: …` | `e2e/f-57-erstellen-fehler.spec.ts` |

## Betroffene bestehende Tests (anpassen, nicht löschen)
Der Ablauf Schritt 3 → „Veröffentlichen“ bleibt; es muss voraussichtlich kein bestehender Test geändert werden. Zu prüfen (müssen grün bleiben):
- `e2e/f-17-erstellen.spec.ts` und `src/components/create-event/event-draft.test.ts`: `F-17 AK3: Ende vor Beginn …` (Ende wird nach dem Beginn eingegeben, keine Verschiebung).
- `e2e/f-17-erstellen.spec.ts`: `F-17 AK2: ohne Treffpunkt …` (Feld bleibt per `getByLabel('Treffpunkt')` auffindbar, Hinweis zusätzlich verknüpft).
- `e2e/f-53-ueberschneidung.spec.ts`: Hilfsablauf (Beginn vor Ende gefüllt, Ende wird danach überschrieben).
- `e2e/f-50-treffen-mit-halle.spec.ts`, `e2e/f-56-nochmal-organisieren.spec.ts`: übernommene Zeiten 18:00–20:00 (AK5).
- `src/components/create-event/step-fields.test.tsx`: Meldungen unverändert; kein Test prüft den alten Hinweis „So findet man euch …“.
- `src/components/create-event/create-wizard.test.tsx`: F-53 AK4 (Fehler ohne Feld bleibt `role="alert"`).
Nicht betroffen: `e2e/f-33-hallenanfrage.spec.ts` (Hallenanfrage, eigene Zeitfelder).

## Änderungen
- 08.12.2026: verkleinert (Renat Schentler). Überblick (bisher AK6–AK9) → F-59; AKs neu nummeriert: alt AK10 → AK6, AK11 → AK7, AK12 → AK8, AK13 → AK9; Q2 entfällt; Größe M → S.
