# Design-33: Sequenz Anfrage entscheiden (Use Case 8.2)

- Art: Sequenzdiagramm (Story F-35; Status laut Backlog „umgesetzt“)
- Zweck: Wie entscheidet ein Betreiber eine Anfrage, ohne eine Hallenzeit doppelt zu vergeben?
- Notation: Sequenzdiagramm mit den echten Bausteinen, weil Fachregel, Zeilensperre und Exclusion-Constraint nacheinander die Doppelbestätigung verhindern.
- Umsetzungsstand: Der Abschnitt „Anfragen“ im Betreiberbereich liegt aus dem Hallenpilot in `develop` (Commit `7685d8a`) und ist im Demo-Modus bedienbar. Ablehnen geht ohne Grund (Teamentscheidung vom 26.12.2026); bei Überschneidung erscheint die Meldung beim Bestätigen; eine inzwischen stornierte Anfrage steht als „Storniert“ ohne Schaltflächen. Nicht umgesetzt: Hinweis an die Gruppe (F-41, offen). Der Schutz vor Doppelbestätigung in der Datenbank (Zeilensperre und Exclusion-Constraint, Migration `0003`) ist am 26.12.2026 in einer lokalen Datenbank geprüft (auch gleichzeitig, 50 von 50 Runden richtig); in der Live-Datenbank ist die Migration angewendet, der Fall dort nicht nachgestellt.
- Quellen: `src/components/venues/operator-requests.tsx`, `src/components/venues/operator-request-card.tsx` (Karten, F-55), `src/lib/venues/booking-status.ts`, `src/lib/venues/booking-conflict.ts`, `src/lib/venues/operator-view.ts`, `src/lib/data/venue-repository.ts`, `src/lib/data/local-venue-repository.ts`, `src/lib/data/supabase-venue-repository.ts`, `supabase/migrations/0003_venue_booking_pilot.sql` (RPC `decide_booking_request`, Exclusion-Constraint); `docs/backlog.md` (F-35), ADR-0012
- Verwendet in: design 5, requirements 6 (Use Case 8.2)
- Stand: 3c7e88c · 2026-12-08

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant UI as OperatorRequests (/betreiber)
  participant K as Kernlogik booking-status
  participant R as VenueRepository
  participant DB as Postgres rpc decide_booking_request
  B->>UI: Betreiberbereich öffnen
  UI->>R: listOperatorRequests()
  R-->>UI: OperatorRequestView[] ohne Konto-Kennung (NFR-7)
  alt keine Anfragen
    UI-->>B: „Keine offenen Anfragen.“
  else
    UI-->>B: Anfragen, offene zuerst, mit Zeit, Personen, Richtpreis, Name und Kontakt der verantwortlichen Person
    B->>UI: „Bestätigen“ oder „Ablehnen“
    UI->>R: decideRequest(id, confirm oder decline)
    R->>DB: rpc decide_booking_request
    DB->>DB: Halle sperren (select for update), zwei gleichzeitige Bestätigungen laufen nacheinander
    alt nicht Betreiber der Halle, schon entschieden oder Termin begonnen
      DB-->>R: NOT_VENUE_OPERATOR, REQUEST_DECIDED oder BOOKING_STARTED
      R-->>UI: VenueError z. B. „Diese Anfrage wurde bereits entschieden.“
      UI-->>B: Toast mit Meldung
    else Bestätigen und überlappende bestätigte Anfrage
      DB-->>R: BOOKING_CONFLICT (Exclusion-Constraint als zweites Netz)
      R-->>UI: VenueError „In dieser Zeit ist die Halle bereits bestätigt vergeben.“
      UI-->>B: Toast mit Meldung, Status bleibt „Angefragt“
    else Ablehnen oder Bestätigen ohne Überschneidung
      DB-->>R: Zeile mit Status declined oder confirmed
      UI-->>B: Toast „Anfrage bestätigt“ oder „Anfrage abgelehnt“, Liste lädt neu
    end
  end
  Note over K,R: Demo-Modus: LocalVenueRepository ruft confirmBooking oder declineBooking auf, ist Bezahlen angeboten, mit dem Endpreis aus dem Dialog (F-71) – findConfirmedConflict prüft die Überschneidung
  Note over DB: NFR-6: eine Hallenzeit hat nie zweimal den Status „Bestätigt“. Die Gruppe sieht das Ergebnis nur in „Meine Anfragen“ (design-31, F-41 offen)
```

**Legende / Lesehilfe:** Verbindlich wird eine Anfrage erst durch die Bestätigung des Betreibers. Überschneidende Zeiten lassen sich nicht doppelt bestätigen: Die Fachregel prüft das, die Zeilensperre ordnet gleichzeitige Anfragen, und der Constraint der Datenbank ist das letzte Netz. Die Datenbankregeln sind lokal geprüft, der Weg durch die Oberfläche im Supabase-Modus nicht.
