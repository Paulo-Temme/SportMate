# F-40: Meine Anfragen mit Status und Stornieren

Epic: E-7 Hallen finden und anfragen, Teilziel 7.3 · Priorität: mittel (Should) · Größe: S
Art: neu · Issue: offen
Status: umgesetzt (AK4 am 26.12.2026 lokal von Hand geprüft, `docs/testing/supabase-pruefung.md`). Story und AKs aus `docs/backlog.md` (Gliederung vom 06.12.2026, Freigabe im Teamcall offen). Diese Spec
ordnet beim ID-Abgleich (07.12.2026, ADR-0013) die gebaute Seite „Meine Anfragen“ und das Stornieren aus dem Hallenpilot
(vorher F-33 und F-35 AK5) den AKs zu. Kein neuer Code.

## Story
Als Gruppenverantwortliche möchte ich meine Hallenanfragen mit Status sehen und eine Anfrage oder bestätigte
Buchung stornieren, damit ich weiß, woran ich bin, und keine Halle blockiere, die wir nicht mehr brauchen.

## Herkunft
Quelle: SM-R19, DR-5.2.1; FB-24, FB-39; Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen.
Stakeholder: Gruppenverantwortliche, Hallenbetreiber.
Begründung: Eine Anfrage ist keine Buchung; der Stand muss sichtbar sein.

## Szenario
Lea öffnet „Meine Anfragen“ und sieht ihre Anfragen mit Status. Eine nicht mehr gebrauchte Anfrage storniert sie; danach ist
die Zeit für andere wieder frei.

## Akzeptanzkriterien (funktional)
Je AK steht, was die Umsetzung erfüllt und mit welchen Werten getestet wird.
- AK1 (Unit + E2E): Gegeben `lea` hat Anfrage A „Angefragt“, B „Bestätigt“ und C „Abgelehnt“. Wenn sie „Meine Anfragen“ öffnet, dann stehen A, B und C mit diesen Status dort. Umsetzung: erfüllt; Status „Angefragt – noch keine verbindliche Buchung“, „Bestätigt“, „Abgelehnt“, „Storniert“ (Tests unter F-33 AK1, F-35 AK1, F-74 AK1 und F-40 AK6). Einen Ablehnungsgrund gibt es nicht (Teamentscheidung vom 26.12.2026 (Renat Schentler)).
- AK2 (Unit + Integration + E2E): Gegeben die offene Anfrage A. Wenn `lea` „Stornieren“ wählt und den Dialog „Anfrage stornieren?“ bestätigt, dann hat A den Status „Storniert“ und ist beim Betreiber nicht mehr offen. Umsetzung: erfüllt; eine überlappende Anfrage lässt sich danach bestätigen. Fehler: Tom storniert Leas Anfrage → „Nur die anfragende Person darf die Anfrage stornieren.“; bereits abgeschlossen → „Diese Anfrage ist bereits abgeschlossen.“; Beginn vorbei → „Der Termin hat bereits begonnen.“
- AK3 (Unit + Integration + E2E): Gegeben die bestätigte Anfrage B, deren Beginn in der Zukunft liegt. Wenn `lea` „Stornieren“ wählt, dann weist der Dialog auf die Stornobedingungen der Halle hin. Bestätigt sie, dann hat B den Status „Storniert“ und die Zeit ist wieder frei. Nach Beginn ist Stornieren nicht mehr möglich. Umsetzung: erfüllt; die Tests tragen den Namen F-40 AK2 und stornieren eine bestätigte Buchung. Eine schon gezahlte Buchung lässt sich ebenso stornieren: Offene Anteile zeigen „Buchung storniert – nichts zu zahlen“, gezahlte bleiben als bezahlt stehen (F-67 AK8). Eine automatische Erstattung gibt es nicht.
- AK4 (manuell, Datenbank): Gegeben `tom` ist angemeldet. Wenn er per Datenbankaufruf die Anfragen von `lea` lesen will, dann lehnt die RLS-Regel ab. Umsetzung: RLS-Policy `booking_requests_select_involved` in Migration `0003`; geprüft als manueller Testfall M1 in einer lokalen Datenbank (26.12.2026, bestanden); kein automatischer Test.
- AK5 (Komponente): Gegeben `lea` hat keine Anfragen. Wenn sie „Meine Anfragen“ öffnet, dann erscheint „Noch keine Anfragen“ mit Link zu „Hallen“. Umsetzung: vorhanden („Noch keine Anfragen.“ mit „Hallen ansehen“), Test seit 26.12.2026.
- AK6 (Komponente, neu 26.12.2026; Quelle: Wunsch Renat Schentler, 26.12.2026): Jede Anfrage ist eine Karte mit Datum und Uhrzeit, Halle, Status als Schild mit Symbol und Text, Sportart, Personen und Preis (Endpreis groß vor Richtpreis). „Kommend“ enthält offene und bestätigte Termine, deren Ende noch bevorsteht (nächster zuerst), „Frühere“ alle anderen (neuester zuerst, ruhiger gestaltet). Leere Gruppen fehlen.

## Qualitätsanforderungen
-

## Randbedingungen
- Stornieren im Supabase-Modus nur per RPC `cancel_booking_request` (Migration `0003`).

## Nicht enthalten
- Hinweis bei Entscheidung des Betreibers (F-41).

## Entwurf
Vorhanden: `src/components/venues/my-requests-view.tsx`, `src/lib/venues/booking-status.ts` (`cancelBooking`), `VenueRepository.listMyRequests()`, `cancelRequest(id)`.

## Oberfläche
`/meine-anfragen`: Liste mit Status; „Stornieren“ mit Bestätigungsdialog; leer: „Noch keine Anfragen.“ mit „Hallen ansehen“.

## Offene Fragen
- Keine. Stornieren bestätigter Buchungen und Wortlaut „Stornieren“ sind entschieden (Teamentscheidung vom 26.12.2026 (Renat Schentler)).

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK4 | Supabase-Modus, Migration 0003, zwei Testkonten, Anfrage von Konto A | mit Token von Konto B `select * from booking_requests` | keine Zeile von Konto A | 26.12.2026, lokale Testdatenbank: bestanden (`docs/testing/supabase-pruefung.md`); Live-Datenbank offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, E2E | siehe `F-33 AK1: …` (Statustext Angefragt) und `F-35 AK1: …` (Bestätigt unter „Meine Anfragen“) | `src/lib/venues/booking-request.test.ts`, `e2e/f-33-hallenanfrage.spec.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK2 | Unit, Integration, E2E | `F-40 AK2: …` (Stornieren, danach bestätigbar, Fehlerfälle, `cancel_booking_request`) | `src/lib/venues/booking-decision.test.ts`, `src/lib/data/local-booking-decisions.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK3 | Unit, Integration, E2E | `F-40 AK3: Lea storniert ihre bestätigte …` | wie AK2 |
| AK4 | manuell | M1 | – |
| AK5 | Komponente | `F-40 AK5: …` | `src/components/venues/my-requests-view.test.tsx` |
| AK6 | Komponente | `F-40 AK6: …` | `src/components/venues/my-requests-view.test.tsx` |

## Änderungen
- 26.12.2026 (Teamentscheidung vom 26.12.2026 (Renat Schentler)): AK1 ohne Ablehnungsgrund, AK2 mit dem Wortlaut der App, AK3 erlaubt das Stornieren bestätigter Buchungen. Kein neuer Code.
- 26.12.2026 (Quelle: Wunsch Renat Schentler, 26.12.2026): Seite optisch aufgewertet (AK6 neu), Test für AK5 ergänzt. Texte und Funktionen unverändert.
- 07.12.2026 (ID-Abgleich, ADR-0013): Spec angelegt; Testnamen F-35 AK5 → F-40 AK2.
