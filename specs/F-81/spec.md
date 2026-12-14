# F-81: Selbst gestellte Hallenanfragen bleiben im Browser, „Demo zurücksetzen“

Epic: E-8 Bereich für Hallenbetreiber · Priorität: mittel · Größe: M
Art: ändern (ADR-0010, Demo-Modus) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo („nur Sachen, die man wirklich selbst erstellt“; Anfragen sollen den Wechsel zu Stripe überstehen)

## Änderung
- Anlass: Ohne feste Demo-Buchungen (F-80) geht jede selbst gestellte Anfrage beim Neuladen verloren, auch beim Wechsel zu Stripe und zurück.
- Bisher → neu: Anfragen liegen nur im Arbeitsspeicher → Anfragen (und ihre Entscheidungen, Stornierungen) liegen im `localStorage` (`sportmate.booking-requests.v1`), Ausnahme von ADR-0010 wie bei den Zahlungen. Hallen, Personen und Beispieltreffen bleiben Beispieldaten und werden bei jedem Start neu aufgebaut. Demo-Hinweisleiste nennt den neuen Stand. Neuer Knopf „Demo zurücksetzen“.

## Akzeptanzkriterien
- AK1 (Integration, lokal): Gegeben `buildLocalServices` mit gemeinsamem `persistent`-Speicher, Tom stellt eine Anfrage, die Betreiberin bestätigt mit Endpreis. Wenn die Dienste neu gebaut werden (Neuladen). Dann liefert Toms `listMyRequests()` dieselbe bestätigte Anfrage mit Endpreis, und die Betreiberin sieht sie in `listOperatorRequests()`.
- AK2 (Integration): Stornieren, Ablehnen und das Löschen einer Halle (F-77) werden ebenfalls gespeichert und nach dem Neubau so gelesen.
- AK3 (Integration, Fehler): Beschädigter oder unlesbarer Speicher (`'{kaputt'`, falscher Typ) ergibt eine leere Liste, ohne Ausnahme; die nächste Anfrage überschreibt ihn sauber.
- AK4 (Integration): Anfragen zu einer Halle, die es nach dem Neuladen nicht mehr gibt (selbst angelegte Halle), bleiben für die anfragende Person sichtbar (Hallenname bleibt als Text), stören aber nichts: keine Ausnahme, kein Zahlknopf-Fehler.
- AK5 (Unit): `clearDemoState(storage)` löscht genau die Schlüssel `sportmate.booking-requests.v1`, `sportmate.payments`, `sportmate.payment-plans`, `sportmate.payment-shares`, `sportmate.checkout-intents` und `sportmate.payment-invitations` (Namen aus dem Code übernehmen) und lässt die Anmeldung (`sportmate.accounts.v1`, Sitzung) und die Betreiberliste unberührt.
- AK6 (Komponente): Gegeben Demo-Modus. Dann zeigt das Profil einen Knopf „Demo zurücksetzen“; nach Klick und Bestätigung in einer Rückfrage („Anfragen und Zahlungen wirklich löschen?“, „Löschen“/„Abbrechen“, Escape, Fokusfalle) ist alles gelöscht, die Ansichten laden neu (`notifyDataChanged`), Toast „Demo zurückgesetzt“. Im Supabase-Modus gibt es den Knopf nicht.
- AK7 (Komponente): Die Demo-Hinweisleiste sagt, dass Anfragen und Zahlungen im Browser bleiben, Treffen und Hallen aber beim Neuladen zurückspringen (Text so, dass ein Test ihn eindeutig findet); die bisherigen Tests der Leiste werden dafür nur im Text angepasst.

## Nicht enthalten
Hallen und Treffen speichern, Supabase, Synchronisation zwischen Browsern.
