# Design-30: Sequenz Halle anfragen (Use Case 7.2)

- Art: Sequenzdiagramm (Stories F-33, F-34, F-39; Status laut Backlog „teilweise“)
- Zweck: Wie stellt eine Gruppe eine Anfrage, und was prüft SportMate vor dem Speichern?
- Notation: Sequenzdiagramm mit den echten Bausteinen, weil Oberfläche, Kernlogik, Datenzugriff und Datenbank jeweils eigene Prüfungen machen.
- Umsetzungsstand: Der Hallenpilot (Anfrage, Richtpreis, Stornobedingungen) liegt in `develop` (Commit `7685d8a`) und ist im Demo-Modus bedienbar. Die Fassung 2 (Anfrage ohne Sportart, Name und Kontakt aus dem Konto, Pull Request #15; kompakte Seite, Pull Request #16) ist auf Branches umgesetzt, nicht gemergt. Im Supabase-Modus gilt der Ablauf erst nach Anwenden der Migrationen `0003` bis `0005`; die manuellen Testfälle dazu sind offen. Nicht umgesetzt: eine Anfrage-E-Mail an den Betreiber (DR-5.1.3).
- Quellen: `src/components/venues/booking-request-form.tsx`, `src/components/venues/booking-draft.ts`, `src/lib/venues/booking-validation.ts`, `src/lib/venues/booking-price.ts`, `src/lib/venues/responsible-person.ts`, `src/lib/data/venue-repository.ts`, `src/lib/data/supabase-venue-repository.ts`, `src/lib/data/local-venue-repository.ts`, `supabase/migrations/0003_venue_booking_pilot.sql`, `0005_booking_without_sport.sql` (RPC `request_booking`); Stories F-33, F-34, F-39 in `docs/backlog.md`
- Verwendet in: design 5, requirements 6 (Use Case 7.2)
- Stand: 3c7e88c · 2026-12-08

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant UI as BookingRequestSection (/hallen/[id])
  participant K as Kernlogik venues
  participant R as VenueRepository
  participant DB as Postgres rpc request_booking
  P->>UI: Seite einer Halle öffnen
  UI-->>P: „Eine Anfrage ist noch keine Buchung.“, Stornobedingungen
  alt Gast
    UI-->>P: „Zum Anfragen bitte anmelden.“, Link zur Anmeldung mit Rücksprung (design-07)
  else angemeldet
    UI-->>P: Name und E-Mail aus dem Konto (nur Anzeige, resolveResponsiblePerson)
    P->>UI: Datum, Beginn, Ende, Personen
    UI->>K: calculateGuidePriceCents, describeGuidePrice
    UI-->>P: „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“
    P->>UI: Häkchen „Hallenregeln und Stornobedingungen gelesen“, „Anfrage senden“
    UI->>K: findBookingInputError(input, venue, now)
    alt Eingabe ungültig
      K-->>UI: VenueError mit Feld
      UI-->>P: Meldung am Feld, z. B. „Das Ende muss nach dem Beginn liegen.“ oder „Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.“
    else gültig
      UI->>R: requestBooking(input)
      R->>DB: rpc request_booking (Zeit, Öffnungszeit, Häkchen – Richtpreis serverseitig)
      alt Datenbank lehnt ab
        DB-->>R: Fehlercode
        R-->>UI: VenueError mit deutscher Meldung
        UI-->>P: Meldung am Feld oder Toast
      else gespeichert
        DB-->>R: Zeile mit Status requested
        R-->>UI: BookingRequest
        UI-->>P: Toast „Anfrage gesendet“, weiter zu „Meine Anfragen“: „Angefragt – noch keine verbindliche Buchung“
        Note over DB: Betreiberin sieht nur Name und Kontakt der verantwortlichen Person, Personenzahl, Zeit (NFR-7, design-33)
      end
    end
  end
  Note over R: Demo-Modus: LocalVenueRepository speichert im Arbeitsspeicher, createBookingRequest statt RPC
```

**Legende / Lesehilfe:** Eine Anfrage ist nie eine Buchung: Sie bekommt den Status „Angefragt“, bis der Betreiber entscheidet. Die Gruppe sieht den Richtpreis und die Stornobedingungen vor dem Absenden. Geprüft wird zweimal, erst in der Kernlogik im Browser, dann in der Datenbank; Meldungstexte stehen an einer Stelle im Code. Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.
