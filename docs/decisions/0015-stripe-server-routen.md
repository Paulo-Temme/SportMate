# ADR-0015: Server-Routen für Stripe-Zahlungen im Testmodus

Status: angenommen (Paulo, 2026-12-09, im Rahmen der Specs F-64 bis F-71) · Datum: 2026-12-09 · Rolle: architect · Weicht ab von: ADR-0007 („keine eigenen Route Handler“), ADR-0010 (Demo-Daten nur im Arbeitsspeicher), Verteilungssicht („Vercel führt keine eigene Fachlogik aus“)

> **Besondere Vorsicht: Zahlungen.** Server-Routen, Schlüsselbehandlung und die Ablage der Zahlungsdaten liest ein Mensch
> selbst (CLAUDE.md).

## Kontext
Die Specs F-64 bis F-67, F-70 und F-71 (freigegeben am 2026-12-09 von Paulo) sollen zeigen, dass eine bestätigte Hallenbuchung
bis zur Bezahlung durchläuft: Die Betreiberin legt einen Endpreis fest (F-71), die Gruppe zahlt ihn voll oder als Anzahlung (F-64,
F-65), auf Wunsch aufgeteilt auf die Teilnehmenden (F-66, F-67), und die Betreiberin sieht den Zahlungsstand (F-70). Bezahlt wird über
Stripe Checkout im Testmodus; es fließt kein echtes Geld.

`docs/vision.md` nennt „Bezahlung, Kostenaufteilung in der Gruppe und direkte Hallenbuchung“ ausdrücklich als Nicht-Ziel, und FB-08
ist im Feedback-Register als verworfen geführt. Die Vision wird nicht geändert. Die Stories gelten als **abgetrennte Demo auf dem
Branch `stripe`** und zählen nicht zum Produktumfang, bis das Team entscheidet. Diese Notiz regelt nur, wie die Demo technisch
gebaut wird, nicht, ob Bezahlen zum Produkt gehört.

Drei Kräfte treffen aufeinander:
1. Eine Checkout-Session lässt sich nur mit dem geheimen Stripe-Schlüssel anlegen und prüfen. Dieser Schlüssel darf nie in den
   Browser. Die App läuft aber bisher vollständig im Browser (ADR-0007), Vercel liefert nur Dateien aus.
2. Der Weg zu Stripe und zurück lädt die Seite neu. Im Demo-Modus liegen Treffen und Buchungen nur im Arbeitsspeicher (ADR-0010);
   Zahlungsart, Anteile und verbuchte Zahlungen wären nach der Rückkehr verloren.
3. Tests und Demo sollen ohne Netz laufen (Qualitätsziel 5, `docs/architecture.md`), Kernlogik bleibt rein (Mutation Testing).

## Entscheidung
1. **Server-Routen unter `src/app/api/stripe/`** (Next.js Route Handler, laufen auf Vercel):
   - `GET /api/stripe/status` liefert nur `{ enabled }`, nie den Schlüssel.
   - `POST /api/stripe/checkout` prüft den Body (`parseCheckoutRequest`) und legt eine Checkout-Session an (Währung `eur`, Zahlart
     `card`, Metadaten `bookingId`, `payerId`); Antwort `{ url }`.
   - `GET /api/stripe/session?session_id=…` prüft die Session bei Stripe (Rückkehr und Verifikation) und liefert `paid`, Betrag und
     Metadaten.
   Die Routen sind dünn: Sie lesen Einstellungen, rufen Kernlogik und Gateway auf und übersetzen Fehler in feste deutsche Meldungen.
   Rohe Stripe-Fehlermeldungen und der Schlüssel erscheinen nie in einer Antwort.
2. **Nur Testmodus:** `readStripeSettings` schaltet Bezahlen nur ein, wenn `STRIPE_SECRET_KEY` mit `sk_test_` beginnt. Live-Schlüssel
   (`sk_live_`) und eingeschränkte Schlüssel (`rk_`) gelten als „aus“. Session-Kennungen werden nur als `cs_test_…` angenommen.
3. **Nur Demo-Modus:** Bezahlen wird nur angeboten, wenn die App im lokalen Demo-Modus läuft und der Status `enabled: true` liefert
   (`isPaymentOffered`). Der Supabase-Modus bietet Bezahlen nicht an. F-68 (Tabellen in Supabase) und F-69 (Webhook mit
   `service_role`) sind zurückgestellt; es gibt keinen `service_role`-Schlüssel, keine Migration und keinen Webhook.
4. **Schalter ohne Codeänderung:** Fehlt der Schlüssel, ist alles zum Bezahlen unsichtbar, und die App verhält sich wie vor F-64.
   Der Schlüssel steht nur in der Server-Umgebungsvariable `STRIPE_SECRET_KEY`, nie mit Präfix `NEXT_PUBLIC_`.
5. **Stripe hinter einer Schnittstelle:** `CheckoutGateway` (nur Server) mit den Methoden `createSession` und `getSession`.
   `StripeCheckoutGateway` nutzt die neue npm-Abhängigkeit `stripe`; Tests nutzen `FakeCheckoutGateway` ohne Netz. Die Routen werden
   über Fabrikfunktionen mit übergebenen Abhängigkeiten gebaut (`createCheckoutHandler` usw.) und sind so ohne Netz testbar. Im
   Browser kapselt `CheckoutClient` die drei Routen; E2E-Tests fangen `/api/stripe/*` mit Playwright ab.
6. **Zahlungsdaten im `localStorage` (Ausnahme von ADR-0010):** Zahlungsart, Anteile und verbuchte Zahlungen liegen im Demo-Modus
   im dauerhaften Browser-Speicher (`LocalPaymentRepository`), weil der Wechsel zu Stripe die Seite neu lädt. Die Ausnahme gilt
   **nur für Zahlungsdaten**. Treffen, Hallen und Buchungen bleiben im Arbeitsspeicher; Neuladen stellt sie wie bisher wieder her.
   Das Verbuchen ist je `checkoutSessionId` idempotent.
7. **Stripe als neuer externer Dienst (Konnektor K6):** HTTPS vom Vercel-Server zur Stripe-API (Stripe Inc.), nur Testmodus. Der
   Browser selbst lädt nur die von Stripe gehostete Checkout-Seite im selben Tab. An Stripe gehen Betrag, Beschreibung der Buchung
   (Hallenname und Termin) und die Kennungen `bookingId` und `payerId` (Demo-Kennungen wie `lea`). SportMate sendet keine Namen,
   E-Mail-Adressen oder sonstigen personenbezogenen Daten; Kartendaten gibt die Person direkt bei Stripe ein, sie berühren SportMate nie.
8. **Betrag aus dem Browser:** Der Server kennt die Buchung nicht (sie liegt im Browser). Er prüft den Betrag nur auf Form und Spanne
   (ganze Cent, 50 bis 99 999 999 Cent laut Spec, Werte vor dem Bauen gegen die Stripe-Dokumentation prüfen). Bei der Rückkehr
   vergleicht `evaluateCheckoutReturn` Betrag und Person mit dem erwarteten Anteil und verbucht nur bei Übereinstimmung. Im Testmodus
   ohne echtes Geld hinnehmbar; die serverseitige Betragsprüfung gehört zu F-69.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |
| Stripe Payment Links (im Dashboard angelegt, nur öffentliche URL in der App) | kein Server-Code, kein Schlüssel in der App | Betrag je Buchung und Anteil ist variabel; Links bräuchten je Betrag eine Vorab-Anlage; Rückkehr ließe sich nicht sicher einer Buchung zuordnen |
| Checkout direkt aus dem Browser mit öffentlichem Schlüssel (`pk_test_`) | keine Server-Route | nach unserem Kenntnisstand braucht das Anlegen einer Session mit freiem Betrag den geheimen Schlüssel; Quelle offen, vor dem Bauen in der Stripe-Dokumentation bestätigen |
| Supabase Edge Function statt Next.js-Route | Server-Code beim vorhandenen Backend | Demo-Modus soll ohne Supabase laufen (ADR-0010, Qualitätsziel 5); zweite Laufzeitumgebung mit eigener Bereitstellung |
| Gleich F-68/F-69: Tabellen, Webhook, `service_role` | Zahlungsstand fälschungssicher in der Datenbank, Betragsprüfung auf dem Server | Schema, Rechte und ein privilegierter Schlüssel für eine Demo außerhalb des Produktumfangs; zurückgestellt (Paulo, 2026-12-09) |
| Zahlungsdaten im Arbeitsspeicher wie ADR-0010 | eine Regel für alle Demo-Daten | Rückkehr von Stripe lädt die Seite neu, die Zahlung wäre verloren; Ablauf nicht vorführbar |
| `sessionStorage` für Zahlungsdaten | übersteht Neuladen im selben Tab | Wechsel der Demoperson und Ansicht in einem zweiten Tab (F-67, F-70) sehen die Zahlung nicht; Verhalten schwer erklärbar |
| Stripe Checkout in neuem Tab (Seite bleibt geladen) | Arbeitsspeicher bliebe erhalten | Pop-up-Sperren, mobil schlecht bedienbar, Rückkehr in zwei Tabs verwirrend (Entscheidung Paulo: selber Tab) |

## Konsequenzen
- **Bruch mit zwei bisherigen Aussagen, bewusst und begrenzt:** Es gibt erstmals Route Handler (ADR-0007) und Fachlogik auf Vercel
  (Verteilungssicht). Die Ausnahme gilt nur für `src/app/api/stripe/`. Alle anderen Daten laufen weiter direkt aus dem Browser zu
  Supabase. Diese Notiz ersetzt ADR-0007 und ADR-0010 nicht, sondern schränkt sie für Zahlungen ein.
- **Schichten bleiben:** Die Routen gehören zur Oberfläche (`src/app`), `CheckoutGateway` zum Datenzugriff, die Regeln zur reinen
  Kernlogik `src/lib/payments` ohne Stripe-Paket. Abhängigkeiten zeigen weiter Oberfläche → Kernlogik und Oberfläche → Datenzugriff.
- **Sicherheit:** Der Schlüssel darf nur in Server-Modulen gelesen werden; der Build wird darauf geprüft, dass `.next/static` ihn
  nicht enthält (F-64 Q1). Die Checkout-Route ist öffentlich und ohne Anmeldung aufrufbar; im Testmodus entsteht dadurch kein
  Geldschaden, aber jede Person kann Test-Sessions im Stripe-Konto des Teams anlegen. Eine Begrenzung der Anfragen gibt es nicht.
- **Vertrauen:** Im Demo-Modus steht der Zahlungsstand im Browser und lässt sich dort verändern. Er ist eine Anzeige für die Vorführung,
  keine Buchhaltung. Maßgeblich ist das Stripe-Dashboard (Testmodus).
- **Neue Abhängigkeit** `stripe` in `package.json`, nur in Server-Modulen importiert.
- **Neuer externer Dienst** Stripe (K6) in Bausteinsicht, Verteilungssicht und später in der Datenschutzerklärung (F-45, offen).
- **Umgebungsvariable** `STRIPE_SECRET_KEY` auf Vercel (Vorschau im Demo-Modus); den Eintrag in `.env.example` setzt ein Mensch.
- **Zurücknahme einfach:** Ohne Schlüssel ist die Demo unsichtbar. Entscheidet das Team gegen Bezahlen, bleibt der Branch `stripe`
  ungemergt oder die Routen und `src/lib/payments` werden entfernt.
- **Neu prüfen,** wenn das Team Bezahlen in den Produktumfang aufnimmt (dann Vision ändern, F-68/F-69 mit Webhook, serverseitiger
  Betragsprüfung und Rechten in Supabase), wenn ein Live-Schlüssel gebraucht wird oder wenn sich die Stripe-Grenzen ändern.
