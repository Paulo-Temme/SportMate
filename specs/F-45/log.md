# Protokoll F-45

## 2026-12-26 · planner und tester (kleine Story, ein Agent, A-04)
- Auftrag: Renat Schentler, 26.12.2026, im Chat. Spec, Tests und Stubs angelegt (F-44 und F-45 gemeinsam).
- `npx vitest run src/components/legal src/components/auth/auth-form`: Tests 10 failed (10), wie gewollt rot. Versuche: 1.

## 2026-12-26 · coder
- Neu: `src/components/legal/privacy-view.tsx`, `src/app/datenschutz/page.tsx`; Hinweis mit Link in `auth-form.tsx`. Fußzeile siehe `specs/F-44/log.md`.
- Belege: Tabellen und Leserechte `supabase/migrations/0001`, `0003`, `0005` (Kontakt der Anfrage = E-Mail des Kontos), `0008`, `0009`, `0010`;
  Demo-Modus `data-services.ts` und `local-*.ts`; Ortssuche `nominatim-place-search.ts`; Stripe `stripe-settings.ts` (nur `sk_test_`),
  `stripe-handlers.ts`. Im Code gibt es keine Cookies, keine Analyse-Dienste und keine Standortabfrage.
- `make check` und E2E: siehe `specs/F-44/log.md`. Versuche: 1.
- Mensch muss selbst lesen: **Datenschutz** – ganzer Text in `privacy-view.tsx`. Offen: Rechtsgrundlagen, Speicherfristen, Auftragsverarbeitung,
  Serverstandort, Aufsichtsbehörde. Auffällig: `profiles.banned_at` ist über die Datenbank-Schnittstelle öffentlich lesbar (steht so im Text).
