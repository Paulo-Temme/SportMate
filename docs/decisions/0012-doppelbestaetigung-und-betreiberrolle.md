# ADR-0012: Doppelbestätigung per Exclusion-Constraint, Betreiberrolle als Profilmerkmal

Status: angenommen (Renat Schentler, 26.12.2026) · Datum: 2026-12-07 · Rolle: architect (im Auftrag des Orchestrators)

> Hinweis (07.12.2026): Die Story-IDs in dieser Notiz sind die des Pilots vor dem ID-Abgleich. Zuordnung alt → neu siehe
> [ADR-0013](0013-id-abgleich-hallenpilot.md) (u. a. F-36 → F-42/F-43, F-37 → F-49, F-38 → F-50, F-35 AK5 → F-40 AK2).

## Kontext
F-35 verlangt NFR-6: „Eine Hallenzeit darf nie zweimal den Status Bestätigt haben.“ Wie bei der Teilnahme (ADR-0006)
können zwei Bestätigungen gleichzeitig ankommen (zwei Browser-Tabs des Betreibers). Außerdem braucht F-36 eine Rolle
„Betreiber“, die Personen selbst im Profil wählen. Supabase ist die Sicherheitsgrenze (ADR-0007).

## Entscheidung
1. **Konfliktschutz in drei Netzen:**
   - Kernlogik `src/lib/venues/booking-conflict.ts` prüft Überlappung (halboffene Intervalle `[Beginn, Ende)`) für die
     Bedienung und den Demo-Modus.
   - RPC `decide_booking_request` sperrt die Hallenzeile (`select … for update`) und prüft vor dem Bestätigen auf
     überlappende bestätigte Buchungen (`BOOKING_CONFLICT`).
   - Exclusion-Constraint `booking_requests_no_double_confirmation`
     `exclude using gist (venue_id with =, tstzrange(starts_at, ends_at, '[)') with &&) where (status = 'confirmed')`
     (Erweiterung `btree_gist`) verhindert eine Doppelbestätigung auch bei Codefehlern oder direktem SQL.
   - Angefragte Zeiten dürfen sich überlappen: Eine Anfrage ist keine Buchung (FB-24); der Betreiber wählt aus.
2. **Betreiberrolle:** Spalte `profiles.is_operator boolean default false`, ~~setzbar nur über RPC `set_operator_role`~~.
   Geändert am 07.12.2026 (ADR-0013, F-42 AK4): keine Selbstvergabe; die RPC entfällt, die Rolle setzt nur das
   Projektteam per SQL. Der Demo-Modus hat stattdessen den gekennzeichneten Umschalter „Demo: als Betreiber ansehen“.
   Eigentum an einer Halle steht in `venues.operator_id`. Rechte hängen am Eigentum, die Rolle schaltet nur das Anlegen frei.
3. **Kein eigener Datenschutz-Endpunkt nötig:** Eine Anfrage enthält als Personendaten nur Name und Kontakt der
   verantwortlichen Person (NFR-7). Betreiber lesen Anfragen zu eigenen Hallen per RLS; die Oberfläche zeigt ihnen die
   Sicht `OperatorRequestView` ohne Konto-Kennung. Die öffentliche Belegung liefert `list_venue_occupancy` nur als Zeitspannen.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |
| Nur Trigger statt Exclusion-Constraint | keine Erweiterung nötig | Trigger ohne Sperre ist bei Nebenläufigkeit nicht sicher; Constraint ist deklarativ und prüfbar |
| Nur Zeilensperre in der RPC | wie ADR-0006 | kein zweites Netz bei direktem SQL oder späteren RPCs |
| Feste Zeitraster (Slots als Zeilen) statt Zeitspannen | Konflikt = Primärschlüssel | Öffnungszeiten je Halle verschieden; viele Zeilen; Betreiberin will keinen zweiten Kalender pflegen (FB-28) |
| Rolle über Supabase-Auth-Metadaten | keine Spalte | `user_metadata` ist durch Nutzende selbst änderbar und in RLS umständlich; Profilspalte ist sichtbar und per RPC geschützt |
| Getrennte Tabelle `operators` | strengere Trennung | eine Spalte genügt für den Piloten (einfachste Lösung) |

## Konsequenzen
- Erweiterung `btree_gist` muss im Supabase-Projekt verfügbar sein (Standard bei Supabase; beim Anwenden prüfen).
- Fachregeln liegen doppelt in TS und SQL (wie ADR-0006, ADR-0009); Meldungstexte stehen einmal in `src/lib/venues`.
- `is_operator` ist öffentlich lesbar (Profile sind öffentlich), enthält aber keine Kontaktdaten.
- Neu prüfen, wenn reale Betreiber mitmachen (z. B. mehrere Personen je Halle, E-Mail-Benachrichtigung).

Quelle: PostgreSQL-Dokumentation, „Range Types“ (Beispiel Raumbuchung mit `btree_gist`), <https://www.postgresql.org/docs/current/rangetypes.html> (geprüft am 26.12.2026).
