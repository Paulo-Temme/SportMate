# F-73: „Verbindlich buchen“ – ein Einstieg, Freunde auswählen, Einladungen, „Komplett bezahlt“

Epic: E-7 Hallen finden und anfragen · Priorität: niedrig · Größe: M
Art: neu (erweitert F-64 bis F-67) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Story
Als Person mit bestätigter Hallenbuchung möchte ich an einer Stelle „Verbindlich buchen“ wählen, ob ich allein (voll oder Anzahlung) oder mit ausgewählten Freunden zahle, damit jede Person ihren Anteil bezahlt und ich sehe, ob alle bezahlt haben.

## Herkunft
Quelle: Annahme (Paulo, 12.12.2026), Test der Stripe-Demo. Nur Demo-Modus, nur Stripe-Testmodus (ADR-0015). Keine Migration, kein Supabase.

## Festlegungen
- Freunde = Demo-Personen (`demoPeople`) außer der anfragenden Person, per Häkchen gewählt. Keine Teilnahme an einem Treffen nötig. Die Auswahl ersetzt für diese Buchung die Teilnehmenden aus F-66; `saveShares` bleibt, `PaymentShare` bekommt keine neuen Pflichtfelder.
- Eine Einladung ist ein gespeicherter Anteil (`PaymentShare`) mit Buchungs-Kurzinfo (Hallenname, Beginn, Ende, Name der organisierenden Person), damit die eingeladene Person keine fremde Buchung lesen muss (NFR-7).
- Alle Beträge ganzzahlig in Cent, Rundung wie F-66 (Rest je 1 Cent an die ersten Personen, organisierende Person zuerst).
- „Komplett bezahlt“: jede Person mit Anteil > 0 hat ihren App-Betrag nach Plan (voll oder Anzahlung) bezahlt.

## Akzeptanzkriterien
- AK1 (Unit): Gegeben Anteile mit Beträgen und Zahlungen. Wenn `isFullyPaid(shares, payments, plan)` läuft. Dann ist es wahr genau dann, wenn alle Anteile > 0 ihren App-Betrag erreicht haben; Anteile mit 0 zählen nicht; ohne Anteile falsch. Beispiele: 2 × 2500 beide bezahlt → wahr; einer 1000 von 2500 → falsch; Plan Anzahlung 20 %: beide 500 → wahr.
- AK2 (Unit): Gegeben eine Liste gewählter Kennungen. Wenn `buildFriendShares(targetCents, organizerId, friendIds)` läuft. Dann liefert es die organisierende Person zuerst, dann die Freunde in Auswahlreihenfolge, gleichmäßig verteilt (10001 Cent, 3 Personen → 3334, 3334, 3333). Doppelte Kennungen, die organisierende Person selbst und unbekannte Kennungen werden mit Meldung abgelehnt; 0 Freunde → Meldung „Wähle mindestens eine Person.“.
- AK3 (Integration): Gegeben `buildLocalServices` und angemeldet als Lea mit bestätigter Buchung `demo-anfrage-lea`. Wenn `saveShares` mit Lea 2500 und Tom 2500 und Buchungs-Kurzinfo aufgerufen wird. Dann liefert `listSharesForViewer()` als Tom genau einen Eintrag mit Hallenname und Organisatorin „Lea“, und als Alex einen leeren Wert.
- AK4 (Komponente): Gegeben Lea, bestätigte Buchung mit Endpreis 5000. Wenn „Meine Anfragen“ öffnet. Dann steht dort ein Bereich „Verbindlich buchen“ mit der Wahl „Allein zahlen“ (voll oder Anzahlung, wie F-65) und „Mit Freunden“; „Mit Freunden“ zeigt Häkchen für Tom, Alex, Kim, Sam, Nora, Emi (nicht Lea), Vorschau je Person und „Speichern“.
- AK5 (Komponente): Gegeben Tom hat eine Einladung. Wenn Tom „Meine Anfragen“ öffnet. Dann steht dort eine Karte „Einladung von Lea · <Hallenname> · Dein Anteil 25 €“ mit Knopf „Jetzt bezahlen: 25 € (Testmodus)“; nach Zahlung „Bezahlt: 25 €“.
- AK6 (Komponente): Gegeben Lea hat aufgeteilt, Tom hat bezahlt. Dann sieht Lea „1 von 2 bezahlt“; sind beide bezahlt, steht bei Lea und bei Tom „Komplett bezahlt“.
- AK7 (Komponente, Fehler): Gegeben Lea wählt keinen Freund oder eine Aufteilung, deren Summe nicht stimmt. Dann steht die Meldung am Feld bzw. im Dialog und nichts wird gespeichert.
- AK8 (E2E, nur schreiben): Lea teilt auf Tom auf, Tom zahlt über abgefangene Stripe-Routen, beide sehen „Komplett bezahlt“.

## Nicht enthalten
Supabase, E-Mails oder Hinweise an Eingeladene, Ablehnen einer Einladung, Fristen, Erstattungen.
