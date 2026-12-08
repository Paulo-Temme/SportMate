# F-54: „Meine Treffen“ als Karten mit Kachel „Nächstes Treffen“

Epic: E-5 Teilnahme · Priorität: mittel (Should) · Größe: M
Art: ändern · Issue: #25
Status: freigegeben am 08.12.2026 von Julien (Issue-Text #25 ist die Freigabe; Umsetzung durch Claude im Auftrag von Julien)

## Änderung oder Entfernung
- Anlass: Anforderung von Julien am 08.12.2026, Vorbild Aktivitätskarten bei Playtomic.
- Bisherige AKs → neue AKs: F-24 AK1/AK2 bleiben inhaltlich, das Rollen-Schild heißt jetzt „Ich organisiere“ statt „Organisiert von dir“.
- Wegfallende Tests: keine. Angepasst: `e2e/f-22-teilnahme.spec.ts` Test „F-24 AK1/AK2“ erwartet „Ich organisiere“ (nur der Text).
- Wegfallender Code: `src/components/my-events/my-event-row.tsx` und `my-event-row.module.css` (ersetzt durch die Karte).
- Betroffene Doku: `docs/backlog.md`.

## Story
Als Teilnehmerin möchte ich meine Treffen unter „Meine Treffen“ als übersichtliche Karten sehen, damit ich auf einen Blick
erkenne, wann, wo und mit wie vielen Leuten ich Sport mache, und die Seite nicht mehr leer wirkt.

## Herkunft
Quelle: Annahme des Teams (Julien, 08.12.2026), nicht durch Feedback belegt. Vorbild: Aktivitätskarten bei Playtomic.
Stakeholder: Teilnehmende, Organisierende.
Begründung: Die bisherige Liste nutzt den Platz schlecht und hebt das nächste Treffen nicht hervor.

## Szenario
Lea öffnet „Meine Treffen“. Oben steht die Kachel „Nächstes Treffen“ mit „Strandlauf Solitüde“ und „in 4 Tagen“. Im Reiter
„Ich organisiere“ sieht sie die Karte mit Schild „Ich organisiere“, „Erfahren · 60 min“, zwei belegten Kreisen und „2/12“.
Im leeren Reiter „Ich nehme teil“ schlägt die Seite ihr drei kommende Treffen zum Mitmachen vor.

## Akzeptanzkriterien (funktional)
- AK1 (Unit): `formatCardSchedule('2026-12-10T17:00:00Z')` → „Do, 10.12. | 18:00 Uhr“ (Berliner Zeit, auch Sommerzeit); ungültig → `RangeError`.
- AK2 (Unit): `describeLevelAndDuration` → „Anfänger · 90 min“ (Dauer aus Beginn und Ende); Ende nicht nach Beginn oder ungültig → nur Niveau.
- AK3 (Unit): `buildPlaceDots`: bis 4 Plätze alle als Kreise (2/4 → 2 gefüllt, 2 frei); mehr Plätze → 3 Kreise und „+n“ für den Rest (3/8 → 3 gefüllt, +5; 0/12 → 3 frei, +9); Text „3/8“; ungültige Angaben → `null`.
- AK4 (Unit): `describeCardPrice`: 0 → „Kostenlos“, 500 → „5 €“, 350 → „3,50 €“, ungültig → „Preis offen“.
- AK5 (Unit): `describeMyEventBadges`: „Angemeldet“, „Ich organisiere“ oder „Abgesagt“ (Absage vor Rolle); mit Hallenbuchung zusätzlich „Halle gebucht“.
- AK6 (Unit): `findNextEvent` liefert das früheste nicht abgesagte, noch nicht begonnene Treffen, sonst `null`.
- AK7 (Unit): `describeCountdown`: < 60 Min. → „in 25 Min.“; gleicher Tag (Berlin) → „in 2 Std.“; nächster Tag → „morgen“; danach „in n Tagen“; begonnen → „jetzt“.
- AK8 (Unit): `pickSuggestedEvents` liefert bis zu drei kommende, nicht abgesagte, nicht ausgebuchte, fremde Treffen, früheste zuerst.
- AK9 (Komponente): Die Karte ist ein `article` mit `data-testid="my-event"`; Reihenfolge im DOM Zeit → Titel → Details; zeigt Plätze („3/8“, Kreise mit „+5“), organisierende Person (bei eigenen Treffen entfällt die Angabe, Nachtrag 08.12.2026), Ort und Treffpunkt, Preis; „Zurückziehen“/„Absagen“ rufen den Bestätigungsdialog auf; abgesagte und begonnene Treffen haben keinen Button und `data-muted="true"`.
- AK10 (Komponente): Kachel „Nächstes Treffen“ als Region mit Titel-Link, Zeit, Ort (sonst Treffpunkt) und Countdown.
- AK11 (E2E): Lea sieht im Reiter „Ich organisiere“ die Strandlauf-Karte mit Schild, „Erfahren · 60 min“, „2/12“ und „Absagen“; die Kachel zeigt den Strandlauf mit „in 4 Tagen“; der leere Reiter „Ich nehme teil“ zeigt 1 bis 3 „Mitmachen“-Links.

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Text auf Karten und Kachel mit Kontrast mind. 4,5:1 (Tokens `--ink`, `--ink-2` auf `--surface`/`--surface-muted`, `--on-accent` auf `--ink`); Fokus sichtbar (globaler Fokusring). Prüfung manuell (M1).
- Q2 (Layout): Am Handy eine Karte pro Zeile, ab 720 px Breite zwei nebeneinander. Prüfung manuell (M2).

## Randbedingungen
- Keine Datenbankänderung. Anzeigelogik in `src/lib/events/` (ohne UI), Karte wiederverwendbar (Kartenrahmen in `src/components/card/`, auch für F-55).

## Nicht enthalten
- Karten in „Entdecken“ (später mit Renat abstimmen).
- Vorschläge im leeren Reiter „Ich organisiere“ (dort führt der Knopf zu „Treffen erstellen“).

## Entwurf
- neu `src/lib/events/event-card-details.ts`: `formatCardSchedule`, `describeLevelAndDuration`, `buildPlaceDots`, `describeCardPrice`.
- neu `src/lib/events/my-events-overview.ts`: `describeMyEventBadges`, `findNextEvent`, `describeCountdown`, `pickSuggestedEvents`.
- neu `src/components/card/` (Kartenrahmen, Schilder, Platzkreise), `src/components/my-events/my-event-card.tsx`, `next-event-tile.tsx`, `suggested-events.tsx`.
- `my-events-view.tsx`: lädt die eigenen Treffen einmal, Kachel über den Reitern, Karten im Raster.
Änderungen am Datenmodell: keine.

## Oberfläche
Zustände: lädt (Skelett), Fehler (`role="alert"`), leer (Hinweis + Vorschläge), Erfolg (Karten). Bedienung mit Tastatur: Links und Knöpfe in Lesereihenfolge.

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | Q1 | Demo-Person Lea | Mit Tab durch „Meine Treffen“ | Fokus auf Kachel-Link, Reitern, Karten-Links und Knöpfen sichtbar | offen |
| M2 | Q2 | Demo-Person Lea | Seite bei 390 px und 1280 px Breite | eine bzw. zwei Karten pro Zeile | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1–AK4 | Unit | `F-54 AK1` … `F-54 AK4` | `src/lib/events/event-card-details.test.ts` |
| AK5–AK8 | Unit | `F-54 AK5` … `F-54 AK8` | `src/lib/events/my-events-overview.test.ts` |
| AK9 | Komponente | `F-54 AK9` | `src/components/my-events/my-event-card.test.tsx` |
| AK10 | Komponente | `F-54 AK10` | `src/components/my-events/next-event-tile.test.tsx` |
| AK11 | E2E | `F-54 AK11` | `e2e/f-54-meine-treffen-karten.spec.ts` |

## Änderungen
- 08.12.2026 (Julien, nach Ansicht der Seite): Im Reiter „Ich organisiere“ entfällt „Organisiert von Du“, weil dort nur man selbst stehen kann (AK9).
