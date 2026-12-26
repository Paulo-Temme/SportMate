# F-55: Betreiberbereich mit Übersichtskacheln und Karten

Epic: E-8 Bereich für Hallenbetreiber · Priorität: mittel (Should) · Größe: M
Art: ändern · Issue: #26
Status: freigegeben am 08.12.2026 von Julien (Issue-Text #26 ist die Freigabe; Umsetzung durch Claude im Auftrag von Julien)

## Änderung oder Entfernung
- Anlass: Anforderung von Julien am 08.12.2026, gleiche Kartenoptik wie F-54.
- Bisherige AKs: F-42 und F-35 bleiben unverändert. Der ausführliche Status („Angefragt – noch keine verbindliche Buchung“) bleibt für Screenreader im Schild erhalten, sichtbar steht der kurze Text („Offen“).
- Wegfallende Tests: keine. Angepasste Tests: keine.
- Wegfallender Code: Listenzeilen in `operator-dashboard.tsx` und `operator-requests.tsx` (ersetzt durch Karten).
- Betroffene Doku: `docs/backlog.md`.

## Story
Als Hallenbetreiberin möchte ich im Betreiberbereich sofort sehen, wie viele Anfragen offen sind und was diese Woche gebucht
ist, damit ich nichts übersehe und den Bereich nicht erst durchscrollen muss.

## Herkunft
Quelle: Annahme des Teams (Julien, 08.12.2026), nicht durch Feedback belegt.
Stakeholder: Hallenbetreiber.
Begründung: `/betreiber` wirkt auch mit Halle leer, offene Anfragen fallen nicht auf.

## Szenario
Nora öffnet den Betreiberbereich. Oben stehen „2 Offene Anfragen“ (hervorgehoben), „Buchungen diese Woche“ und „2 Deine
Hallen“. Ein Klick auf „Offene Anfragen“ springt zu den Anfragen. Die Karte von „Halle Demo“ zeigt „2 offene Anfragen“,
die Karte von Toms Anfrage das Schild „Offen“ mit „Bestätigen“ und „Ablehnen“.

## Akzeptanzkriterien (funktional)
- AK1 (Unit, Komponente): `summarizeOperatorOverview(hallenzahl, anfragen, now)` zählt offene Anfragen (`requested`), bestätigte Anfragen mit Beginn in der laufenden Woche Mo 00:00 bis So 23:59 Berliner Zeit und Hallen. Die Kachel „Offene Anfragen“ ist nur bei > 0 hervorgehoben (`data-highlight`).
- AK2 (Komponente): „Offene Anfragen“ und „Buchungen diese Woche“ springen zu `#anfragen`, „Deine Hallen“ zu `#deine-hallen`.
- AK3 (Unit, Komponente): Hallenkarte mit Name (Link zur Hallenseite), Adresse, „44 Personen“, „12 €“ mit „pro Stunde“ (geändert 26.12.2026, Wunsch Renat; bei 0 „Kostenlos“), „2 offene Anfragen“ / „1 offene Anfrage“ / „Keine offenen Anfragen“ (`countOpenRequestsByVenue`), Links „Bearbeiten“ (`/betreiber/halle?id=…`) und „Belegung ansehen“ (`/hallen/<id>#belegung-titel`).
- AK4 (Unit, Komponente): Anfragekarte (`article`, `data-testid="operator-request"`) mit Schild „Offen“, „Bestätigt“, „Abgelehnt“ oder „Storniert“ (ausführlicher Text für Screenreader), Halle, „Do, 10.12. | 18:00 Uhr“, „18:00–20:00 Uhr · 2 Std.“, Sportart (falls angegeben) und Gruppengröße, verantwortliche Person mit Kontakt (nur `OperatorRequestView`, NFR-7), Richtpreis; „Bestätigen“/„Ablehnen“ nur bei offenen Anfragen.
- AK5 (manuell): Leerzustände „Noch keine Halle angelegt“ mit „Halle anlegen“ und „Keine offenen Anfragen“ als ruhiger Hinweis.
- AK6 (E2E): Nora sieht „Offene Anfragen“ mit 2 und „Deine Hallen“ mit 2; Klick springt zu `#anfragen`; „Halle Demo (Testdaten)“ zeigt „2 offene Anfragen“; Toms Anfrage zeigt „Offen“ und „Bestätigen“.
- AK7 (E2E, bestehend): Rollenprüfung F-42 („Kein Zugriff“) und Entscheidungen F-35 laufen unverändert.

## Qualitätsanforderungen
- Q1 (Layout): Am Handy eine Karte pro Zeile, ab 720 px zwei nebeneinander (gleicher Kartenrahmen wie F-54). Prüfung manuell (M1).

## Randbedingungen
- Keine Datenbankänderung; Zahlen aus `listOwnVenues` und `listOperatorRequests`. Kartenrahmen aus `src/components/card/` (F-54).

## Nicht enthalten
- Eigener Menüpunkt für den Betreiberbereich (offen laut Issue).

## Entwurf
- neu `src/lib/venues/operator-overview.ts`: `summarizeOperatorOverview`, `countOpenRequestsByVenue`, `describeRequestBadge`.
- neu `src/components/venues/operator-overview-tiles.tsx`, `operator-venue-card.tsx`, `operator-request-card.tsx`, `operator.module.css`.
- `operator-dashboard.tsx` lädt Rolle, Hallen und Anfragen gemeinsam; `operator-requests.tsx` zeigt die übergebenen Anfragen als Karten; `src/app/betreiber/page.tsx` ohne schmalen Rahmen.
Änderungen am Datenmodell: keine.

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | Q1 | Demo-Person Nora | `/betreiber` bei 390 px und 1280 px | eine bzw. zwei Karten pro Zeile | offen |
| M2 | AK5 | Demo-Person Sam mit Betreiberrolle | `/betreiber` öffnen | „Noch keine Halle angelegt“ mit „Halle anlegen“, „Keine offenen Anfragen“ | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1, AK3, AK4 | Unit | `F-55 AK1`, `F-55 AK3`, `F-55 AK4` | `src/lib/venues/operator-overview.test.ts` |
| AK1–AK4 | Komponente | `F-55 AK1/AK2` … `F-55 AK4` | `src/components/venues/operator-cards.test.tsx` |
| AK6 | E2E | `F-55 AK6` | `e2e/f-55-betreiber-karten.spec.ts` |
| AK7 | E2E | bestehende Tests | `e2e/f-43-halle-pflegen.spec.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts`, `e2e/f-33-hallenanfrage.spec.ts` |

## Änderungen
