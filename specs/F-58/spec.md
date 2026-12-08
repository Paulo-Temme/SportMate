# F-58: Altersangabe als Empfehlung

Epic: E-2 Treffen entdecken · Priorität: mittel (Should) · Größe: S
Art: ändern (ändert die Altersanzeige aus F-07 und F-12) · Issue: #33
Status: freigegeben am 08.12.2026 von Renat Schentler im Chat (Inhalte); Wortlaut der AKs von Claude im Auftrag

## Änderung oder Entfernung
- Anlass: FB-63 (Nutzertest NT1); Entscheidung des Teams am 08.12.2026 (Option A, keine Datenbankänderung).
- Bisherige AKs → neue AKs:
  - F-12 AK2 alt: „Alter: 20–25 Jahre (Wunsch des Organisators)“ (die App zeigt „Alter: 20–25 Jahre“, Hinweis vom 23.11.2026). → neu: „Empfohlen: 20–25 Jahre“ in Detailansicht und Liste. Der offene Hinweis zu F-12 AK2 ist damit entschieden.
  - F-12 AK3: unverändert („Alter: offen für alle“).
  - F-07 AK1–AK3 (Filter): unverändert, auch die Beschriftung „Altersgruppe“ und die Option „Beliebig“.
  - F-17 (Erstellen, Schritt 3): Auswahl „Alter“ → „Altersgruppe (Empfehlung)“ mit Hinweis (AK4).
- Wegfallende Tests: keine. Die Tests der alten Texte werden angepasst (Liste unten).
- Geänderter Code: `describeAgeGroup` in `src/lib/events/event-presentation.ts`; `src/components/create-event/step-details.tsx`, `choice-chips.tsx` (optionaler Hinweis).
- Betroffene Doku: `docs/backlog.md` (F-12 AK2 und Hinweis, F-58 neu).

## Story
Als Sportinteressierte möchte ich erkennen, dass die Altersangabe eine Empfehlung ist, damit ich auch außerhalb der Altersgruppe teilnehme, ohne mich ausgeschlossen zu fühlen.

## Herkunft
Quelle: FB-63 (Nutzertest NT1, `docs/testing/nutzertests/2026-12-08-runde-1/`).
Stakeholder: Sportinteressierte, Organisatorinnen und Organisatoren.
Begründung: Das Team hat nach NT1 entschieden, die Altersgruppe als Empfehlung zu kennzeichnen; die Teilnahme ist schon heute nicht nach Alter beschränkt.

## Szenario
Max ist 28 und sieht in der Liste „Volleyball am Abend“ mit „Empfohlen: 20–25“. Er öffnet die Details, liest dort „Empfohlen: 20–25 Jahre“ und tritt bei. Lea wählt beim Erstellen unter „Altersgruppe (Empfehlung)“ die Gruppe „20–25“ und liest darunter, dass alle teilnehmen können.

## Akzeptanzkriterien (funktional)
- AK1 (Unit): Gegeben Altersgruppe „20–25“, „unter 20“ oder „über 40“. Wenn `describeAgeGroup` ohne zweiten Wert oder mit `'long'` aufgerufen wird (Detailansicht), dann ergibt sie „Empfohlen: 20–25 Jahre“, „Empfohlen: unter 20 Jahre“, „Empfohlen: über 40 Jahre“. Wenn sie mit `'short'` aufgerufen wird (Liste), dann ergibt sie „Empfohlen: 20–25“, „Empfohlen: unter 20“, „Empfohlen: über 40“ (ohne „Jahre“). Geändert am 08.12.2026, siehe „Änderungen“.
- AK2 (Unit, Randwerte): Gegeben leere Altersgruppe. Dann bleibt „Alter: offen für alle“. Gegeben `undefined`, `null`, „unbekannt“ oder 22. Dann bleibt „Alter: nicht angegeben“. Beide Texte gelten für Kurz- und Langform gleich.
- AK3 (Integration + E2E): Gegeben das Demo-Treffen mit Altersgruppe „20–25“. Wenn die Liste in Entdecken angezeigt wird, dann steht auf der Karte „Empfohlen: 20–25“ (Kurzform, ohne „Jahre“) und weder „Empfohlen: 20–25 Jahre“ noch „Alter: 20–25 Jahre“. Wenn die Detailansicht angezeigt wird, dann steht dort „Empfohlen: 20–25 Jahre“ (Langform) und nirgends „Alter: 20–25 Jahre“. Auf Mobilgeräten stehen Niveau, Altersangabe und Kosten der Karte weiter in einer Zeile (F-05 AK2). Geändert am 08.12.2026, siehe „Änderungen“.
- AK4 (Integration): Gegeben Schritt 3 des Erstellen-Assistenten. Dann heißt die Auswahl „Altersgruppe (Empfehlung)“ (Legende der Radiogruppe), die Optionen bleiben „Offen für alle“, „unter 20“, „20–25“, „26–30“, „31–40“, „über 40“, und der Hinweis „Nur eine Empfehlung – teilnehmen können alle.“ ist über `aria-describedby` mit der Gruppe verknüpft.
- AK5 (Integration): Gegeben der Filter in Entdecken. Dann heißen Gruppe und Optionen weiter „Altersgruppe“ und „Beliebig“, „unter 20“ … „über 40“; das Filterergebnis bleibt wie F-07 AK2.

## Qualitätsanforderungen
- Q1 Barrierefreiheit: Der Hinweis in AK4 ist der Radiogruppe per `aria-describedby` zugeordnet; Kontrast des Hinweistexts mindestens 4,5:1 (gleiche Klasse wie die anderen Hinweise).

## Randbedingungen
- Keine Änderung an Datenmodell, Datenbank, Prüfung (`Bitte eine gültige Altersgruppe wählen.`) und Filterlogik.
- Die Altersangabe erscheint nur über `describeAgeGroup` in `event-card.tsx` (Liste, auch Karte in Entdecken) und `event-detail.tsx`. „Meine Treffen“ zeigt keine Altersangabe (geprüft), dort keine Änderung.
- Mit F-57 zeigt der Überblick im Assistenten denselben Text, weil er `describeAgeGroup` nutzt.

## Nicht enthalten
- Teilnahme nach Alter beschränken, Alter im Profil, Umbenennung des Filters, Beschriftung „Alter“ am Symbol der Detailansicht.

## Entwurf
Betroffene Bausteine: Kernlogik „Treffen“ (Anzeigetexte), Oberfläche „Erstellen-Assistent“.
Geänderte Dateien: `src/lib/events/event-presentation.ts`, `src/components/create-event/step-details.tsx`, `src/components/create-event/choice-chips.tsx`.
Öffentliche Funktionen: `describeAgeGroup(ageGroup: unknown, form: 'short' | 'long' = 'long'): string` – Text neu (AK1, AK2), seit dem Nachtrag vom 08.12.2026 mit optionalem zweitem Wert für die Kurzform; `ChoiceChips` bekommt optional `hint?: string`.
Änderungen am Datenmodell: keine.

## Oberfläche
Nur Texte ändern sich. Zustände der Seiten bleiben wie bisher.

## Offene Fragen
- keine

## Manuelle Testfälle
Keine; alle Kriterien automatisiert.

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1, AK2 | Unit | `F-58 AK1/AK2: …` (seit 08.12.2026 auch Kurz- und Langform) | `src/lib/events/event-presentation.test.ts` |
| AK3 | Integration, E2E | `F-58 AK3: …` | `src/components/event/event-card.test.tsx`, `e2e/f-12-details.spec.ts`, `e2e/f-05-liste.spec.ts` |
| AK4 | Integration | `F-58 AK4: …` | `src/components/create-event/step-fields.test.tsx` |
| AK5 | Integration | `F-58 AK5: …` | `src/components/discover/filter-controls.test.tsx` |

## Betroffene bestehende Tests (anpassen, nicht löschen)
- `src/lib/events/event-presentation.test.ts`: `F-00 AK4: unterscheidet Altersgruppe, offene Gruppe und fehlende Daten` (Zeilen mit „Alter: 20–25 Jahre“, „Alter: unter 20 Jahre“, „Alter: über 40 Jahre“).
- `src/components/event/event-card.test.tsx`: `F-12 AK2: beschriftet die Altersangabe eindeutig mit Jahren`.
- `e2e/f-12-details.spec.ts`: F-12 AK2 mit „Alter: 20–25 Jahre“ (Zeile 21).
- `e2e/f-05-liste.spec.ts`: `F-05 AK2: Niveau, Alter und Kosten passen auf Mobilgeräten in eine Zeile` (Text „Alter: 20–25 Jahre“; Ein-Zeilen-Prüfung bleibt).
Unverändert gültig: Tests mit „Alter: offen für alle“ und „Alter: nicht angegeben“, `e2e/f-06-filter.spec.ts` (F-07), `filter-controls.test.tsx`.

## Änderungen
- 08.12.2026 · Nachtrag Kurzform in der Liste (Entscheidung des Orchestrators im Rahmen der Freigabe vom 08.12.2026). Anlass: Der E2E-Test `e2e/f-05-liste.spec.ts` („F-05 AK2 / F-58 AK3 … in eine Zeile“) schlägt auf Mobile Chrome fehl; „Fortgeschritten · Empfohlen: 20–25 Jahre · Kostenlos“ bricht in der Treffen-Karte in zwei Zeilen um.
  - AK1 alt: `describeAgeGroup` ergibt „Empfohlen: 20–25 Jahre“ (eine Form für alle Stellen). → neu: Langform „Empfohlen: 20–25 Jahre“ (Standard, Detailansicht) und Kurzform „Empfohlen: 20–25“ (mit `'short'`, Liste).
  - AK3 alt: Liste und Detailansicht zeigen „Empfohlen: 20–25 Jahre“. → neu: Liste (Treffen-Karte) „Empfohlen: 20–25“, Detailansicht „Empfohlen: 20–25 Jahre“; die Ein-Zeilen-Prüfung (F-05 AK2) bleibt.
  - AK2 unverändert: „Alter: offen für alle“ und „Alter: nicht angegeben“ gelten in Kurz- und Langform gleich.
  - Code geprüft (nur lesend): Liste (`src/components/event/event-card.tsx`, Zeile 102) und Detailansicht (`src/components/event/event-detail.tsx`, Zeile 143) rufen dieselbe Funktion `describeAgeGroup(event.ageGroup)` auf.
  - Festgelegte Lösung: keine zweite Funktion, sondern ein optionaler zweiter Parameter `form: 'short' | 'long' = 'long'` an `describeAgeGroup`. `'long'` liefert wie bisher „Empfohlen: <Gruppe> Jahre“, `'short'` liefert „Empfohlen: <Gruppe>“. Die Texte für leer und unbekannt hängen nicht von `form` ab. `event-card.tsx` ruft `describeAgeGroup(event.ageGroup, 'short')` auf; `event-detail.tsx` und alle übrigen Aufrufer bleiben unverändert (Standard `'long'`). Begründung: eine Stelle für die Prüfung der Altersgruppe, nichts doppelt, keine Änderung an anderen Aufrufern.
  - Geänderter Code (für den coder): `src/lib/events/event-presentation.ts`, `src/components/event/event-card.tsx`. Kein Datenmodell, keine Datenbank, kein Filter.
  - Angepasste Tests: `src/lib/events/event-presentation.test.ts` (F-58 AK1 Kurzform), `src/components/event/event-card.test.tsx` (F-12 AK2, F-58 AK3), `e2e/f-05-liste.spec.ts` (F-05 AK2 / F-58 AK3), `e2e/f-12-details.spec.ts` (F-12 AK2 / F-58 AK3, Langform).
