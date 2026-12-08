# F-56: Vergangene Treffen nochmal organisieren

Epic: E-5 Teilnahme · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: offen (Entwurf für Julien in Arbeit, die Claude-GitHub-App darf keine Issues anlegen)
Status: freigegeben am 08.12.2026 von Julien im Projekt-Thread („mach das mit Vergangene Treffen mit der Option Nochmal organisieren“); Wortlaut der AKs von Claude im Auftrag

## Story
Als Organisatorin möchte ich ein vergangenes Treffen mit einem Klick nochmal organisieren, damit ich ein regelmäßiges
Treffen nicht jedes Mal neu einstellen muss, sondern nur das Datum wähle.

## Herkunft
Quelle: Annahme des Teams (Julien, 08.12.2026), nicht durch Feedback belegt. Bezug: wiederkehrende Treffen.
Stakeholder: Organisierende.
Begründung: Wer jede Woche dasselbe Treffen anbietet, gibt sonst jedes Mal Titel, Ort, Zeit, Plätze und Details neu ein.

## Szenario
Tom hat letzten Dienstag den „Feierabendkick“ organisiert. Unter „Meine Treffen“ → „Vergangen“ tippt er auf „Nochmal
organisieren“. Das Formular öffnet bei „Wo und wann?“, alles ist ausgefüllt, als Datum ist der nächste Dienstag vorgeschlagen.

## Akzeptanzkriterien (funktional)
- AK1 (Unit): `isPastEvent(event, now)` ist wahr, sobald das Ende erreicht ist (Ende ≤ jetzt); laufende Treffen sind nicht vergangen.
- AK2 (Unit): `selectTabEvents(events, tab, now)`: „Ich nehme teil“ und „Ich organisiere“ enthalten nur nicht vergangene Treffen (wie bisher nach Rolle); „Vergangen“ enthält vergangene Treffen beider Rollen (auch abgesagte), neueste zuerst.
- AK3 (Unit): `createDraftFromEvent(event, now)` übernimmt Titel, Sportart, Ort, Treffpunkt, Koordinaten, Beginn- und Endzeit (Gerätezeit), Plätze, Mindestzahl, Niveau, Altersgruppe, Kosten (350 → „3,50“, 500 → „5“, 0 → leer), Mitbringen und Beschreibung, keine Hallenbuchung; Datum = nächster gleicher Wochentag nach heute; der Entwurf ist ohne Änderung gültig.
- AK4 (Unit): Demodaten: Tom hat ein vergangenes Treffen „Feierabendkick“ vor 7 Tagen (Teilnehmende Tom, Sam), das außer dem Datum gültig ist (`createDemoPastEvents`, zusätzlich zu `createDemoEvents`).
- AK5 (Komponente): Karten vergangener Treffen tragen den Link „Nochmal organisieren“ nach `/erstellen?vorlage=<id>` (für Organisation und Teilnahme); kommende und laufende Treffen nicht.
- AK6 (E2E): Tom: Feierabendkick fehlt unter „Ich organisiere“, steht unter „Vergangen“; „Nochmal organisieren“ öffnet `/erstellen?vorlage=…` bei „Wo und wann?“ mit Hinweis „Vorlage: „Feierabendkick“. Wähle ein neues Datum.“, Beginn 18:00, Ende 20:00; zurück zu Schritt 1 steht der Titel „Feierabendkick“.

## Randbedingungen
- Keine Datenbankänderung; die Vorlage wird mit `getEvent` geladen. Unbekannte oder nicht lesbare Vorlage → leeres Formular wie bisher.
- Das Profil zählt vergangene Treffen weiter mit (unverändert, F-24).

## Nicht enthalten
- Serien oder automatische Wiederholung.
- Hallenbuchung übernehmen (eine Buchung gilt nur für ihren Termin).

## Entwurf
- `src/lib/events/my-events-overview.ts`: `isPastEvent`, `selectTabEvents`, Typ `MyEventsTab`.
- `src/components/create-event/event-draft.ts`: `createDraftFromEvent`.
- `src/lib/events/demo-events.ts`: `createDemoPastEvents`; `local-event-repository.ts` legt sie beim Tagesstart mit an.
- `my-events-view.tsx`: dritter Reiter „Vergangen“; `my-event-card.tsx`: Link „Nochmal organisieren“.
- `create-wizard.tsx`: liest `?vorlage=`, füllt den Entwurf, beginnt bei Schritt 2, zeigt den Hinweis.

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK6 | Demo-Person Tom | Nochmal organisieren, Datum lassen, veröffentlichen | neues Treffen mit allen Angaben am nächsten gleichen Wochentag | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1, AK2 | Unit | `F-56 AK1`, `F-56 AK2` | `src/lib/events/my-events-overview.test.ts` |
| AK3 | Unit | `F-56 AK3` | `src/components/create-event/event-draft.test.ts` |
| AK4 | Unit | `F-56 AK4` | `src/lib/events/demo-events.test.ts` |
| AK5 | Komponente | `F-56 AK5` | `src/components/my-events/my-event-card.test.tsx` |
| AK6 | E2E | `F-56 AK6` | `e2e/f-56-nochmal-organisieren.spec.ts` |

## Änderungen
