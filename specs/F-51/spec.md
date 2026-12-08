# F-51: Eigene Sportart beim Erstellen eines Treffens

Epic: E-4 Treffen organisieren · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: #3
Status: freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`)
Nachtrag 08.12.2026 (Orchestrator): Migrationsnummer `0004` → `0007` (0004–0006 sind inzwischen durch F-43, F-33 und F-53 belegt);
AK7 wird manuell geprüft (M1), weil keine Test-Datenbank angebunden ist. Inhalt sonst unverändert.
**Besondere Vorsicht: Datenbankschema (Migration 0007) – menschliches Review nötig.**

## Story
Als Organisatorin möchte ich beim Erstellen eines Treffens eine eigene Sportart eingeben können, wenn meine Sportart nicht in der
Auswahl steht, damit ich auch dafür Mitspielende finde.

## Herkunft
Quelle: Annahme des Teams (Renat, 07.12.2026), nicht validiert; im Nutzertest P6/P7 prüfen.
Stakeholder: Organisatorinnen und Organisatoren seltener Sportarten.
Begründung: Die feste Liste mit 6 Sportarten schließt jede andere Sportart aus.

## Szenario
Tom will Padel spielen. Im Assistenten wählt er „Andere Sportart“, tippt „Padel“ und erstellt das Treffen. In Entdecken findet Lea es
über den Filterknopf „Weitere“; Liste, Karte und Detailseite zeigen „Padel“ mit einem neutralen Symbol.

## Akzeptanzkriterien (funktional)
- AK1 (E2E): Gegeben Schritt 1 des Assistenten. Wenn „Andere Sportart“ gewählt wird, dann erscheint das Feld „Deine Sportart“ mit Fokus, und keine der 6 festen Sportarten ist mehr ausgewählt.
- AK2 (Unit): Gegeben die Eingabe „ Padel “. Wenn das Treffen geprüft wird, dann ist die Sportart „Padel“ (Leerzeichen am Rand entfernt) und gültig.
- AK3 (Unit, Fehlerfall): Gegeben die Eingabe „P“ oder ein Text mit 31 Zeichen oder ein leeres Feld. Wenn „Weiter“ gewählt wird, dann erscheint am Feld „Bitte eine Sportart mit 2–30 Zeichen angeben.“ und Schritt 2 öffnet sich nicht.
- AK4 (Unit): Gegeben die Eingabe „volleyball“. Wenn das Treffen geprüft wird, dann wird daraus die feste Sportart „Volleyball“ (Groß- und Kleinschreibung egal), damit Filter und Symbol stimmen.
- AK5 (E2E): Gegeben ein Treffen mit der Sportart „Padel“. Wenn es in Liste, Karte und Detailseite erscheint, dann steht dort „Padel“ mit einem neutralen Sport-Symbol.
- AK6 (Unit + E2E): Gegeben Treffen mit „Padel“ und „Volleyball“. Wenn in Entdecken der Filterknopf „Weitere“ gewählt ist, dann erscheint nur „Padel“; ist „Volleyball“ gewählt, erscheint nur „Volleyball“.
- AK7 (manuell M1, Supabase): Gegeben Migration `0007`. Wenn ein Treffen mit „Padel“ gespeichert wird, dann nimmt die Datenbank es an; ein leerer Text oder mehr als 30 Zeichen werden abgelehnt.

## Qualitätsanforderungen
- Q1 Bedienbarkeit: „Andere Sportart“ ist eine Auswahl wie die übrigen Sportarten (≥ 44 px; Schritt 1 nutzt eine Radiogruppe, darum
  `role="radio"` statt `aria-pressed` – Nachtrag 08.12.2026 nach Hinweis des testers), das Feld hat ein sichtbares Label.

## Randbedingungen
- Hallen (`venues.sports`) und Hallenanfragen (`booking_requests.sport`) behalten die 6 festen Sportarten.
- Filterlink `/entdecken?sport=…` (F-31) bleibt für die 6 festen Sportarten.

## Nicht enthalten
- Eigene Sportart für Hallen oder Hallenanfragen. Vorschläge aus bereits verwendeten eigenen Sportarten.

## Entwurf
Betroffene Bausteine: Kernlogik `lib/events` (Modell, Prüfung, Suche), Datenzugriff (Supabase-Zeilen), Oberfläche (Assistent Schritt 1,
Sport-Chips in Entdecken, Sport-Symbol).
Neue oder geänderte Dateien: `src/lib/events/event-model.ts` (Typ `EventSport = Sport | string`, Konstanten `customSportLimits`),
`src/lib/events/event-validation.ts`, `src/lib/events/event-search.ts` (Filter „Weitere“), `src/components/create-event/step-basics.tsx`,
`src/components/discover/sport-chips.tsx`, Sport-Symbol mit neutralem Ersatz, `supabase/migrations/0007_custom_sport.sql`.
Öffentliche Funktionen: `normalizeSport(value: string): string` – entfernt Leerzeichen, ordnet Schreibweisen der festen Sportarten zu;
`isFixedSport(value: string): value is Sport`.
Änderungen am Datenmodell: **Besondere Vorsicht (Datenbankschema).** Migration `0007`: Constraint `events_sport_allowed` wird ersetzt durch
`char_length(btrim(sport)) between 2 and 30`. `create_event` prüft die Sportart nicht zusätzlich (prüfen). Mensch liest die Migration.
Architektur (architect, lesend): keine neue Abhängigkeit; Datenmodell ändert sich (Abschnitt Datenmodell in `docs/architecture.md`
und ER-Diagramm nachziehen), keine ADR nötig.

## Oberfläche
Schritt 1: Kachel „Andere Sportart“ nach den 6 Sportarten; bei Wahl Feld „Deine Sportart“ mit Fehlerzustand. Entdecken: Chip „Weitere“.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7 | Supabase-Modus, Migration 0007 angewendet | Treffen mit „Padel“ erstellen | gespeichert, in Entdecken unter „Weitere“ | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | E2E | F-51 AK1: „Andere Sportart“ zeigt das Feld „Deine Sportart“ mit Fokus und wählt keine feste Sportart | `e2e/f-51-eigene-sportart.spec.ts` |
| AK2 | Unit | F-51 AK2: entfernt Leerzeichen am Rand; akzeptiert „ Padel “; speichert „Padel“ | `src/lib/events/sport-name.test.ts`, `src/lib/events/event-creation.test.ts` |
| AK3 | Unit | F-51 AK3: „P“, ` P `, 31 Zeichen, leer, nur Leerzeichen → „Bitte eine Sportart mit 2–30 Zeichen angeben.“ am Feld `sport`; 2 und 30 Zeichen gültig | `src/lib/events/event-creation.test.ts` |
| AK3 | E2E | F-51 AK3: „P“ wird am Feld gemeldet, Schritt 2 öffnet sich nicht | `e2e/f-51-eigene-sportart.spec.ts` |
| AK4 | Unit | F-51 AK4: „volleyball“, „fußball“ usw. → feste Schreibweise, auch beim Speichern | `src/lib/events/sport-name.test.ts`, `src/lib/events/event-creation.test.ts` |
| AK5 | Komponente | F-51 AK5: eigene Sportart → `data-sport-icon="neutral"`, feste → `data-sport-icon="<Sportart>"` | `src/components/event/sport-icon.test.tsx` |
| AK5 | E2E | F-51 AK5: „Padel“ in Detailseite, Liste und Karte mit neutralem Symbol | `e2e/f-51-eigene-sportart.spec.ts` |
| AK6 | Unit | F-51 AK6: „Weitere“ nur eigene; „Volleyball“ nur Volleyball; beide zusammen ODER | `src/lib/events/event-search.test.ts` |
| AK6 | E2E | F-51 AK5/AK6: Chip „Weitere“ zeigt Padel, „Volleyball“ nicht | `e2e/f-51-eigene-sportart.spec.ts` |
| AK2/AK4 | Unit | F-51 AK2/AK4 (REV-01): `p_sport` „Padel“ bzw. „Volleyball“ (Schutztest) | `src/lib/data/event-row-mapping.test.ts` |
| AK4 | Unit | F-51 AK4 (REV-02): „Fussball“, „FUSSBALL“, „fussball“ → „Fußball“ | `src/lib/events/sport-name.test.ts` |
| AK3 | Unit | F-51 AK3 (REV-03): „🏓“ ungültig, „🏓🏓“ gültig, 30 Emoji gültig, 31 ungültig | `src/lib/events/event-creation.test.ts` |
| AK1 | Komponente | F-51 AK1 (REV-04): getippter Name bleibt nach Wechsel auf feste Sportart und zurück erhalten | `src/components/create-event/step-fields.test.tsx` |
| AK3 | Komponente | F-51 AK3 (REV-05): Hinweis „2–30 Zeichen“ per `aria-describedby` am Feld „Deine Sportart“ | `src/components/create-event/step-fields.test.tsx` |
| AK1 | E2E | F-51 AK1 (REV-06): „Weiter“, „Zurück“ → „Andere Sportart“ gewählt, Feld „Padel“ | `e2e/f-51-eigene-sportart.spec.ts` |
| AK3 | Unit | F-51 AK3 (SEC-06): `events_sport_allowed` → Feld `sport`, Sportart-Meldung (Schutztest) | `src/lib/data/supabase-error-translation.test.ts` |
| AK7 | manuell | M1 (siehe oben) | – |

Festlegungen des testers (Spec lässt sie offen):
- Symbol-Kennzeichnung: das SVG von `SportIcon` trägt `data-sport-icon="neutral"` (eigene Sportart) bzw. `data-sport-icon="<Sportart>"` (feste).
- Schritt 1 nutzt Radio-Chips (`ChoiceChips`, F-17). „Andere Sportart“ ist daher ein Radio-Button im selben Muster; die Tests suchen `getByRole('radio', { name: 'Andere Sportart' })`, nicht eine Schaltfläche mit `aria-pressed` (Q1 sinngemäß: ≥ 44 px, sichtbares Label). Das Eingabefeld hat das Label „Deine Sportart“, Fehlerzustand `aria-invalid="true"`.
- Fehlermeldung für `sport` ersetzt „Bitte eine gültige Sportart wählen.“ (auch `describeFieldRule('sport')`).
- Der alte Testfall `{ sport: 'Hockey' }` ist ungültig in `event-creation.test.ts` widerspricht der Story (jede Sportart mit 2–30 Zeichen ist gültig) und wurde auf `{ sport: '' }` umgestellt.

## Änderungen
- 08.12.2026 (Orchestrator, nach Review und Sicherheitsprüfung):
  - AK3 präzisiert: Gezählt werden Zeichen (Unicode-Codepoints) wie in der Datenbank (`char_length`), nicht UTF-16-Einheiten;
    „🏓“ allein ist zu kurz, „🏓🏓“ gültig (REV-03).
  - AK4 erweitert: „ss“ gilt beim Abgleich mit festen Sportarten wie „ß“ („Fussball“, „FUSSBALL“ → „Fußball“) (REV-02).
  - Oberfläche: Das Feld „Deine Sportart“ zeigt den Hinweis „2–30 Zeichen“ (REV-05); ein eingetippter Name bleibt erhalten,
    wenn kurz eine feste Sportart gewählt und zurück zu „Andere Sportart“ gewechselt wird (REV-04); zurück zu Schritt 1
    behält die eigene Sportart (REV-06, Test).
  - AK7 präzisiert: Die Datenbank nimmt nur getrimmte Werte an (`sport = btrim(sport)` und 2–30 Zeichen, SEC-01).
- 08.12.2026 (Orchestrator): Der bestehende Test in `event-creation.test.ts`, der „Hockey“ als ungültige Sportart erwartete, widerspricht
  dieser Story; er prüft jetzt eine leere Sportart (Absicht „ungültige Sportart wird abgelehnt“ bleibt). Bestätigt vom Orchestrator.
