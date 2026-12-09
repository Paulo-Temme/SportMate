# Sicherheitsprüfung F-33

## Fassung 2 (08.12.2026, security-reviewer)

Geprüft: `git diff 711470c..71532b2` (Branch `feature/F-33-anfrage-ohne-sportart`), dazu `supabase/migrations/0001`, `0003`, `0005`,
`docs/architecture.md` (Sicherheitskonzept, Erweiterung E-8), Spec AK3, AK7–AK10, NFR-7. Keine Datenbank verfügbar: alle Aussagen
zur Migration sind aus dem Code abgeleitet, M3 und die Testfälle unten sind offen.

### Übersicht S1–S7

| Punkt | Ergebnis | Begründung |
| --- | --- | --- |
| S1 Row Level Security | ok | RLS und Policy `booking_requests_select_involved` (0003:281–292) unverändert: Anfragende sehen eigene Zeilen, Betreiberin nur Anfragen zu eigenen Hallen. Kein INSERT/UPDATE-Recht auf der Tabelle; Schreiben nur per RPC. Neue `request_booking`: `revoke all … from public, anon, authenticated`, `grant execute … to authenticated` (0005:104–107). Alte Signatur mit `drop function` exakt entfernt (0005:22), keine zweite Überladung. |
| S2 Schlüssel | ok | Kein `service_role` und kein Secret im Diff. |
| S3 Eingaben | ok, Hinweis H3 | RPC prüft wie in 0003: Halle, Beginn in der Zukunft, Ende nach Beginn, Zeitfenster, Sportart nur wenn gesetzt und von der Halle angeboten, Kapazität, Häkchen. Constraint `booking_requests_sport_allowed` neu als `sport is null or sport in (…)` (0005:18–20), Längen-Constraints für Name (2–60) und Kontakt (5–120) bleiben. Name und Kontakt kommen nicht mehr vom Client. |
| S4 Ausgaben | Befund W1, H2 | Kein `dangerouslySetInnerHTML`; Name, Kontakt, Sportart werden als React-Text gerendert (`booking-request-form.tsx` `AccountValue`, `operator-requests.tsx:30`). Fehlerübersetzung für `CONTACT_MISSING` greift nicht (W1); Feldfehler zu Name/Kontakt haben kein sichtbares Feld mehr (H2). Keine internen Details in Meldungen. |
| S5 Gleichzeitigkeit | nicht betroffen | Anfrage legt nur eine Zeile an; Bestätigung (`decide_booking_request`, Exclusion-Constraint) unverändert. |
| S6 Personenbezogene Daten | ok mit Hinweis P1 | Weiterhin nur Name und Kontakt der verantwortlichen Person (NFR-7, AK3); `toOperatorRequestView` unverändert ohne `requesterId`. Neu: der Kontakt ist zwingend die Konto-E-Mail (P1). |
| S7 Sitzung | ok | `request_booking` nimmt die Identität nur aus `private.require_profile()` (= `auth.uid()`); lokal `requireViewer()` aus der Sitzung. |

### Prüfung der Migration 0005 im Einzelnen

- `security definer`, `set search_path = ''`, alle Objekte schemaqualifiziert (`public.venues`, `public.profiles`, `auth.users`,
  `private.require_profile`, `private.fits_opening_hours`): ok, wie 0003 und das Sicherheitskonzept verlangen.
- `v_user_id := private.require_profile()` steht im `declare` und läuft vor jeder anderen Anweisung: ohne Sitzung `AUTH_REQUIRED`,
  ohne Profil `PROFILE_MISSING`. ok.
- Lesen von `auth.users.email` im security-definer-Kontext (0005:76): angemessen. Die Abfrage ist fest auf `where id = v_user_id`
  begrenzt; es gibt keinen Parameter, mit dem eine aufrufende Person eine fremde Zeile wählen könnte. Die E-Mail verlässt die
  Funktion nur in der eigenen neu angelegten Zeile (Rückgabe an die aufrufende Person selbst) und in `booking_requests.contact`,
  das per RLS nur die Person selbst und die Betreiberin der angefragten Halle lesen. `auth` bleibt außerhalb der Data API.
  Voraussetzung: Eigentümer der Funktion ist die Migrationsrolle (`postgres`), die `auth.users` lesen darf – in M3 prüfen
  (Testfall N11).
- `CONTACT_MISSING` bei `email` NULL oder leer (0005:77–79), geworfen vor dem Insert: ok. Name aus `profiles.display_name`
  (Constraint 2–40, passt in 2–60). Ein E-Mail-Text über 120 Zeichen endet in `INVALID_INPUT` mit
  `booking_requests_contact_length` (kein Datenleck, siehe H2).
- Fehlercodes: alle aus 0003 unverändert, `SPORT_NOT_OFFERED` nur noch bei gesetzter Sportart, neu `CONTACT_MISSING`. Reihenfolge der
  Prüfungen wie 0003; `CONTACT_MISSING` kommt erst nach allen Eingabeprüfungen und verrät nichts über andere Konten.
- `p_sport text default null` steht als letzter Parameter: Aufrufe ohne `p_sport` lösen eindeutig auf. Aufrufe mit den alten
  Parametern `p_responsible_name`/`p_contact` finden keine Funktion mehr (PostgREST-Fehler, keine Zeile) – gewollt.
- Bestehende Zeilen haben alle eine Sportart, `drop not null` und der neue Check sind verträglich. Spätere Änderung der Konto-E-Mail
  oder des Anzeigenamens ändert gespeicherte Anfragen nicht (Momentaufnahme); Konto löschen kaskadiert über `requester_id`.

### Befunde

| Nr. | Datei:Zeile | Schweregrad | Befund | Empfehlung |
| --- | --- | --- | --- | --- |
| W1 | `src/lib/data/supabase-error-translation.ts:24` und `:132–148`, `supabase-venue-repository.ts:76` | sollte (wichtig) | `CONTACT_MISSING` wurde in `eventMessages` eingetragen. `request_booking`-Fehler laufen aber über `translateVenueError`, das nur `venueMessages` kennt. Folge: Konto ohne E-Mail bekommt „Das hat nicht geklappt. Bitte später erneut versuchen.“ statt der vorgesehenen Meldung. Zusätzlich verspricht der Text „ergänze sie im Profil“, was es nicht gibt (`profile-view.tsx:58` zeigt die E-Mail nur an). Im Supabase-Modus kann `AuthUser.email` `null` sein (`supabase-auth-gateway.ts:93`); dann besteht die Client-Prüfung dank des Demo-Platzhalters und erst der Server lehnt ab. Kein Sicherheitsloch (Server lehnt korrekt ab), aber fehlerhafte Fehlerübersetzung. | Eintrag nach `venueMessages` verschieben (oder dort ergänzen), Text ohne „im Profil“; Unit-Test `translateVenueError({ message: 'CONTACT_MISSING' })`. |
| P1 | `booking-request-form.tsx` `RequestFields` (Hinweis „Kommt aus deinem Konto. Der Betreiber erhält nur Name und Kontakt …“), `0005:76` | Hinweis | Die Konto-E-Mail wird jetzt zwingend an die Betreiberin der angefragten Halle weitergegeben; eine andere Adresse oder Telefonnummer ist nicht mehr wählbar (vorher war das Feld mit der Konto-E-Mail vorbelegt, aber änderbar). Bewertung: vertretbar für den Pilot. Die Weitergabe ist zweckgebunden (Betreiberin muss antworten können, es gibt keine Nachrichten in der App), auf eine Empfängerin begrenzt (RLS), und vor dem aktiven Absenden sieht die Person den genauen Wert neben „Kontakt“ zusammen mit dem Satz, dass der Betreiber Name und Kontakt erhält. Das ist eine ausreichende Information; eine ausdrückliche Einwilligung ist für die Anbahnung einer selbst gewünschten Buchung nicht nötig. Schwäche: „Kontakt“ ist abstrakt, und wer das nicht möchte, hat keine Alternative außer nicht anzufragen. | Text schärfen, z. B. „Der Betreiber dieser Halle sieht deinen Namen und deine E-Mail-Adresse, um dir zu antworten. Keine Daten weiterer Teilnehmender.“ Später (eigene Story) optional abweichenden Kontakt erlauben. Datenschutzhinweis der App um die Weitergabe an Hallenbetreiber ergänzen, falls es einen gibt. |
| H1 | `supabase/migrations/0003_venue_booking_pilot.sql:283–292` | Hinweis (bestand vorher, nicht durch den Diff entstanden) | Die Betreiberin darf per Data API alle Spalten ihrer Anfragen lesen, auch `requester_id`; nur die Oberfläche (`toOperatorRequestView`) blendet sie aus. Zusammen mit der jetzt festen Konto-E-Mail kann sie E-Mail und Profil-Kennung verknüpfen. Geringes Gewicht (Anzeigename ist ohnehin öffentlich). | Bei Gelegenheit Spaltenrechte oder eine Sicht/RPC für Betreiber ohne `requester_id` (eigene Story, Architektur). |
| H2 | `booking-request-form.tsx` `send` (setErrors) und `:125` | Hinweis | Fehler mit `field: 'responsibleName'` oder `'contact'` (Client-Prüfung oder Server-Constraint) werden in `errors` gesetzt, aber es gibt dafür kein Feld mehr: der Knopf tut scheinbar nichts. Auslöser z. B. eine Konto-E-Mail über 120 Zeichen (Registrierung begrenzt die Länge nicht). Kein Sicherheitsproblem. | Fehler ohne sichtbares Feld als Meldung unter „Kommt aus deinem Konto“ oder als Toast zeigen. |
| H3 | `src/lib/venues/booking-validation.ts:31–33` | Hinweis | `isValidContact` nimmt den Text „Demo-Konto ohne E-Mail“ für jede Person an. Unkritisch, weil der Kontakt nirgends mehr aus Nutzereingaben stammt: lokal überschreibt `local-venue-repository.ts:127` mit `resolveResponsiblePerson(viewer)`, im Supabase-Modus wird kein Kontakt gesendet und der Server liest die Konto-E-Mail. Einziger Effekt: siehe W1 (Client lässt Supabase-Konto ohne E-Mail durch). | Optional Platzhalter nur im lokalen Modus zulassen; sonst belassen. |
| H4 | `docs/architecture.md:679` (RPC-Tabelle), `:701` (Sequenz) | Hinweis | Architektur nennt noch die alte Signatur mit `p_responsible_name`, `p_contact` und Sportart als Pflicht. | Architekt aktualisiert Signatur, Fehlercode `CONTACT_MISSING` und Herkunft des Kontakts. |

Blockierende Befunde: keine.

### Negative Testfälle für den manuellen Test (Ergänzung zu M3)

Vorbedingung für alle: Supabase-Modus, Migrationen 0001–0005 und Seed angewendet; Konten Lea, Max (beide mit E-Mail, nicht Betreiber),
Nora (Betreiberin der Testhalle). Aufrufe per `supabase-js` bzw. REST mit dem JWT der genannten Person.

| Nr. | Vorbedingung | Schritte oder Abfrage | Erwartetes Ergebnis |
| --- | --- | --- | --- |
| N1 | ohne Anmeldung (anon key) | `rpc('request_booking', { p_venue_id: <Testhalle>, p_starts_at: <morgen 18:00>, p_ends_at: <morgen 20:00>, p_group_size: 10, p_rules_accepted: true })` | abgelehnt (`permission denied` bzw. `AUTH_REQUIRED`), keine Zeile |
| N2 | angemeldet als Lea | wie N1, zusätzlich `p_responsible_name: 'Max'`, `p_contact: 'max@example.org'` | Fehler „Funktion nicht gefunden“ (alte Signatur entfernt), keine Zeile |
| N3 | angemeldet als Lea | wie N1 ohne `p_sport` | Zeile mit `sport = NULL`, `responsible_name` = Leas Anzeigename, `contact` = Leas Konto-E-Mail; Rückgabe enthält nur Leas Daten |
| N4 | angemeldet als Lea | wie N1 mit `p_sport: 'Tischtennis'` (von der Halle nicht angeboten), dann `p_sport: 'Schach'` | jeweils `SPORT_NOT_OFFERED`, keine Zeile |
| N5 | angemeldet als Max | `from('booking_requests').select('*')` | nur Max' eigene Zeilen; Leas Zeile und Leas E-Mail nicht sichtbar |
| N6 | angemeldet als Nora | `from('booking_requests').select('*')`; Betreiberbereich „Anfragen“ öffnen | nur Anfragen zu Noras Hallen; Oberfläche zeigt nur Name und Kontakt, keine Sportart-Zeile bei `NULL`, keine Konto-Kennung (per API ist `requester_id` lesbar, siehe H1) |
| N7 | angemeldet als Max | `from('booking_requests').insert({...})` und `.update({ contact: 'x@y.de' })` auf eigene Zeile | `permission denied`, nichts geändert |
| N8 | angemeldet als Max | REST-Zugriff auf `auth.users` (z. B. `schema('auth').from('users').select('email')`) | nicht erreichbar (Schema nicht in der Data API) |
| N9 | Datenbank-Konsole | `insert into public.booking_requests (..., sport, ...) values (..., 'Schach', ...)` | Check-Verletzung `booking_requests_sport_allowed`; mit `sport = NULL` angenommen |
| N10 | Konto ohne E-Mail (z. B. Testkonto per SQL mit `email = NULL` oder Telefon-Anmeldung, falls aktiv) | als dieses Konto die Testhalle anfragen | `CONTACT_MISSING`; Oberfläche zeigt eine verständliche Meldung (derzeit allgemeine Meldung, W1), keine Zeile |
| N11 | Datenbank-Konsole | `select p.oid::regprocedure, p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) from pg_proc p where proname = 'request_booking'`; `select has_function_privilege('anon', 'public.request_booking(uuid,timestamptz,timestamptz,integer,boolean,text)', 'execute')` | genau eine Funktion, `prosecdef = true`, `proconfig = {search_path=""}`, Eigentümer `postgres`; `anon` ohne Ausführungsrecht; N3 läuft ohne „permission denied for table users“ |
| N12 | Lea mit Anzeigename `<img src=x onerror=alert(1)>` (lokal oder Supabase) | Formular öffnen, anfragen; Nora öffnet „Anfragen“ | Text wird wörtlich angezeigt, kein Skript läuft |
| N13 | Lea mit Konto-E-Mail länger als 120 Zeichen (nur falls Supabase Auth sie annimmt) | anfragen | Anfrage wird abgelehnt; erwartet ist eine sichtbare Meldung (derzeit keine, H2) |

### Urteil

Keine blockierenden Befunde. Die neue `request_booking` hält die Regeln des Sicherheitskonzepts ein (security definer, leerer
`search_path`, Identität nur aus `auth.uid()`, Rechte nur für `authenticated`), liest die Konto-E-Mail ausschließlich für die eigene
Zeile und macht Name und Kontakt für den Client unverfälschbar – ein Sicherheitsgewinn gegenüber 0003. Die Betreiberin sieht weiter nur
Name und Kontakt (NFR-7). Vor dem Zusammenführen sollte W1 behoben werden; P1 (Hinweistext schärfen) und H2 werden empfohlen.
Die Migration ist nicht gegen eine Datenbank gelaufen; M3 und N1–N13 sind offen.

Mensch muss diesen Code selbst lesen: `supabase/migrations/0005_booking_without_sport.sql` (vollständig, insbesondere Zeilen 18–22 und
75–79 sowie die Grants 104–107), `src/lib/data/supabase-error-translation.ts` (CONTACT_MISSING), `src/lib/data/local-venue-repository.ts`
(`requestBooking`), `src/lib/data/booking-row-mapping.ts` (`toRequestBookingParams`), `src/lib/venues/booking-validation.ts`
(`isValidContact`), `src/components/venues/booking-request-form.tsx` (Hinweistext, Fehleranzeige).

Freigabe
