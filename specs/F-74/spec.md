# F-74: Status „Bestätigt“, Knopf „Jetzt bezahlen“ als Einstieg, Betrag in der Betreiberansicht

Epic: E-7 Hallen finden und anfragen · Priorität: niedrig · Größe: S
Art: ändern (F-33/F-35 Statustext, F-64–F-73 Einstieg, F-70 Anzeige) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Änderung
- Anlass: Wunsch Paulo 12.12.2026 (Test der Stripe-Demo).
- Bisher → neu: Statustext „Bestätigt – verbindlich gebucht“ → „Bestätigt“ (überall, wo `describeBookingStatus` es zeigt). Der Bereich „Verbindlich buchen“ zeigt seine Optionen sofort → neu zeigt er zuerst nur einen Knopf „Jetzt bezahlen“; erst nach Klick erscheinen „Allein zahlen“ (voll/Anzahlung), „Mit Freunden“ und die bisherigen Knöpfe zum Weiterleiten zu Stripe.
- Betroffene Tests: Texte „Bestätigt – verbindlich gebucht“ in vorhandenen Tests werden vom tester auf „Bestätigt“ angepasst (nur der Text); Tests, die den Bereich „Verbindlich buchen“ sofort offen erwarten, klicken zuerst „Jetzt bezahlen“.

## Akzeptanzkriterien
- AK1 (Unit): `describeBookingStatus('confirmed')` liefert „Bestätigt“; die anderen Zustände unverändert.
- AK2 (Komponente): Gegeben bestätigte Buchung mit Endpreis, Bezahlen angeboten, noch nichts gezahlt. Dann zeigt „Meine Anfragen“ den Status „Bestätigt“ und den Knopf „Jetzt bezahlen“; die Optionen (Voller Betrag, Anzahlung, Mit Freunden) sind nicht sichtbar.
- AK3 (Komponente): Wenn „Jetzt bezahlen“ geklickt wird, erscheinen die Optionen und der Knopf zum Weiterleiten zu Stripe („Halle bezahlen: … (Testmodus)“ bzw. „Anzahlung bezahlen …“); der Knopf „Jetzt bezahlen“ steht weiter da (Klappen zu/auf, `aria-expanded`).
- AK4 (Komponente): Gegeben Rückkehr mit `?zahlung=abgebrochen`. Dann steht „Zahlung abgebrochen – es wurde nichts abgebucht.“, der Status bleibt „Bestätigt“ und „Jetzt bezahlen“ ist wieder nutzbar.
- AK5 (Komponente): Gegeben Betreiberansicht mit bestätigter Buchung. Dann zeigt die Karte den Zahlungsstand mit Betrag, z. B. „Teilweise bezahlt: 25 € von 50 €“ bzw. „Bezahlt: 50 €“ bzw. „Offen: 0 € von 50 €“; ohne Konto-Kennungen (NFR-7). Ist das heute schon so, genügt ein Test, der es absichert.

## Nicht enthalten
Supabase, E-Mails, Statuswechsel „bezahlt“ in der Datenbank.
