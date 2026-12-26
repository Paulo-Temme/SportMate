# Entscheidungen (ADR)

Jede Entscheidung zwischen Alternativen bekommt eine Notiz. Format nach Michael Nygard,
"Documenting Architecture Decisions" (Blogbeitrag, 2011). Dateiname `NNNN-kurzname.md`.
Eine verworfene Entscheidung bleibt stehen und verweist auf ihre Nachfolgerin.

## Vorlage

```markdown
# ADR-NNNN: <Titel>

Status: vorgeschlagen | angenommen | ersetzt durch ADR-XXXX · Datum: JJJJ-MM-TT · Rolle: <wer>

## Kontext
Welches Problem, welche Kräfte, welche Randbedingungen.

## Entscheidung
Was wir tun.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |

## Konsequenzen
Positiv, negativ, was jetzt beachtet werden muss. Wann die Entscheidung neu geprüft wird.
```

## Übersicht

| Nr. | Titel | Status |
| --- | --- | --- |
| [0001](0001-modularer-monolith-nextjs.md) | Modularer Monolith mit Next.js (App Router) | angenommen |
| [0002](0002-supabase-statt-eigenem-backend.md) | Supabase statt eigenem Backend | angenommen |
| [0003](0003-repository-schnittstelle-und-demo-modus.md) | Repository-Schnittstelle und lokaler Demo-Modus | angenommen |
| [0004](0004-maplibre-openfreemap-statt-leaflet.md) | MapLibre GL + OpenFreeMap statt Leaflet-Rasterkarte | angenommen |
| [0005](0005-mobile-first-karte-und-bottom-sheet.md) | Mobile-first: Karte als Startbildschirm mit Bottom Sheet | angenommen |
| [0006](0006-atomare-teilnahme-per-postgres-funktion.md) | Atomare Teilnahme per Postgres-Funktion | angenommen |
| [0007](0007-datenzugriff-aus-dem-browser.md) | Datenzugriff direkt aus dem Browser (supabase-js + RLS) | angenommen |
| [0008](0008-seed-treffen-ohne-konto.md) | Seed-Treffen ohne Konto | angenommen |
| [0009](0009-filtern-in-der-kernlogik.md) | Suche und Filter in der Kernlogik statt in der Datenbank | angenommen |
| [0010](0010-demo-modus-im-arbeitsspeicher.md) | Demo-Modus hält Treffen nur im Arbeitsspeicher, Produktion nutzt Supabase | angenommen |
| [0011](0011-hochstufung-buchungspilot.md) | Hochstufung des Sportstätten-Buchungspilots (E-8) inklusive Betreiberseite | angenommen (Team 07.12.2026) |
| [0012](0012-doppelbestaetigung-und-betreiberrolle.md) | Doppelbestätigung per Exclusion-Constraint, Betreiberrolle als Profilmerkmal | angenommen |
| [0013](0013-id-abgleich-hallenpilot.md) | ID-Abgleich des Hallenpilots mit der Backlog-Gliederung E-7/E-8 | angenommen (Team 07.12.2026) |
| [0014](0014-ortssuche-ueber-nominatim.md) | Ortssuche über Nominatim | angenommen (Renat Schentler, 07.12.2026) |
| [0015](0015-stripe-server-routen.md) | Server-Routen für Stripe-Zahlungen im Testmodus | angenommen (Paulo, 09.12.2026, Specs F-64–F-71; seit 14.12.2026 in `develop`, nur Demo-Modus) |

Notizen 0001–0010 vom 23.11.2026, 0011–0013 vom 07.12.2026 (0011/0012 architect, 0013 ID-Abgleich beim Merge), 0014 vom 08.12.2026 (F-52), 0015 vom 09.12.2026 (architect, Stripe-Demo); 0001–0010 und 0012 angenommen, 0011 bestätigt am 26.12.2026 (Renat Schentler).
