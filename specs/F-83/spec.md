# F-83: Bestätigte und bezahlte Hallenbuchungen unter „Meine Treffen“

Epic: E-8 Bereich für Hallenbetreiber · Priorität: mittel · Größe: S
Art: ändern · Issue: offen · Quelle: Rückmeldung von Paulo
Status: freigegeben am 2026-12-13 von Paulo

## Änderung
- Anlass: Bestätigte Hallenbuchungen sind nur unter „Meine Anfragen“ sichtbar, nicht unter „Meine Treffen“.
- Neu: Im Reiter „Ich nehme teil“ erscheinen zusätzlich Buchungskarten für (a) eigene bestätigte Buchungen und (b) Buchungen, zu denen die Person eingeladen ist und ihren Anteil bezahlt hat. Nur Darstellung, keine Beträge geändert.

## Akzeptanzkriterien
- AK1 (Unit): Eine eigene bestätigte, kommende Buchung ergibt einen Eintrag mit Schild „Bestätigt“. Angefragt, abgelehnt, storniert oder vergangen ergibt keinen Eintrag.
- AK2 (Unit): Zahlungsschild bei eigener Buchung: Summe der Zahlungen >= Endpreis ergibt „Bezahlt“; ein Teil ergibt „Teilweise bezahlt“; bei aufgeteilter Buchung „x von y bezahlt“; nichts gezahlt ergibt kein Zahlungsschild.
- AK3 (Unit): Eine Einladung ergibt einen Eintrag erst, wenn die eingeladene Person ihren Anteil bezahlt hat (bei Anzahlung die Anzahlung) und die Buchung nicht storniert ist. Vorher kein Eintrag. Der Eintrag trägt „Bestätigt“ und „x von y bezahlt“ bzw. „Bezahlt“.
- AK4 (Unit): Ist die Buchung an ein Treffen gekoppelt, das in der Liste steht, gibt es keinen zusätzlichen Eintrag. Dieselbe Buchung als Anfrage und Einladung ergibt einen Eintrag. Reihenfolge nach Beginn.
- AK5 (Komponente): Die Buchungskarte zeigt Hallenname, Termin und die Schilder, `data-testid="booking-entry"`.

## Nicht enthalten
Reiter „Ich organisiere“ und „Vergangen“, Zahlen oder Stornieren auf der Karte.

Besondere Vorsicht: Zahlungsanzeige. Nur Darstellung.
