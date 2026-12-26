# Protokoll F-44

## 2026-12-26 · planner und tester (kleine Story, ein Agent, A-04)
- Auftrag: Renat Schentler, 26.12.2026, im Chat. Spec, Tests und Stubs angelegt (F-44 und F-45 gemeinsam).
- `npx vitest run src/components/legal src/components/auth/auth-form`: Tests 10 failed (10), wie gewollt rot. Versuche: 1.

## 2026-12-26 · coder
- Neu: `src/components/legal/*`, `src/lib/legal/contact.ts`, `src/app/impressum/page.tsx`, `src/app/datenschutz/page.tsx`.
  Geändert: `page-frame.tsx`/`.module.css`, `discover-screen.tsx`, `landing-footer.tsx`, `auth-form.tsx`.
- Entscheidung Fußzeile: Ein kleiner Baustein `LegalFooter` steht im Seitenrahmen (`page-frame`) unter jedem Inhalt und bei Entdecken samt
  Treffen-Details am Ende des Blatts, weil die Karte den Schirm füllt und ein schwebender Link Karte oder Tab-Leiste verdecken würde.
  Die Startseite behält ihre eigene Fußzeile und bekommt dort beide Links. Die Tab-Leiste bleibt unverändert.
- `make check` grün: Test Files 157 passed | 1 skipped (158), Tests 1629 passed | 2 skipped (1631). E2E ganze Suite: 358 passed, 2 skipped. Versuche: 1.
- Mensch muss selbst lesen: `src/lib/legal/contact.ts` ist leer; Personen, Anschrift und E-Mail trägt das Team ein.

## 2026-12-26 · tester und coder (Kontaktangaben, ein Agent, A-04)
- Teamentscheidung (Renat Schentler, im Chat): Personen Niklas, Renat, Julien, Paulo; Anschrift und E-Mail bewusst nicht genannt.
  Kontakt ist das öffentliche GitHub-Projekt. AK2 und AK4 angepasst.
- Tests zuerst: `npx vitest run src/components/legal`: 4 failed, 7 passed, wie gewollt rot. Versuche: 1.
- Geändert: `contact.ts` (neu `projectUrl`), `legal-contact-details.tsx`, `privacy-view.tsx` („Deine Rechte“: GitHub mit Hinweis auf öffentliche
  Tickets); `ExternalLink` in eigene Datei gezogen, weil ihn jetzt zwei Dateien brauchen.
- Lint und Typprüfung grün, Vitest: Test Files 158 passed | 1 skipped (159), Tests 1634 passed | 2 skipped (1636).
  E2E `f-44-f-45-rechtliches.spec.ts`: 34 passed (Port 3085, Dev-Server mit `--webpack`).
- Offen: Umfang für ein Hochschulprojekt mit der Hochschule klären, nicht rechtlich geprüft. Datenschutztext (F-45) liest noch ein Mensch.
