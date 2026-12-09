# F-66: Hallenbetrag auf die Teilnehmenden des Treffens aufteilen

Epic: E-7 Hallen finden und anfragen (Vorschlag: Teilziel 7.5 „Hallenkosten bezahlen – abgetrennte Demo“) · Priorität: niedrig (Could) · Größe: M
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Hängt ab von: F-71, F-64, F-65, F-50 (Treffen an Buchung gekoppelt).

> Widerspruch zur Vision: Das Nicht-Ziel nennt ausdrücklich „Kostenaufteilung in der Gruppe“; FB-08 ist dazu „verworfen“.
> F-50 nennt „Teilen der Hallenkosten unter Teilnehmenden“ unter „Nicht enthalten“. Status „abgetrennte Demo“: siehe F-64.
> **Besondere Vorsicht:** Zahlungen – im Protokoll markieren.

## Story
Als organisierende Person eines Treffens mit bestätigter Hallenbuchung möchte ich den Hallenbetrag auf die Teilnehmenden
aufteilen, gleichmäßig oder mit eigenem Betrag je Person, damit jede Person weiß, was sie zahlt.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Wunsch von Paulo (Team, SH4) am 2026-12-09 für den Demo-Branch `stripe`.
Stakeholder: SH4 Entwicklungsteam (Paulo).
Begründung: Das Team will zeigen, dass die Kosten einer gebuchten Halle in der App auf die Gruppe verteilt werden können.

## Szenario
Lea hat die bestätigte Buchung mit Endpreis 50 € (F-71) und daran das Treffen „Badminton in der Halle (Testdaten)“ gekoppelt; dabei sind
Lea und Tom. Unter „Meine Anfragen“ wählt sie bei der Buchung „Kosten aufteilen“ und „Gleichmäßig“. Die Vorschau zeigt
Lea 25 €, Tom 25 €. Sie speichert; ab jetzt hat jede Person ihren Anteil (Zahlung in F-67).

## Akzeptanzkriterien (funktional)
Begriffe, „jetzt“ und Demo-Buchung wie in F-64; Zielbetrag = Endpreis (F-71).
Reihenfolge der Personen (festgelegt): organisierende Person zuerst, dann die übrigen in der Reihenfolge der Mitgliederliste des
Treffens (Beitrittsreihenfolge, wie `members` im Demo-Speicher).
Gleichmäßig (Entscheidung Paulo 2026-12-09): jeder Anteil = Zielbetrag ganzzahlig geteilt durch Anzahl; der Rest (r Cent, r < Anzahl)
wird als je 1 Cent auf die ersten r Personen dieser Reihenfolge verteilt.
Das Demo-Treffen (AK22) hat nur Lea und Tom; AK, die ausdrücklich die Demo-Buchung oder das Demo-Treffen betreffen (AK15–AK18, AK22),
rechnen deshalb mit zwei Personen (5000 Cent gleichmäßig = `lea 2500, tom 2500`). Die übrigen Unit-AK nutzen eigene Testdaten mit drei Personen.
- AK1 (Unit): Gegeben Zielbetrag 12 000 Cent und die Personen `lea` (organisiert), `tom`, `alex`. Wenn `splitEvenly` aufgerufen wird, dann ist das Ergebnis `lea 4000, tom 4000, alex 4000`.
- AK2 (Unit, Rundung): Gegeben 10 001 Cent und dieselben drei Personen. Dann `lea 3334, tom 3334, alex 3333`. Gegeben 5000 Cent, dann `lea 1667, tom 1667, alex 1666`. Gegeben 10 002 Cent, dann `lea 3334, tom 3334, alex 3334`.
- AK3 (Unit, Randwert): Gegeben 5000 Cent und nur `lea`. Dann `lea 5000`. Gegeben 2 Cent und drei Personen, dann `lea 1, tom 1, alex 0`.
- AK3a (Unit, große Beträge, ganzzahlig): Gegeben 10 000 000 001 Cent und `lea`, `tom`, `alex`. Dann `lea 3 333 333 334, tom 3 333 333 334, alex 3 333 333 333`. Gegeben 9 007 199 254 740 991 Cent (`Number.MAX_SAFE_INTEGER`), dann `lea 3 002 399 751 580 331, tom 3 002 399 751 580 330, alex 3 002 399 751 580 330`; die Summe ist jeweils genau der Zielbetrag. Rechenweg ohne Gleitkomma-Division: `Rest = Ziel % Anzahl`, `Grundanteil = (Ziel − Rest) / Anzahl`.
- AK3b (Unit, Fehlerfall Überlauf): Gegeben eigene Beträge `lea 9 007 199 254 740 991, tom 1` (Summe über `Number.MAX_SAFE_INTEGER`). Dann liefert `findShareError` „Dieser Betrag ist zu groß.“ ohne Ausnahme; die Summe wird nicht als gleich gewertet.
- AK4 (Unit): Gegeben 12 000 Cent und eigene Beträge `lea 6000, tom 3000, alex 3000`. Wenn `findShareError` aufgerufen wird, dann `null`.
- AK5 (Unit, Fehlerfall: Betrag ≠ Summe): Gegeben 12 000 Cent und `lea 5000, tom 4000, alex 2000` (Summe 11 000). Dann „Die Anteile ergeben 110 €, die Buchung kostet 120 €. Es fehlen 10 €.“ Gegeben `lea 7000, tom 4000, alex 2000` (13 000), dann „Die Anteile ergeben 130 €, die Buchung kostet 120 €. Es sind 10 € zu viel.“
- AK6 (Unit, Fehlerfall): Gegeben ein Anteil −100 oder 33.5 (kein ganzer Cent). Dann „Bitte für jede Person einen Betrag von 0 € oder mehr angeben.“ mit Feld der Person.
- AK7 (Unit, Eingabe): Gegeben die Euro-Eingaben `"33,34"`, `"33.34"`, `"33"`, `"0"`. Wenn `parseEuroInput` (aus F-71, wiederverwendet) aufgerufen wird, dann 3334, 3334, 3300, 0. Gegeben `"33,345"`, `"-1"`, `""`, `"abc"`, dann `null`, und der Dialog zeigt am Feld „Bitte einen Betrag in Euro mit höchstens zwei Nachkommastellen angeben.“
- AK8 (Unit, Randwert): Gegeben `alex 0` bei eigenen Beträgen mit korrekter Summe. Dann gültig; `describeShareStatus` liefert für Alex `nothing_due` mit Text „Nichts zu zahlen“.
- AK9 (Unit, Fehlerfall): Gegeben ein Anteil > 0 Cent, dessen App-Betrag nach dem Plan aus F-65 unter 50 Cent liegt (z. B. `alex 200` bei Anzahlung 20 % = 40 Cent). Dann „Der Anteil von Alex liegt unter 0,50 € und lässt sich nicht online bezahlen.“ (technische Grenze von Stripe, F-64; keine eigene Grenze von SportMate).
- AK10 (Unit, Fehlerfall: nicht bestätigt): Gegeben die Buchung hat Status `requested`, `declined` oder `cancelled`. Dann liefert `checkShareChange` „Aufteilen ist erst nach der Bestätigung durch den Betreiber möglich.“
- AK11 (Unit, Fehlerfall): Gegeben Betrachter `tom` (nicht anfragende Person). Dann „Nur die organisierende Person teilt die Kosten auf.“
- AK12 (Unit, Fehlerfall): Gegeben keine Treffen mit `bookingId = demo-anfrage-lea`. Dann „Koppel zuerst ein Treffen an diese Buchung, dann kannst du die Kosten aufteilen.“
- AK13 (Unit, Fehlerfall: schon bezahlt): Gegeben zur Buchung gibt es schon eine Zahlung (z. B. Lea hat über F-64 50 € gezahlt). Dann „Die Aufteilung lässt sich nach der ersten Zahlung nicht mehr ändern.“
- AK14 (Unit, Fehlerfall): Gegeben die Aufteilung nennt `kim`, die nicht am gekoppelten Treffen teilnimmt. Dann „Kim nimmt nicht an diesem Treffen teil.“
- AK15 (Integration): Gegeben `LocalPaymentRepository`. Wenn `saveShares("demo-anfrage-lea", [lea 2500, tom 2500])` gespeichert und die Dienste neu gebaut werden, dann liefert `listShares("demo-anfrage-lea")` dieselben zwei Anteile in derselben Reihenfolge. Eine ungültige Aufteilung (AK5) wirft `PaymentError` mit der Meldung und speichert nichts.
- AK16 (Integration): Gegeben die gespeicherte Aufteilung aus AK15 (`lea 2500, tom 2500`). Dann liefert `checkPaymentAllowed` für `lea` 2500 Cent statt 5000 Cent (F-64 AK5 gilt nur ohne Aufteilung), und für `tom` ist Bezahlen nun erlaubt (F-64 AK8 gilt nur ohne Aufteilung).
- AK17 (Integration, Komponente): Gegeben Lea, gekoppeltes Treffen mit Lea und Tom, Endpreis 5000 Cent, keine Zahlung. Wenn sie „Kosten aufteilen“ öffnet, dann stehen zwei Zeilen mit Namen; bei „Gleichmäßig“ zeigt die Vorschau „Lea 25 € · Tom 25 €“; bei „Eigene Beträge“ steht je Person ein Feld und darunter die laufende Summe „Summe 50 € von 50 €“; bei falscher Summe ist „Speichern“ möglich, zeigt aber die Meldung aus AK5 mit `role="alert"` und speichert nicht.
- AK18 (E2E): Gegeben Demo-Modus, Zahlung eingeschaltet, Lea, das Demo-Treffen an `demo-anfrage-lea` mit Lea und Tom (AK22). Wenn Lea gleichmäßig aufteilt und speichert, dann zeigt „Meine Anfragen“ bei der Buchung „Aufgeteilt auf 2 Personen“ und ihren Knopf „Anteil bezahlen: 25 € (Testmodus)“.
- AK19 (Unit, Fehlerfall): Gegeben zwei Treffen mit `bookingId = demo-anfrage-lea`. Dann liefert `checkShareChange` „An diese Buchung sind mehrere Treffen gekoppelt. Aufteilen geht nur bei genau einem Treffen.“
- AK20 (Unit, Fehlerfall): Gegeben das gekoppelte Treffen ist abgesagt. Dann „Das Treffen ist abgesagt.“ (vorhandener Text) und Aufteilen ist gesperrt.
- AK21 (Unit): Gegeben eine gespeicherte Aufteilung auf Lea, Tom, Alex, danach tritt Kim bei und Alex tritt aus. Dann hat Kim keinen Anteil, Alex behält 1666 Cent, und `describeSplitDrift` liefert für die organisierende Person „Die Teilnehmerliste hat sich seit der Aufteilung geändert.“; ohne Änderung `null`.
- AK22 (Unit): Gegeben die Demo-Daten. Dann gibt es das Treffen „Badminton in der Halle (Testdaten)“ mit `bookingId: demo-anfrage-lea`, Zeit 2026-12-11 18:00–20:00 (relativ: morgen, wie die Buchung), organisiert von `lea`, Mitglieder in dieser Reihenfolge `lea`, `tom` (genau zwei). Keine der beiden Personen ist morgen 18:00–20:00 in einem anderen Demo-Treffen (F-53).

## Qualitätsanforderungen
- Q1 (Bedienbarkeit): Jedes Betragsfeld hat ein sichtbares Label mit dem Namen der Person und ist per Tastatur erreichbar; Meldungen sind über `aria-describedby` verbunden (SM-R25). Ab 360 px kein horizontales Scrollen (NFR-3).

## Randbedingungen
- Die Aufteilung friert die Teilnehmendenliste zum Zeitpunkt des Speicherns ein (AK21).
- Namen der Teilnehmenden sieht nur, wer Mitglied des Treffens ist (bestehende Regel `listParticipants`, F-20).
- Nur Demo-Modus; Anteile liegen im dauerhaften Speicher (localStorage). Im Supabase-Modus wird Bezahlen und Aufteilen nicht angeboten (Entscheidung 2026-12-09).

## Nicht enthalten
- Zahlung der Anteile und „x von y bezahlt“ (F-67).
- Aufteilung ohne gekoppeltes Treffen oder auf Personen außerhalb der App.
- Ändern der Aufteilung nach der ersten Zahlung, Nachforderungen, Erstattungen.

## Entwurf
Betroffene Bausteine: Kernlogik `src/lib/payments`; `PaymentRepository`; `EventRepository.listParticipants` (Schnittstelle aus
`docs/architecture.md`); „Meine Anfragen“.
- **Schnittstellenänderung `EventRepository`:** `ParticipantEntry` hat heute nur `displayName` und `isOrganizer`. Für Anteile wird
  eine Kennung je Person gebraucht. `ParticipantEntry` bekommt `userId: string`; die Liste kommt in Beitrittsreihenfolge
  (Demo: Reihenfolge von `members`). `SupabaseEventRepository` füllt `userId` aus `user_id` der vorhandenen RPC; keine Migration.
  Architektur (Schnittstelle EventRepository) muss nachgezogen werden.
- Gekoppeltes Treffen finden: `EventRepository.listEvents({ mine: true })` liefert eigene Treffen; Auswahl über `bookingId` in der Kernlogik.

Neue oder geänderte Dateien (Vorschlag):
- neu `src/lib/payments/cost-split.ts` (gleichmäßig, Prüfung, Abweichung der Teilnehmerliste), `src/lib/payments/share-change.ts`; `euro-input.ts` aus F-71 wird wiederverwendet
- geändert `payment-model.ts`, `payment-messages.ts`, `payment-rules.ts`, `share-status.ts`
- geändert `src/lib/events/event-model.ts` (`ParticipantEntry`), `local-event-repository.ts`, `supabase-event-repository.ts`
- geändert `src/lib/data/payment-repository.ts`, `local-payment-repository.ts`
- neu `src/components/payments/cost-split-dialog.tsx`; geändert `my-requests-view.tsx`
- geändert `src/lib/events/demo-events.ts` (Demo-Treffen an `demo-anfrage-lea`, AK22; erlaubt laut Entscheidung 2026-12-09)

Öffentliche Funktionen:
- `type PaymentShare = { userId: string; displayName: string; amountCents: number }`
- `splitEvenly(targetCents: number, people: readonly { userId: string; displayName: string }[]): PaymentShare[]` – Reihenfolge wie Eingabe; wirft `RangeError` bei leerer Liste oder `targetCents` keine ganze Zahl ≥ 0.
- `findShareError(targetCents: number, shares: readonly PaymentShare[], participantIds: readonly string[], plan: PaymentPlan): { message: string; userId?: string } | null` (AK4–AK6, AK9, AK14).
- `parseEuroInput(text: string): number | null` (aus F-71; AK7).
- `checkShareChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string; linkedEvents: readonly SportEvent[] }): string | null` (AK10–AK13, AK19, AK20).
- `describeSplitDrift(shares: readonly PaymentShare[], participantIds: readonly string[]): string | null` (AK21).
- `PaymentRepository` ergänzt um `listShares(bookingId: string): Promise<PaymentShare[]>` (leer = keine Aufteilung) und `saveShares(bookingId: string, shares: PaymentShare[]): Promise<PaymentShare[]>` (Fehler: `PaymentError`).

Änderungen am Datenmodell: keine Datenbank. Demo-Modus: Anteile im dauerhaften Speicher (Entscheidung 2026-12-09).

## Oberfläche
- Einstieg: Knopf „Kosten aufteilen“ an der bestätigten Buchung unter „Meine Anfragen“ (nur organisierende Person, nur ohne Zahlung).
- leer: kein gekoppeltes Treffen → Hinweis aus AK12 mit Link „Treffen erstellen“ (`/erstellen`).
- lädt: Teilnehmende werden geladen → Platzhalter mit `aria-busy`.
- Fehler: Laden schlägt fehl → „Die Teilnehmenden konnten nicht geladen werden. Bitte versuche es erneut.“; Prüffehler wie AK5–AK14.
- Erfolg: Dialog schließt, Toast „Kosten aufgeteilt“, Zeile zeigt „Aufgeteilt auf 2 Personen“ (Demo-Treffen).
- Dialog mit Fokusfalle wie die vorhandenen Bestätigungsdialoge; Escape schließt ohne Speichern.

## Offene Fragen
Keine offenen Blocker. Entschieden am 2026-12-09 (Paulo): Rundungsrest je 1 Cent auf die ersten Personen (3334, 3334, 3333),
festes Demo-Treffen erlaubt (AK22). Als Standard angenommen: Teilnehmerliste eingefroren (AK21), genau ein gekoppeltes Treffen (AK19),
abgesagtes Treffen sperrt (AK20). Beitrittsreihenfolge im Supabase-Modus entfällt (dort kein Aufteilen).

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK17 | Demo-Modus, Lea, Demo-Treffen mit Lea und Tom | „Kosten aufteilen“, „Eigene Beträge“ Lea 30 €, Tom 15 € | Meldung „… ergeben 45 €, die Buchung kostet 50 €. Es fehlen 5 €.“, nichts gespeichert | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1–AK9 (mit AK3a, AK3b), AK14, AK21 | Unit | `F-66 AKn: …` | `src/lib/payments/cost-split.test.ts`; AK8 (Text „Nichts zu zahlen“) in `src/lib/payments/share-status.test.ts` |
| AK10–AK13, AK19, AK20 | Unit | `F-66 AKn: …` | `src/lib/payments/share-change.test.ts` |
| AK22 | Unit | `F-66 AK22: …` | `src/lib/events/demo-events.test.ts` |
| AK15, AK16 (zusätzlich AK11, AK13, AK14 am Repository; `ParticipantEntry.userId` in `local-event-repository.test.ts`, `supabase-gateways.test.ts`) | Integration | `F-66 AKn: …` | `src/lib/data/local-payment-repository.test.ts` |
| AK17 (zusätzlich AK12, AK13, AK18, AK21 in der Zeile) | Integration | `F-66 AKn: …` | `src/components/payments/cost-split-dialog.test.tsx` (über `MyRequestsView`) |
| AK18 | E2E | `F-66 AK18: …` | `e2e/f-66-kosten-aufteilen.spec.ts` |

## Änderungen
- 2026-12-09: Nach Entscheidungen von Paulo: Rundungsregel festgelegt, Zielbetrag = Endpreis (F-71), nur Demo-Modus, Demo-Treffen (AK22), Standards als AK19–AK21, `parseEuroInput` aus F-71, Bezug auf F-68 entfernt.
- 2026-12-09: AK3a/AK3b (große Beträge ganzzahlig, Überlauf) neu, AK9 als Stripe-Grenze formuliert; freigegeben von Paulo.
- 2026-12-09 (nach Freigabe, Auftrag Orchestrator): AK-Reihenfolge geordnet (AK17, AK18 vor AK19–AK22); Nummern und Inhalte unverändert.
- 09.12.2026: Demo-Treffen nur Lea und Tom wegen Überschneidung mit F-53 AK5, Alex/Kim/Sam/Nora/Emi sind morgen 17–19 im Fußball.
  Geändert (alt → neu): Szenario (Lea, Tom, Alex; 16,67/16,67/16,66 € → Lea, Tom; 25/25 €); AK15 (`[lea 1667, tom 1667, alex 1666]`, „drei“ →
  `[lea 2500, tom 2500]`, „zwei“); AK16 (`lea` 1667 → 2500 Cent); AK17 (drei Zeilen, „Lea 16,67 € · Tom 16,67 € · Alex 16,66 €“ → zwei Zeilen,
  „Lea 25 € · Tom 25 €“); AK18 („Aufgeteilt auf 3 Personen“, „Anteil bezahlen: 16,67 €“ → „2 Personen“, „25 €“); AK22 (Mitglieder `lea, tom, alex`
  → `lea, tom`); Oberfläche „Erfolg“; M1 (30/10/5 € → Lea 30 €, Tom 15 €; Meldung „45 € … fehlen 5 €“ unverändert). Unit-AK mit eigenen
  Testdaten zu drei Personen (AK1–AK9, AK14, AK21) bleiben unverändert. Die Tests der geänderten AK werden angepasst, nicht gelöscht.
