# F-42: Betreiberzugang mit eigener Rolle

Epic: E-8 Hallen anbieten und Anfragen bearbeiten, Teilziel 8.1 · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: offen
Status: Entwurf. Story und AKs aus `docs/backlog.md` (Gliederung vom 06.12.2026, Freigabe im Teamcall offen). Beim
ID-Abgleich (07.12.2026, ADR-0013) wird die gebaute Betreiberrolle aus dem Hallenpilot (vorher F-36 AK1) zugeordnet. AK4
wird dabei korrigiert: Die Selbstvergabe der Rolle (RPC `set_operator_role`, Schalter im Profil) entfällt.

## Story
Als Hallenbetreiberin möchte ich mich mit einem Betreiberkonto anmelden und nur meine eigenen Hallen und Anfragen sehen,
damit fremde Anfragen und Daten geschützt bleiben.

## Herkunft
Quelle: Z4; DR-5.2.2, NFR-7; FB-26; Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Hallen und
Betreiber sind gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28). Besondere Vorsicht: Rechte (RLS).
Stakeholder: Hallenbetreiber, Gruppenverantwortliche.

## Szenario
Nora (Demo-Betreiberin) meldet sich an, öffnet im Profil „Betreiberbereich“ und sieht ihre beiden Testhallen und deren
Anfragen. Sam ohne Rolle öffnet `/betreiber` direkt und sieht „Kein Zugriff“.

## Akzeptanzkriterien (funktional)
- AK1 (Unit + Integration): Gegeben ein Konto `betrieb@example.org` mit Betreiberrolle für „Halle Demo Nord“. Wenn es sich anmeldet, dann erscheint der Menüpunkt „Mein Betrieb“ mit „Halle Demo Nord“ und ihren offenen Anfragen. Umsetzung: teilweise; Demo-Betreiberin „Nora“ statt `betrieb@example.org`; Einstieg „Betreiberbereich“ im Profil statt Menüpunkt „Mein Betrieb“; Route `/betreiber`.
- AK2 (Unit + E2E): Gegeben ein Konto ohne Betreiberrolle. Wenn es `/betrieb` direkt öffnet, dann erscheint „Kein Zugriff“ und keine Betreiberdaten. Umsetzung: erfüllt unter `/betreiber`; Text „Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.“, kein Abschnitt „Deine Hallen“; dieselbe Meldung beim Speichern einer Halle ohne Rolle (`NOT_OPERATOR_ROLE`).
- AK3 (manuell, Datenbank): Gegeben der Betreiber von „Halle Demo Süd“. Wenn er per Datenbankaufruf die Anfragen von „Halle Demo Nord“ lesen will, dann lehnt die RLS-Regel ab (Integrationstest). Umsetzung: RLS-Policy `booking_requests_select_involved` (Migration `0003`); nur manueller Testfall M1, noch nicht ausgeführt.
- AK4 (Unit + Integration + E2E): Gegeben das Registrierformular. Wenn sich jemand registriert, dann gibt es keine Möglichkeit, sich selbst die Betreiberrolle zu geben; sie wird nur vom Team in der Datenbank vergeben. Umsetzung: seit dem Abgleich erfüllt. Supabase-Modus: keine RPC zum Setzen der Rolle, `profiles.is_operator` nicht per `update` änderbar, `SupabaseVenueRepository` hat keinen Umschalter. Demo-Modus (nur lokal, ohne Konten): gekennzeichneter Umschalter „Demo: als Betreiber ansehen“ im Profil.
- AK5 (Unit + E2E): Gegeben eine Anfrage mit 10 Personen. Wenn der Betreiber sie öffnet, dann sieht er Name und Kontakt der verantwortlichen Person, Sportart, Gruppengröße und Zeit, aber keine Daten weiterer Personen. Umsetzung: erfüllt, Tests unter F-33 AK3 (`OperatorRequestView`).

## Qualitätsanforderungen
- Q2 (E2E): Betreiberbereich ohne seitliches Scrollen auf 390 px (Test `F-43 Q2`).

## Randbedingungen
- Rolle: Spalte `profiles.is_operator` (Migration `0003`). Vergabe nur durch das Team per SQL, z. B. `update public.profiles set is_operator = true where id = '<Konto-ID>';` (siehe `supabase/seed.sql`).

## Nicht enthalten
- Eigenes Betreiber-Registrierformular, Verwaltung von Rollen in der App.

## Entwurf
`VenueRepository.isOperator()`; optional `setDemoOperatorRole(enabled)` nur in `LocalVenueRepository`. Oberfläche:
`src/components/venues/operator-role-section.tsx`, `src/components/venues/operator-dashboard.tsx`.

## Oberfläche
Profil, Abschnitt „Hallen“: im Demo-Modus Umschalter „Demo: als Betreiber ansehen“; im Supabase-Modus der Hinweis, dass das
Projektteam die Rolle vergibt. Mit Rolle: Link „Betreiberbereich“.

## Offene Fragen
- Menüpunkt „Mein Betrieb“ und Route `/betrieb` wie im Backlog oder Einstieg über das Profil beibehalten? (Team)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK3 | Supabase-Modus, Migration 0003, zwei Betreiberkonten mit je einer Halle, Anfrage für Halle von Konto A | mit Token von Konto B `select * from booking_requests` | keine Zeile der Halle von Konto A | offen |
| M2 | AK4 | Supabase-Modus, Migration 0003, Konto ohne Rolle | mit Token des Kontos `update profiles set is_operator = true where id = auth.uid()` | Fehler (keine Rechte), Spalte unverändert | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, Integration | `F-42 AK1: …` (Nora hat die Rolle, liest Rolle aus dem Profil, eigene Hallen) | `src/lib/data/local-venue-repository.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts` |
| AK2 | Unit, E2E | `F-42 AK2: …` | `src/lib/data/local-venue-repository.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK3 | manuell | M1 | – |
| AK4 | Unit, Integration, E2E, manuell | `F-42 AK4: …` (Demo-Umschalter, keine Rollen-RPC, Migrationen ohne Selbstvergabe), M2 | `src/lib/data/local-venue-repository.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `tests/integration/migration-operator-role.int.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK5 | Unit | siehe `F-33 AK3: …` | `src/lib/venues/booking-request.test.ts` |

## Änderungen
- 07.12.2026 (ID-Abgleich, ADR-0013): Spec angelegt; Testnamen F-36 AK1 → F-42 AK1/AK2/AK4. AK4 korrigiert: Tests zuerst (Demo-Umschalter, keine Selbstvergabe), danach Code und Migration.
