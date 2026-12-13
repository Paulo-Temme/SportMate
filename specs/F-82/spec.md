# F-82: Betreiberkarte: Zahlungsstatus farbig, Preiszeilen gestaltet

Epic: E-8 Bereich für Hallenbetreiber · Priorität: mittel · Größe: S
Art: ändern · Issue: offen · Quelle: Rückmeldung von Paulo (Screenshot Betreiberkarte)
Status: freigegeben am 2026-12-13 von Paulo

## Änderung
- Anlass: Bei voll bezahlter Buchung (2 x 60 € bei Endpreis 120 €) sind die Zahlungs-Schilder schwarz umrandet; „Richtpreis“ und „Endpreis“ stehen ohne Abstand am Kartenrand.
- Prüfung der Logik: `describeBookingPaymentState` erkennt „bezahlt“ korrekt (Summe gezahlt >= Endpreis); keine Korrektur nötig.
- Neu: Schilder „Zahlung: …“ und Betrag sind grün bei bezahlt, gelb (warn) bei teilweise, neutral bei offen/unbekannt. Preiszeilen unten: Label links, Wert rechts, mit Innenabstand.

## Akzeptanzkriterien
- AK1 (Unit): `describePaymentTone('paid')` ist `ok`, `'partial'` ist `warn`, `'open'` und `'unknown'` sind `info`.
- AK2 (Komponente): Auf der Betreiberkarte tragen „Zahlung: bezahlt“ und „Bezahlt: 120 €“ `data-tone="ok"`; bei teilweise `warn`; bei offen `info`.
- AK3 (Komponente): „Richtpreis“ und „Endpreis“ sind je eine Zeile mit Label und Wert in getrennten Elementen (Label „Richtpreis“, Wert „60 €“; Label „Endpreis“, Wert „120 €“).

## Nicht enthalten
Änderung der Zahlungslogik, Teilzahlungen anderer Ansichten.

Besondere Vorsicht: Zahlungsanzeige. Nur Darstellung, keine Beträge geändert.
