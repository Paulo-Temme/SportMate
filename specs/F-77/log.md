# Protokoll F-77

## coder (Tests und Umsetzung in einem Lauf, A-04, Größe S)
- Schritt A: Tests AK1 bis AK6 inkl. AK2, AK2a, AK2b, AK2c (rot, mit Stub), Commit `F-77: Tests (rot, mit Stub)`.
- Test-Korrektur: ein eigener Testfehler (zweite Karte im selben Test ohne `cleanup()`), Commit `F-77: Tests an geänderte Spec angepasst (Testfehler: doppelte Karte)`.
- Schritt B: Umsetzung. `deleteVenue` nur im `LocalVenueRepository`; offene Anfragen werden `cancelled` mit `cancelReason: 'venue_deleted'`; Einladungen tragen den Grund (`ShareInvitation.cancelReason`); Dialog `delete-venue-dialog.tsx`.
- `make check`: grün, 126 Testdateien bestanden (1 übersprungen), 1408 Tests bestanden (2 übersprungen). Versuche: 1 (plus 1 Testkorrektur).
- RECHTE (bitte selbst lesen): `LocalVenueRepository.deleteVenue` prüft Anmeldung, Existenz und `operatorId === viewer.id` (Text „Nur der Betreiber dieser Halle darf sie löschen.“). Betrifft nur den Demo-Modus.
- Offen: Stripe-Route prüft den Buchungsstatus nicht (die Buchung liegt nur im Browser-Speicher); gesperrt ist Zahlen in der Oberfläche und in `checkPaymentAllowed`. Die Rückkehrseite wurde nicht geändert.
