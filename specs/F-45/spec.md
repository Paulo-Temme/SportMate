# F-45: Datenschutzerklärung

Epic: E-9 Vertrauen, Recht und Bedienbarkeit · Priorität: hoch (Must) · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-26 von Renat Schentler (beauftragt im Chat); Wortlaut noch vom Team zu lesen
Hängt ab von: F-44 (Kontaktangaben, Fußzeile)

> **Besondere Vorsicht: Datenschutz.** Der Text muss zum Code passen; ein Mensch liest ihn vor der Veröffentlichung.

## Story
Als Nutzer möchte ich nachlesen, welche Daten SportMate speichert und an wen sie gehen, damit ich entscheiden kann, ob ich ein Konto anlege.

## Herkunft
Quelle: C-1 (DSGVO), SM-R22, FB-14, FB-38; offener Punkt aus F-52 (Nominatim, ADR-0014).
Stakeholder: Nutzerinnen und Nutzer, Entwicklungsteam.
Begründung: Vor der Registrierung soll klar sein, was gespeichert wird.

## Szenario
Mia will sich registrieren. Über dem Knopf „Registrieren“ öffnet sie die Datenschutzerklärung und liest, dass die Halle bei einer Anfrage ihre E-Mail sieht.

## Akzeptanzkriterien (funktional)
- AK1 (Integration, E2E): Gegeben eine beliebige Seite. Wenn in der Fußzeile „Datenschutz“ gewählt wird, dann öffnet sich `/datenschutz`, auch ohne Anmeldung.
- AK2 (Integration): Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann nennt sie die gespeicherten Daten (E-Mail, Anzeigename, Profilangaben, erstellte Treffen, Teilnahmen, Hallenanfragen, Hallenbilder, Blockierungen, Meldungen mit Sperre ab 3 Meldungen), die Dienste Supabase, Vercel, OpenFreeMap, Nominatim (PLZ, Ort, Straße, IP-Adresse) und Stripe (nur Testmodus) sowie die Rechte. Weil es „Konto löschen“ (F-04) noch nicht gibt, steht dort, dass die Löschung über die Kontaktadresse angefragt wird.
- AK3 (Integration, E2E): Gegeben das Registrierformular. Wenn es angezeigt wird, dann steht vor „Registrieren“ ein Link zur Datenschutzerklärung; beim Anmelden steht er dort nicht.
- AK4 (Integration): Gegeben `/datenschutz`. Wenn sie angezeigt wird, dann erklärt sie, dass Suchorte nur für die aktuelle Suche verwendet und nicht gespeichert werden (SM-R22), der gewählte Treffpunkt eines Treffens aber schon.

## Qualitätsanforderungen
- Q1: Kein waagerechtes Scrollen bei 375 px; genau eine Überschrift der Ebene 1.

## Randbedingungen
- Nur Aussagen, die Code oder Migrationen belegen (Belege im Protokoll). Nichts über Serverstandort, Verträge oder feste Speicherfristen.

## Nicht enthalten
- „Konto löschen“ (F-04), Einwilligungs-Häkchen, rechtliche Prüfung.

## Entwurf
- `src/components/legal/privacy-view.tsx`: `PrivacyView({ contact? })`; `src/app/datenschutz/page.tsx`; Hinweis in `auth-form.tsx`.
- Datenmodell: keine Änderung.

## Oberfläche
Statischer Text mit Überschriften der Ebene 2.

## Offene Fragen
- Rechtsgrundlagen je Zweck, Speicherfristen, Auftragsverarbeitung, Serverstandort, zuständige Aufsichtsbehörde (Team mit der Hochschule).

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Integration, E2E | `F-45 AK1: …` | `src/components/legal/legal-pages.test.tsx`, `e2e/f-44-f-45-rechtliches.spec.ts` |
| AK2, AK4 | Integration | `F-45 AKn: …` | `src/components/legal/legal-pages.test.tsx` |
| AK3 | Integration, E2E | `F-45 AK3: …` | `src/components/auth/auth-form.test.tsx`, `e2e/f-44-f-45-rechtliches.spec.ts` |
