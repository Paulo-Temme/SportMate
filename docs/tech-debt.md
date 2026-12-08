# Technische Schulden

Was bewusst aufgeschoben wurde. Der Orchestrator trägt ein, was der reviewer meldet.
Vor jedem neuen Epic durchsehen und entscheiden, was zuerst abgebaut wird.

| Datum | Story | Was | Warum aufgeschoben | Folge, wenn es bleibt | Status |
| --- | --- | --- | --- | --- | --- |
| 2026-12-07 | F-37 | Texte „bis X Personen“ und „Betrieben von …“ doppelt in `venue-result-list.tsx` und `venue-detail-view.tsx`, schon leicht verschieden (REV-02) | Story-Umfang klein halten | Texte laufen weiter auseinander | offen |
| 2026-12-07 | F-37 | `venue-result-list.tsx` hat vier Aufgaben; Hook `useCloseOnOutside` gehört nach `src/hooks/` (REV-03) | Story-Umfang klein halten | Datei wird schwer lesbar | offen |
| 2026-12-07 | F-37 | Q3 (360 px mit offenem Kalender) ohne Test im Repo, nur Probe des reviewers bestanden (REV-07) | zusammen mit F-37 AK6 testen | Rückschritt bei schmalen Handys fällt nicht auf | offen |
| 2026-12-07 | F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 | Supabase-Integrationstests für den Buchungspilot (RLS, RPCs, Exclusion-Constraint) fehlen; nur manuelle Testfälle | Migration 0003 noch nicht angewendet (Orchestrator) | Rechte- und Konfliktschutz in der echten DB ungeprüft | offen |
| 2026-12-08 | F-39 | REV-06: `venue-location-canvas.tsx` hat keinen Test (0 % Abdeckung); der Rückfall auf „Karte offline“ bei Kartenfehler (Zweig `failed` in `venue-location-map.tsx`) ist nur per Code geprüft. Gilt ebenso für `preview-map-canvas.tsx` (gleiches Muster) | Karte braucht WebGL, nur im Browser prüfbar; gemeinsam mit der Landing-Karte angehen | Fehler im Kartenaufbau oder Aufräumen fallen nicht auf | offen |
| 2026-12-08 | F-39 | M1: Mausrad über dem Kartenausschnitt (scrollt die Seite?) von keinem Menschen geprüft; Karte ist mit `interactive: false` erzeugt, Rest von M1 bestanden | Handprüfung nur durch einen Menschen möglich | Mausrad könnte die Karte statt der Seite bewegen | offen |
| 2026-12-07 | F-43 | `src/lib/events/failure-message.ts` importiert `VenueError` aus `src/lib/venues` (gegenseitige Modulabhängigkeit der Kernlogik) | einfachste Lösung für einheitliche Fehlermeldungen | Kopplung events ↔ venues; besser: gemeinsamer Fehlertyp in eigenem Modul | offen |
| 2026-12-07 | F-43 | Gruppen-Marker sagt „Treffen“ auch im Bereich „Hallen“; Zeitfenster gleicher Tage nicht zusammengefasst | Darstellung, kein Fehlverhalten | kleine Unschärfe in der Oberfläche | offen |
| 2026-12-07 | F-49 | Raster: Kreuzmuster „geschlossen“ wirkt lauter als die Streifen „belegt“ (ca. 1,2:1), Muster verspringt an der Halbstunden-Grenze (REV-15); Liste ohne Abstand zum Raster (REV-17) | Hinweise aus der Nachprüfung, kein Fehlverhalten | optische Unruhe | offen |
| 2026-12-07 | F-49 | Leertext „Keine Anfragen in diesen 7 Tagen“ nur als Konstante getestet (REV-16); Sortierung der Anfragenliste per Textvergleich von `startsAt` (REV-18); ungültige Uhrzeit wird still zu 00:00 (REV-10) | einfachste Lösung, alle Zeitstempel im selben Format | Fehler bei anderem Zeitformat fällt nicht auf | offen |
| 2026-12-08 | F-33 | `BookingRequestInput` trägt weiter `responsibleName`/`contact`, die Repositories ersetzen sie (REV-07); Migration 0005 nur aus dem Code geprüft; Betreiberin kann `requester_id` per API lesen (aus 0003, Sicherheitsprüfung H1) | kleinste Änderung vor P6 | Eingabetyp wirkt, als ließe sich die Person wählen; Konto-Kennung für Betreiberin über die API sichtbar | offen |
| 2026-12-08 | F-43 | Migration 0004 nur aus dem Code geprüft (kein Postgres in der Sitzung); Unterschiede `btrim`/`trim` und Zeichenzählung TS gegen PG (Sicherheitsprüfung H2–H4); Ausstattung wird vor der Rollenprüfung aufbereitet | Testfall M3 von Hand; DB ist höchstens strenger als die App | Abweichung erst beim Anwenden sichtbar | offen |
| 2026-12-07 | F-33 | Betreiberin sieht auf eigener Halle das Anfrageformular | nicht in der Spec geregelt | Selbstanfrage möglich, ohne Schaden | offen |
