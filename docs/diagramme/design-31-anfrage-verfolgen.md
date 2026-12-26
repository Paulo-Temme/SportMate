# Design-31: Sequenz Anfrage verfolgen und stornieren (Use Case 7.3)

- Art: Sequenzdiagramm (Stories F-40, F-33; Status F-40 laut Backlog „teilweise“, F-41 offen)
- Zweck: Wie verfolgt eine Gruppe ihre Anfragen und wie storniert sie eine?
- Notation: Sequenzdiagramm mit den echten Bausteinen, weil Liste, Bestätigungsdialog, Fachregel und Datenbank zusammenwirken.
- Umsetzungsstand: Die Seite „Meine Anfragen“ liegt aus dem Hallenpilot in `develop` (Commit `7685d8a`) und ist im Demo-Modus bedienbar. Auch bestätigte Anfragen lassen sich vor Beginn stornieren, einen Ablehnungsgrund gibt es nicht (Teamentscheidung vom 26.12.2026, F-40 AK1 und AK3). Nicht umgesetzt: der Hinweis, wenn der Betreiber entschieden hat (F-41, offen); die Gruppe sieht die Entscheidung nur, wenn sie die Liste öffnet. Die Datenbankregeln sind am 26.12.2026 lokal geprüft, die Migrationen live angewendet; die Oberfläche im Supabase-Modus ist nicht geprüft.
- Quellen: `src/components/venues/my-requests-view.tsx`, `src/lib/venues/booking-status.ts`, `src/lib/data/venue-repository.ts`, `src/lib/data/local-venue-repository.ts`, `src/lib/data/supabase-venue-repository.ts`, `supabase/migrations/0003_venue_booking_pilot.sql` (RPC `cancel_booking_request`); `docs/backlog.md` (F-40, F-41)
- Verwendet in: design 5, requirements 6 (Use Case 7.3)
- Stand: 3c7e88c · 2026-12-08

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant UI as MyRequestsView (/meine-anfragen)
  participant K as Kernlogik booking-status
  participant R as VenueRepository
  participant DB as Postgres rpc cancel_booking_request
  P->>UI: „Meine Anfragen“ öffnen
  UI->>R: listMyRequests()
  alt Ladefehler
    UI-->>P: „Deine Anfragen konnten nicht geladen werden. Bitte versuche es erneut.“
  else keine Anfragen
    UI-->>P: „Noch keine Anfragen.“, Link „Hallen ansehen“
  else Anfragen vorhanden
    R-->>UI: BookingRequest[] nach Beginn
    UI->>K: describeBookingStatus(status)
    UI-->>P: je Anfrage Halle, Zeit, Personen, Richtpreis, Status „Angefragt“, „Bestätigt“, „Abgelehnt“ oder „Storniert“
  end
  Note over UI,P: Eine Entscheidung des Betreibers (design-33) erscheint erst beim nächsten Öffnen der Liste (F-41 offen)
  opt Termin liegt in der Zukunft, Status Angefragt oder Bestätigt
    P->>UI: „Stornieren“
    UI-->>P: Dialog „Anfrage stornieren?“, Hinweis auf die Stornobedingungen der Halle
    P->>UI: „Stornieren“ bestätigen
    UI->>R: cancelRequest(id)
    R->>DB: rpc cancel_booking_request
    alt fremde Anfrage, schon abgeschlossen oder Termin begonnen
      DB-->>R: Fehlercode
      R-->>UI: VenueError z. B. „Diese Anfrage ist bereits abgeschlossen.“
      UI-->>P: Toast mit Meldung
    else
      DB-->>R: Zeile mit Status cancelled
      UI-->>P: Toast „Anfrage storniert“, Liste lädt neu
    end
  end
  Note over R: Demo-Modus: LocalVenueRepository ruft cancelBooking aus booking-status auf und speichert im localStorage (F-81)
```

**Legende / Lesehilfe:** Die Gruppe sieht jederzeit den Stand ihrer Anfragen. Stornieren geht vor Beginn des Termins, auch bei bestätigten Anfragen; die Stornobedingungen der Halle gelten. Ob die Gruppe von einer Entscheidung benachrichtigt wird, ist noch nicht gebaut (F-41). Die Datenbankregeln sind lokal geprüft, der Weg durch die Oberfläche im Supabase-Modus nicht.
