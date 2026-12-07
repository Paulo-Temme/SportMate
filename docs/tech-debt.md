# Technische Schulden

Was bewusst aufgeschoben wurde. Der Orchestrator trägt ein, was der reviewer meldet.
Vor jedem neuen Epic durchsehen und entscheiden, was zuerst abgebaut wird.

| Datum | Story | Was | Warum aufgeschoben | Folge, wenn es bleibt | Status |
| --- | --- | --- | --- | --- | --- |
| 2026-12-07 | F-33–F-38 | Supabase-Integrationstests für den Buchungspilot (RLS, RPCs, Exclusion-Constraint) fehlen; nur manuelle Testfälle | Migration 0003 noch nicht angewendet (Orchestrator) | Rechte- und Konfliktschutz in der echten DB ungeprüft | offen |
| 2026-12-07 | F-36 | `src/lib/events/failure-message.ts` importiert `VenueError` aus `src/lib/venues` (gegenseitige Modulabhängigkeit der Kernlogik) | einfachste Lösung für einheitliche Fehlermeldungen | Kopplung events ↔ venues; besser: gemeinsamer Fehlertyp in eigenem Modul | offen |
| 2026-12-07 | F-36 | Gruppen-Marker sagt „Treffen“ auch im Bereich „Hallen“; Zeitfenster gleicher Tage nicht zusammengefasst | Darstellung, kein Fehlverhalten | kleine Unschärfe in der Oberfläche | offen |
| 2026-12-07 | F-33 | Betreiberin sieht auf eigener Halle das Anfrageformular | nicht in der Spec geregelt | Selbstanfrage möglich, ohne Schaden | offen |
