# F-64: Bestätigte Hallenbuchung per Stripe bezahlen (Testmodus, Demo-Modus, ein Zahler)

Epic: E-7 Hallen finden und anfragen (Vorschlag: neues Teilziel 7.5 „Hallenkosten bezahlen – abgetrennte Demo“) · Priorität: niedrig (Could) · Größe: M
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Hängt ab von: F-71 (Endpreis).

> **Widerspruch zur Vision (ausdrücklich):** `docs/vision.md`, Nicht-Ziele: „Bezahlung, Kostenaufteilung in der Gruppe und
> direkte Hallenbuchung“. FB-08 (Umfrage) ist im Register als „verworfen: Bezahlung/Kostenaufteilung in der App, weil bestehende
> Lösung genügt und kein Bedarf genannt wurde“ geführt. Die Vision wird **nicht** geändert. F-64 bis F-67, F-70 und F-71 gelten als
> abgetrennte Demo auf dem Branch `stripe`, bis das Team entscheidet. Bis dahin zählen sie nicht zum Produktumfang.

> **Besondere Vorsicht:** Zahlungen (CLAUDE.md). Geheimer Stripe-Schlüssel nur serverseitig. Im Protokoll markieren, damit
> der Mensch Server-Routen und Schlüsselbehandlung selbst liest.

## Story
Als Gruppenverantwortliche mit einer bestätigten Hallenbuchung möchte ich den Endpreis in der App per Stripe (Testmodus)
bezahlen, damit die Kosten der Buchung geklärt sind, ohne dass jemand Geld per Hand weiterleitet.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Wunsch von Paulo (Team, SH4) am 2026-12-09 für den Demo-Branch `stripe`.
Kein Feedback stützt die Story; FB-08 spricht dagegen (siehe Kasten oben). Kein Ziel der Vision deckt sie (Z4 endet bei
„Anfrage statt Direktbuchung“).
Stakeholder: SH4 Entwicklungsteam (Paulo).
Begründung: Das Team will zeigen, dass eine bestätigte Hallenbuchung bis zur Bezahlung durchläuft; ohne echtes Geld.

## Gemeinsame Begriffe (gelten für F-64 bis F-67, F-70, F-71)
- **Bezahlen angeboten:** Demo-Modus **und** Server-Umgebungsvariable `STRIPE_SECRET_KEY` gesetzt und beginnt mit `sk_test_`.
  Im Supabase-Modus wird Bezahlen nicht angeboten (Entscheidung 2026-12-09; F-68/F-69 zurückgestellt). Sonst ist alles zum Bezahlen
  unsichtbar und die App verhält sich wie bisher.
- **Zielbetrag:** `finalPriceCents` der bestätigten Buchung, festgelegt von der Betreiberin (F-71). Nicht der Richtpreis. Cent, ganze Zahl, EUR.
- **Anteil:** Betrag, den eine Person von der Buchung trägt. Ohne Aufteilung (F-66) trägt die anfragende Person den ganzen Zielbetrag.
- **App-Betrag:** Teil des Anteils, der in der App gezahlt wird. Bei „voll“ = Anteil, bei „Anzahlung n %“ siehe F-65.
- **Rest vor Ort:** Anteil − App-Betrag; wird nicht in der App gezahlt.
- **Grenzen:** SportMate hat **keinen eigenen Mindestbetrag und keine eigene Obergrenze** (Entscheidung Paulo 2026-12-09). Zahlbar ist
  ein App-Betrag > 0. Es gelten nur die technischen Grenzen von Stripe je Zahlung: mindestens `paymentLimits.minPayableCents` = 50 Cent
  und höchstens `paymentLimits.maxPayableCents` = 99 999 999 Cent (beide Werte **prüfen** gegen die Stripe-Dokumentation vor dem Bauen).
  Außerhalb dieser Spanne erscheint eine deutsche Meldung, Stripe wird nicht aufgerufen. Zusätzlich gilt die Sicherheitsgrenze
  `Number.MAX_SAFE_INTEGER` gegen Überlauf; alle Beträge sind ganze Cent, gerechnet wird ohne Gleitkomma-Brüche.
- **Speicher im Demo-Modus:** Zahlungen, Zahlungsart und Anteile liegen im dauerhaften Speicher (localStorage), weil der Weg zu
  Stripe die Seite neu lädt (Entscheidung 2026-12-09; Abweichung von ADR-0010, Begründung in ADR-0015). Stripe öffnet im selben Tab.
- „Jetzt“ in allen Unit- und Integrationstests: 2026-12-10 12:00 (Berlin). Demo-Buchung `demo-anfrage-lea`: „Halle Demo (Testdaten)“,
  2026-12-11 18:00–20:00, bestätigt, anfragende Person `lea`, Richtpreis 5000 Cent, Endpreis 5000 Cent (F-71 AK10).

## Szenario
Lea hat für morgen 18:00–20:00 die bestätigte Buchung „Halle Demo (Testdaten)“; die Betreiberin hat den Endpreis 50 € festgelegt.
Unter „Meine Anfragen“ steht bei der Buchung „Halle bezahlen: 50 € (Testmodus)“. Sie zahlt auf der Stripe-Seite mit der Testkarte
4242 4242 4242 4242 und landet wieder in SportMate. Die Seite prüft die Zahlung bei Stripe und zeigt „Bezahlt: 50 €“; der Knopf
ist danach verschwunden, auch nach Neuladen.

## Akzeptanzkriterien (funktional)
Einschalten und Schlüssel
- AK1 (Unit): Gegeben `STRIPE_SECRET_KEY` ist nicht gesetzt, `""`, `"sk_live_abc"` oder `"rk_test_abc"`. Wenn `readStripeSettings` aufgerufen wird, dann ist `enabled` jeweils `false`. Gegeben `"sk_test_abc"`, dann ist `enabled` `true`.
- AK2 (Integration, Route): Gegeben Zahlung ausgeschaltet. Wenn `GET /api/stripe/status` aufgerufen wird, dann antwortet die Route `200` mit `{ "enabled": false }` und ohne Schlüssel im Text; bei `sk_test_abc` mit `{ "enabled": true }` und ebenfalls ohne Schlüssel.
- AK3 (Integration, Komponente): Gegeben Zahlung ausgeschaltet und Lea mit der bestätigten Buchung `demo-anfrage-lea`. Wenn „Meine Anfragen“ angezeigt wird, dann enthält die Seite weder „bezahlen“ noch „Testmodus“ noch „Bezahlt“; die Zeile sieht aus wie vor F-64.
- AK4 (Integration, Komponente): Gegeben Supabase-Modus und `enabled: true`. Dann zeigt „Meine Anfragen“ keinen Zahlbereich (Bezahlen nicht angeboten).

Wer zahlen darf und wie viel (Kernlogik `checkPaymentAllowed`)
- AK5 (Unit): Gegeben `demo-anfrage-lea` (bestätigt, Beginn 2026-12-11 18:00, Endpreis 5000), Betrachterin `lea`, keine Zahlung. Wenn geprüft wird, dann `{ allowed: true, amountCents: 5000 }`. Gegeben Endpreis 4500 bei Richtpreis 5000, dann `amountCents: 4500`.
- AK6 (Unit, Fehlerfall: kein Endpreis): Gegeben dieselbe Buchung mit `finalPriceCents: null`. Dann `allowed: false` mit „Der Betreiber hat noch keinen Endpreis festgelegt.“
- AK7 (Unit, Fehlerfall: nicht bestätigt): Gegeben Status `requested`. Dann `allowed: false` mit „Bezahlen ist erst nach der Bestätigung durch den Betreiber möglich.“; bei `declined` und `cancelled` „Diese Anfrage ist bereits abgeschlossen.“ (vorhandener Text `bookingMessages.closed`).
- AK8 (Unit, Fehlerfall): Gegeben Betrachter `tom` (nicht anfragende Person) und keine Aufteilung. Dann `allowed: false` mit „Nur die anfragende Person kann diese Buchung bezahlen.“
- AK9 (Unit, Fehlerfall: schon bezahlt): Gegeben eine gespeicherte Zahlung über 5000 Cent zu `demo-anfrage-lea`. Dann `allowed: false` mit „Diese Buchung ist bereits bezahlt.“
- AK10 (Unit, Fehlerfall): Gegeben jetzt = 2026-12-11 18:00 (Beginn erreicht). Dann `allowed: false` mit „Der Termin hat bereits begonnen.“ (vorhandener Text `bookingMessages.started`).
- AK11 (Unit, Randwerte): Gegeben Endpreis 0. Dann `allowed: false` mit „Kostenlos – nichts zu bezahlen.“; 49 → `allowed: false` mit „Beträge unter 0,50 € lassen sich nicht online bezahlen.“ (Stripe-Grenze); 50 → `allowed: true`; 99 999 999 → `allowed: true`; 100 000 000 → `allowed: false` mit „Beträge über 999.999,99 € lassen sich nicht online bezahlen.“ (Stripe-Grenze).
- AK11a (Unit, Überlauf): Gegeben Endpreis 9 007 199 254 740 991 (`Number.MAX_SAFE_INTEGER`). Dann `allowed: false` mit der Meldung „Beträge über 999.999,99 € …“ aus AK11, ohne Ausnahme. Gegeben 9 007 199 254 740 992 oder `Infinity` (z. B. aus beschädigtem Speicher), dann `allowed: false` mit „Dieser Betrag ist ungültig.“, ohne Ausnahme.

Server-Route Checkout erstellen (`POST /api/stripe/checkout`, Stripe hinter `CheckoutGateway`, in Tests ein Fake)
- AK12 (Integration, Route): Gegeben Zahlung eingeschaltet und der Body `{ "bookingId": "demo-anfrage-lea", "payerId": "lea", "amountCents": 5000, "description": "Halle Demo (Testdaten), Fr 11.12., 18:00–20:00" }`. Wenn die Route aufgerufen wird, dann ruft sie den Gateway genau einmal mit Währung `eur`, Betrag 5000, Menge 1, Zahlart `card`, Metadaten `{ bookingId: "demo-anfrage-lea", payerId: "lea" }`, Erfolgsadresse `<origin>/zahlung/rueckkehr?session_id={CHECKOUT_SESSION_ID}` und Abbruchadresse `<origin>/meine-anfragen?zahlung=abgebrochen` auf und antwortet `200` mit `{ "url": "<Adresse vom Gateway>" }`.
- AK13 (Integration, Route, Fehlerfall): Gegeben der Body ohne `bookingId`, mit `amountCents` `"5000"` (Text), `-1`, `0`, `49`, `100000000`, `9007199254740992`, `5000.5` oder kein JSON. Dann antwortet die Route `400` mit `{ "message": "Die Zahlungsangaben sind ungültig." }` und ruft den Gateway nicht auf.
- AK14 (Integration, Route, Fehlerfall): Gegeben Zahlung ausgeschaltet. Dann `503` mit `{ "message": "Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen." }`. Gegeben der Gateway wirft einen Fehler mit dem Text `"sk_test_geheim invalid"`, dann `502` mit derselben Meldung; der Antworttext enthält `sk_test` nicht.

Server-Route Checkout prüfen (`GET /api/stripe/session?session_id=…`)
- AK15 (Integration, Route): Gegeben der Fake kennt `cs_test_a1` als bezahlt über 5000 Cent mit Metadaten `bookingId: demo-anfrage-lea`, `payerId: lea`. Wenn `GET /api/stripe/session?session_id=cs_test_a1` aufgerufen wird, dann `200` mit `{ "sessionId": "cs_test_a1", "paid": true, "amountCents": 5000, "bookingId": "demo-anfrage-lea", "payerId": "lea" }`.
- AK16 (Integration, Route, Fehlerfall: Session ungültig): Gegeben `session_id` fehlt, ist `abc`, `cs_live_a1` oder länger als 255 Zeichen. Dann `400` mit `{ "message": "Zahlung nicht gefunden." }`, Gateway nicht aufgerufen. Gegeben `cs_test_unbekannt` (Gateway liefert `null`), dann `404` mit derselben Meldung.

Rückkehr auswerten und lokal verbuchen
- AK17 (Unit): Gegeben das Prüfergebnis aus AK15, Betrachterin `lea`, erwarteter Betrag 5000. Wenn `evaluateCheckoutReturn` aufgerufen wird, dann „verbuchen“ mit `{ checkoutSessionId: "cs_test_a1", bookingId: "demo-anfrage-lea", payerId: "lea", amountCents: 5000 }`.
- AK18 (Unit, Fehlerfall: Session fremd): Gegeben dasselbe Ergebnis und Betrachter `tom`. Dann „ablehnen“ mit „Diese Zahlung gehört zu einem anderen Konto.“, nichts verbucht.
- AK19 (Unit, Fehlerfall): Gegeben `paid: false`. Dann „ablehnen“ mit „Die Zahlung ist noch nicht abgeschlossen.“, nichts verbucht.
- AK20 (Unit, Fehlerfall): Gegeben `paid: true`, aber `amountCents: 1000` bei erwarteten 5000. Dann „ablehnen“ mit „Der gezahlte Betrag passt nicht zu deinem Anteil.“, nichts verbucht (Klärung im Stripe-Dashboard).
- AK21 (Integration, idempotent): Gegeben `LocalPaymentRepository`. Wenn dieselbe Zahlung `cs_test_a1` zweimal verbucht wird (z. B. Rückkehrseite neu geladen), dann liefert `listPayments("demo-anfrage-lea")` genau einen Eintrag mit 5000 Cent.
- AK22 (Integration): Gegeben eine verbuchte Zahlung im dauerhaften Speicher. Wenn die Dienste neu gebaut werden (entspricht Neuladen), dann liefert `listPayments("demo-anfrage-lea")` weiter den Eintrag.

Oberfläche
- AK23 (Integration, Komponente): Gegeben Bezahlen angeboten, Lea, `demo-anfrage-lea` ohne Zahlung. Dann zeigt die Zeile den Knopf „Halle bezahlen: 50 € (Testmodus)“ und darunter „Testzahlung über Stripe – es wird kein echtes Geld abgebucht.“; angefragte, abgelehnte und stornierte Anfragen zeigen keinen Knopf.
- AK24 (Integration, Komponente): Gegeben Bezahlen angeboten und eine bestätigte Buchung mit `finalPriceCents: null`. Dann zeigt die Zeile „Der Betreiber hat noch keinen Endpreis festgelegt.“ und keinen Knopf.
- AK25 (E2E): Gegeben Demo-Modus, Lea angemeldet, `/api/stripe/*` im Test abgefangen (Status `enabled: true`, Checkout liefert `/zahlung/rueckkehr?session_id=cs_test_e2e`, Prüfung liefert bezahlt 5000 Cent für `lea`). Wenn Lea „Halle bezahlen: 50 € (Testmodus)“ wählt, dann zeigt die Rückkehrseite „Bezahlt: 50 €“ mit Link „Zu meinen Anfragen“, und „Meine Anfragen“ zeigt bei der Buchung „Bezahlt: 50 €“ ohne Knopf, auch nach Neuladen.
- AK26 (E2E, Fehlerfall): Gegeben Lea kehrt über `/meine-anfragen?zahlung=abgebrochen` zurück. Dann erscheint „Zahlung abgebrochen – es wurde nichts abgebucht.“ und der Knopf ist weiter da.
- AK27 (E2E, Fehlerfall): Gegeben die Rückkehrseite mit `session_id=cs_test_fremd`, die Prüfung liefert `payerId: tom`, angemeldet ist Lea. Dann zeigt die Seite „Diese Zahlung gehört zu einem anderen Konto.“ und „Meine Anfragen“ zeigt weiter den Knopf.
- AK28 (manuell): Gegeben eine Vorschau im Demo-Modus mit echtem Stripe-Testschlüssel. Wenn Lea mit Testkarte 4242 4242 4242 4242 zahlt, dann zeigt SportMate „Bezahlt: 50 €“ und das Stripe-Dashboard (Testmodus) eine erfolgreiche Zahlung über 50,00 € mit Metadaten `bookingId=demo-anfrage-lea`.

## Qualitätsanforderungen
- Q1 (Sicherheit): Nach `make build` mit `STRIPE_SECRET_KEY=sk_test_pruefwert` enthält kein Ordner unter `.next/static` den Text `sk_test_pruefwert` (M2).
- Q2 (Sicherheit): Keine Antwort der Routen unter `/api/stripe` enthält den Schlüssel oder die rohe Fehlermeldung von Stripe (AK14).
- Q3 (Bedienbarkeit): Knopf und Rückkehrseite per Tastatur bedienbar mit sichtbarem Fokus (SM-R25), ohne horizontales Scrollen bei 360 px (NFR-3).

## Randbedingungen
- Nur Stripe Checkout im Testmodus; Schlüssel nur aus Umgebungsvariablen (`STRIPE_SECRET_KEY`, nie mit `NEXT_PUBLIC_`). Agenten
  schreiben keine `.env`-Dateien; den Eintrag in `.env.example` setzt ein Mensch.
- Kein Budget (C-4): Stripe-Testmodus ist kostenlos; kein Live-Schlüssel wird je akzeptiert (AK1).
- Kernlogik in `src/lib/payments` rein, ohne I/O, ohne Stripe-Paket (Mutation Testing).
- Der Server kennt die Buchung nicht (sie liegt im Browser). Der Betrag kommt deshalb vom Browser und wird nur auf Form und Spanne
  geprüft. Im Testmodus ohne echtes Geld hinnehmbar; die serverseitige Betragsprüfung gehört zu F-69 (zurückgestellt).
- Bezahlen ist bis zum Beginn der Buchung möglich (AK10).
- E2E-Tests sprechen nie mit Stripe; sie fangen `/api/stripe/*` mit Playwright ab.

## Nicht enthalten
- Echtes Geld, Live-Modus, Stripe Connect (Auszahlung an Betreiber). Das Geld landet im Stripe-Testkonto des Teams.
- Supabase-Modus (Bezahlen dort nicht angeboten), Speicherung in der Datenbank, Webhook (F-68, F-69 zurückgestellt).
- Anzahlung (F-65), Aufteilung (F-66, F-67), Betreiberansicht (F-70), Endpreis festlegen (F-71).
- Erstattungen, Belege, E-Mail-Quittungen in der App: dafür dient das Stripe-Dashboard; keine eigene Admin-Rolle.
- Zahlarten außer Karte; asynchrone Zahlarten.
- Automatische Erstattung beim Stornieren einer bezahlten Buchung.

## Entwurf
Betroffene Bausteine und Schnittstellen aus `docs/architecture.md`:
- Oberfläche: „Meine Anfragen“ (`components/venues/my-requests-view.tsx`), neue Rückkehrseite `src/app/zahlung/rueckkehr/`.
- Kernlogik: neuer Baustein `src/lib/payments` (rein; `payment-model` mit `paymentLimits` entsteht in F-71). Nutzt `venue-model`, `booking-status` (`bookingMessages`), `venue-presentation` (`formatEuro`).
- Datenzugriff: neue Schnittstellen `PaymentRepository` (Browser, nur lokale Umsetzung) und `CheckoutGateway` (nur Server); `data-services` trägt `payments` (im Supabase-Modus `null`) und `checkout`.
- **Neu: Server-Routen** unter `src/app/api/stripe/` und ein neuer externer Dienst Stripe (Konnektor K6: HTTPS vom Vercel-Server zu Stripe).
  Das weicht ab von ADR-0007 („keine eigenen Route Handler“) und von der Verteilungssicht („Vercel führt keine eigene Fachlogik aus“).
  Dazu kommt die Ablage im localStorage entgegen ADR-0010. **Neue ADR nötig** (Vorschlag ADR-0015 „Server-Routen für Stripe-Zahlungen
  im Testmodus und Zahlungsdaten im Demo-Speicher“), bevor Code entsteht. Kein `service_role`.

Neue oder geänderte Dateien (Vorschlag, planner legt fest):
- `src/lib/payments/payment-messages.ts`, `payment-rules.ts`, `checkout-request.ts`, `checkout-return.ts`, `stripe-settings.ts`, `payment-offer.ts`
- `src/lib/data/payment-repository.ts`, `local-payment-repository.ts`
- `src/lib/data/checkout-gateway.ts`, `stripe-checkout-gateway.ts` (nur Server, Paket `stripe`), `fake-checkout-gateway.ts` (nur Tests)
- `src/lib/data/checkout-client.ts`
- `src/app/api/stripe/status/route.ts`, `checkout/route.ts`, `session/route.ts`
- `src/app/zahlung/rueckkehr/page.tsx`, `src/components/payments/checkout-return-view.tsx`, `pay-booking-button.tsx`
- geändert: `src/components/venues/my-requests-view.tsx`, `src/lib/data/data-services.ts`, `package.json` (Abhängigkeit `stripe`)

Öffentliche Funktionen (Name, Eingaben, Rückgabe, Fehlerfälle):
- `readStripeSettings(environment: { STRIPE_SECRET_KEY?: string }): StripeSettings` – `{ enabled: boolean; secretKey: string | null }`; wirft nicht (AK1).
- `isPaymentOffered(input: { mode: DataMode; stripeEnabled: boolean }): boolean` – nur `local` und `true` (AK3, AK4).
- `checkPaymentAllowed(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }, now: Date): PaymentAllowance` – `{ allowed: true; amountCents } | { allowed: false; reason: string }`; wirft nicht (AK5–AK11). F-65/F-66 erweitern die Eingabe um Plan und Anteile.
- `parseCheckoutRequest(body: unknown): CheckoutRequest | null` (AK13).
- `isCheckoutSessionId(value: unknown): value is string` – `^cs_test_[A-Za-z0-9_]{1,247}$` (AK16).
- `evaluateCheckoutReturn(result: CheckoutSessionResult, viewerId: string, expectedCents: number): { kind: 'record'; payment: PaymentRecord } | { kind: 'reject'; message: string }` (AK17–AK20).
- `interface CheckoutGateway { createSession(input: CheckoutSessionInput): Promise<{ id: string; url: string }>; getSession(sessionId: string): Promise<CheckoutSessionResult | null> }` – technische Fehler `Error`.
- `createCheckoutHandler`, `createSessionHandler`, `createStatusHandler(dependencies: { settings: StripeSettings; gateway: CheckoutGateway | null }): (request: Request) => Promise<Response>` – testbar ohne Netz.
- `interface PaymentRepository { listPayments(bookingId: string): Promise<PaymentRecord[]>; recordPayment(payment: PaymentRecord): Promise<PaymentRecord> }` – `recordPayment` idempotent je `checkoutSessionId`.
- `interface CheckoutClient { isEnabled(): Promise<boolean>; startCheckout(request: CheckoutRequest): Promise<string>; fetchSession(sessionId: string): Promise<CheckoutSessionResult> }` – Fehler: `PaymentError`.

Änderungen am Datenmodell: keine Datenbank. Demo-Modus: neuer Schlüssel im dauerhaften Speicher (z. B. `sportmate.payments`).

## Oberfläche
- Zeile einer bestätigten Buchung unter „Meine Anfragen“:
  - aus: Bezahlen nicht angeboten → kein Zahlbereich (AK3, AK4).
  - leer: kein Endpreis → Hinweis aus AK24, kein Knopf.
  - lädt: während `GET /api/stripe/status` und nach Klick: Knopf deaktiviert mit „Weiter zu Stripe …“, `aria-busy`.
  - Fehler: Meldung unter dem Knopf mit `role="alert"`, Knopf wieder bedienbar.
  - Erfolg: „Bezahlt: 50 €“ statt Knopf. Abbruch: Hinweis aus AK26.
- Rückkehrseite `/zahlung/rueckkehr`: lädt („Zahlung wird geprüft …“, `aria-busy`), Erfolg („Bezahlt: 50 €“), Fehler (AK16, AK18–AK20), immer Link „Zu meinen Anfragen“. Gäste: „Melde dich an, um die Zahlung zuzuordnen.“ mit Link zur Anmeldung und Rücksprung.
- Tastatur: Knopf ist ein `<button>`, Fokus sichtbar; die Rückkehrseite setzt den Fokus auf die Überschrift.

## Offene Fragen
Entschieden am 2026-12-09 (Paulo): localStorage im Demo-Modus, Stripe im selben Tab, bezahlt wird der Endpreis (F-71), keine eigene
Ober- oder Untergrenze in SportMate (nur Stripe-Grenzen und Überlaufschutz, siehe „Gemeinsame Begriffe“), Bezahlen bis Beginn,
Supabase-Modus ohne Bezahlen.
Nicht blockierend (Standard im Entwurf, beim Planen prüfen):
- O1: Stripe-Grenzen 50 Cent und 99 999 999 Cent je Zahlung in der aktuellen Stripe-Doku bestätigen (prüfen vor dem Bauen; nur die Konstanten ändern sich).
- O2: Rückkehradresse aus `request.nextUrl.origin` (Standard) oder fester Umgebungsvariable.
- O3: Öffentliche Checkout-Route ohne Anmeldung (Testmodus, kein Geld); keine Begrenzung der Anzahl im Entwurf.
- O4: Hinweis nach Storno einer bezahlten Buchung (Erstattung über das Stripe-Dashboard).
- O5: E-Mail-Quittungen im Testmodus nach unserem Kenntnisstand nicht automatisch; für die Demo prüfen.

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK28 | Vercel-Vorschau im Demo-Modus mit `STRIPE_SECRET_KEY=sk_test_…` | Als Lea „Halle bezahlen: 50 € (Testmodus)“, Testkarte 4242 4242 4242 4242, Datum in der Zukunft, CVC 123 | „Bezahlt: 50 €“; Stripe-Dashboard (Testmodus) 50,00 € mit `bookingId=demo-anfrage-lea` (seit F-80 die selbst angelegte Buchung) | bestanden laut Team (Renat Schentler, 26.12.2026); Testtag, Betrag und Beleg aus dem Stripe-Dashboard nicht notiert |
| M2 | Q1 | Build mit `STRIPE_SECRET_KEY=sk_test_pruefwert` | `make build`, in `.next/static` nach `sk_test_pruefwert` suchen | kein Treffer | offen |
| M3 | AK1 | Vorschau mit `STRIPE_SECRET_KEY=sk_live_…` (nur Schreibweise) | „Meine Anfragen“ öffnen | kein Zahlbereich | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit | `F-64 AK1: …` | `src/lib/payments/stripe-settings.test.ts` |
| AK2, AK12–AK16 | Integration | `F-64 AKn: …` | `tests/integration/stripe-routes.int.test.ts` |
| AK3, AK4, AK23, AK24 (und AK25 als Komponente) | Integration | `F-64 AKn: …` | `src/components/payments/pay-booking-button.test.tsx` (über `MyRequestsView`); AK3/AK4 zusätzlich `src/lib/payments/payment-offer.test.ts` |
| AK5–AK11, AK11a | Unit | `F-64 AKn: …` | `src/lib/payments/payment-rules.test.ts` |
| AK17–AK20 | Unit | `F-64 AKn: …` | `src/lib/payments/checkout-return.test.ts` |
| AK21, AK22 | Integration | `F-64 AKn: …` | `src/lib/data/local-payment-repository.test.ts` |
| AK25–AK27 | E2E | `F-64 AKn: …` | `e2e/f-64-halle-bezahlen.spec.ts` |
| AK28, Q1 | manuell | M1, M2 | – |

## Änderungen
- 2026-12-09: Nach Entscheidungen von Paulo überarbeitet: Zielbetrag = Endpreis (F-71) statt Richtpreis (neu AK6, AK24); Supabase-Modus ohne Bezahlen (neu AK4); Grenzen nur noch technisch (Stripe 50 bis 99 999 999 Cent, „prüfen“; Überlauf `Number.MAX_SAFE_INTEGER`, AK11a), keine eigene Ober- oder Untergrenze in SportMate; Betragsprüfung bei Rückkehr (AK20); Abhängigkeiten zu F-68/F-69 entfernt; Offene Fragen O1, O3, O4, O6 alt geschlossen.
- 2026-12-09 (nach Freigabe, Auftrag Orchestrator): veralteten Verweis „Wert offen, F-71 O1“ in „Offene Fragen“ gestrichen (F-71 O1 ist geschlossen: keine Obergrenze). Keine AK geändert.
