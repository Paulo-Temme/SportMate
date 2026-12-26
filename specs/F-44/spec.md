# F-44: Impressum

Epic: E-9 Vertrauen, Recht und Bedienbarkeit · Priorität: hoch (Must) · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-26 von Renat Schentler (beauftragt im Chat); Wortlaut noch vom Team zu lesen

## Story
Als Besucherin möchte ich ein Impressum finden, damit ich weiß, wer hinter SportMate steht und wie ich das Team erreiche.

## Herkunft
Quelle: rechtliche Vorgabe zur Anbieterkennzeichnung öffentlich erreichbarer Websites (`docs/backlog.md`, F-44).
Stakeholder: Besucherinnen und Besucher, Entwicklungsteam.
Begründung: Die App ist öffentlich erreichbar; Besucher sollen das Team erreichen können.

## Szenario
Eine Besucherin öffnet die Karte, scrollt ans Ende der Trefferliste und wählt „Impressum“. Ohne Anmeldung liest sie, wer verantwortlich ist.

## Akzeptanzkriterien (funktional)
- AK1 (Integration, E2E): Gegeben eine beliebige Seite. Wenn in der Fußzeile „Impressum“ gewählt wird, dann öffnet sich `/impressum`.
- AK2 (Integration): Gegeben `/impressum` mit gesetzten Angaben. Wenn sie angezeigt wird, dann nennt sie Projekt, Hochschule, Lehrveranstaltung und die verantwortlichen Personen mit Anschrift und Kontakt-E-Mail.
- AK3 (E2E): Gegeben eine nicht angemeldete Person im Demo-Modus. Wenn sie `/impressum` öffnet, dann ist die Seite ohne Anmeldung lesbar.
- AK4 (Integration, Fehlerfall): Gegeben leere Angaben (heutiger Stand). Wenn `/impressum` angezeigt wird, dann steht bei Personen, Anschrift und E-Mail sichtbar „Angabe folgt vom Team“, ohne Link.

## Qualitätsanforderungen
- Q1: Kein waagerechtes Scrollen bei 375 px; genau eine Überschrift der Ebene 1.

## Randbedingungen
- Personen, Anschrift und E-Mail trägt nur das Team ein, an genau einer Stelle: `src/lib/legal/contact.ts`. Nichts davon wird erfunden oder abgeleitet.

## Nicht enthalten
- Rechtliche Prüfung des Umfangs (mit der Hochschule zu klären), englische Fassung.

## Entwurf
- `src/lib/legal/contact.ts`: `LegalContact`, `legalContact` (leer), `missingContactText`.
- `src/components/legal/`: `ImprintView({ contact? })`, `LegalContactDetails({ contact })`, `LegalFooter()`, gemeinsamer Stil.
- `src/app/impressum/page.tsx`; Fußzeile in `page-frame.tsx`, `discover-screen.tsx`, `landing-footer.tsx`.
- Datenmodell: keine Änderung.

## Oberfläche
Statischer Text, keine Lade- oder Fehlerzustände. Links mit Tastatur erreichbar, mindestens 44 px hoch.

## Offene Fragen
- Wer ist verantwortlich, welche Anschrift und welche E-Mail werden genannt? (Team)
- Welcher Umfang gilt für ein Hochschulprojekt? (Hochschule)

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Integration, E2E | `F-44 AK1: …` | `src/components/legal/legal-pages.test.tsx`, `e2e/f-44-f-45-rechtliches.spec.ts` |
| AK2, AK4 | Integration | `F-44 AKn: …` | `src/components/legal/legal-pages.test.tsx` |
| AK3, Q1 | E2E | `F-44 AK3: …` | `e2e/f-44-f-45-rechtliches.spec.ts` |
