# SportMate – Lauffähige Software: Zugang, Start und Installation

## 1. Gehostete Version (ohne Installation)

**<https://sportmate-gamma.vercel.app>** – im Browser öffnen, am besten auf dem Smartphone oder im mobilen Ansichtsmodus.
Die Version läuft auf Vercel; Konten und Treffen liegen in Supabase. Erreichbarkeit am 23.11.2026 geprüft (HTTP 200).

Kurzer Rundgang:

1. **Entdecken:** Karte mit Treffen in Flensburg, darunter das Bottom Sheet mit der Trefferliste. Sportart-Chip oder
   Suchleiste antippen, über „Filter“ Zeitraum, Niveau und Altersgruppe wählen.
2. **Details:** Ein Treffen antippen. Die Detailansicht zeigt Termin, Treffpunkt, Niveau, Alter, freie Plätze, Kosten,
   Mitbringen und Organisator; die Karte fliegt zum Treffpunkt.
3. **Mitmachen:** „Jetzt teilnehmen“ führt Gäste zur Anmeldung. Nach dem Registrieren (E-Mail, Passwort ab 8 Zeichen,
   Anzeigename) zurück zum Treffen und erneut „Jetzt teilnehmen“.
4. **Meine Treffen:** zeigt eigene und angemeldete Treffen; dort Teilnahme zurückziehen oder eigenes Treffen absagen.
5. **Erstellen:** Assistent in drei Schritten (Sportart und Titel – Ort auf der Karte und Zeit – Details).
6. **Hallenpilot (E-8, Testdaten):** In der gehosteten Version erst verfügbar, wenn die Migrationen `0003` bis `0007` auf der Live-Datenbank
   angewendet und der Code bereitgestellt ist. Am 08.12.2026 sind sie **nicht** angewendet; ob die
   Live-App den E-8-Code schon enthält, ist hier nicht geprüft (offen). Bis dahin den Hallenpilot im Demo-Modus ansehen
   (Abschnitt 2.2).

Hinweis: Treffen aus den Demodaten tragen in der Detailansicht die Marke „Beispieltreffen“. Bitte keine echten persönlichen Daten eingeben;
für Tests genügt eine Wegwerf-E-Mail-Adresse (E-Mail-Bestätigung ist für die Demo ausgeschaltet).

Screenshots (Stand 23.11.2026, `docs/testing/screenshots/`, aufgenommen im Rahmen von F-05):

<div class="screens">

| Entdecken (mobil) | Detailansicht (mobil) | Erstellen, Schritt 2 (mobil) |
| --- | --- | --- |
| ![Entdecken mobil](../docs/testing/screenshots/entdecken-mobil.png) | ![Detail mobil](../docs/testing/screenshots/detail-mobil.png) | ![Erstellen Schritt 2](../docs/testing/screenshots/erstellen-schritt-2-mobil.png) |

</div>

![Entdecken auf dem Desktop](../docs/testing/screenshots/entdecken-desktop.png)

<div class="pagebreak"></div>

## 2. Lokal starten

### 2.1 Voraussetzungen

- Git
- Node.js ab Version 22 und npm
- optional `make` (Windows: `winget install ezwinports.make`, danach Terminal neu öffnen)

### 2.2 Installation und Start im Demo-Modus

```bash
git clone https://github.com/Paulo-Temme/SportMate.git
cd SportMate
git switch develop
npm ci
npm run dev
```

Danach <http://localhost:3000> öffnen. Ohne weitere Konfiguration läuft die App im **lokalen Demo-Modus**:

- oben dauerhaft „Demo-Modus – Beispieldaten, Änderungen gehen beim Neuladen verloren“,
- Beispieltreffen in Flensburg relativ zum heutigen Datum,
- Anmelden mit einer der angebotenen Demo-Personen oder mit einem lokalen Konto,
- Treffen liegen nur im Arbeitsspeicher; Neuladen stellt den Ausgangszustand wieder her,
- ohne Internet erscheint statt der Vektorkarte die gekennzeichnete Offline-Karte.

Rundgang Hallenpilot (E-8) im Demo-Modus – alle Hallen sind gekennzeichnete Testdaten, keine reale Halle ist buchbar:

1. **Halle finden:** In Entdecken den Bereich „Hallen“ wählen; Liste und Hallen-Marker auf der Karte zeigen
   „Halle Demo (Testdaten)“ und „Sporthalle Nord (Testdaten)“.
2. **Belegung und Anfrage:** Halle öffnen. Der Belegungskalender zeigt die nächsten 7 Tage als Raster aus Wochentagen und Stunden („Frei“, „Belegt“, „Geschlossen“)
   mit dem Hinweis „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“. Als Demo-Person (z. B. Lea) anmelden, Datum,
   Zeit, Sportart, Personenzahl, Name und Kontakt eingeben; vor dem Absenden stehen Richtpreis, Hallenregeln und
   Stornobedingungen mit Pflicht-Häkchen. Danach steht die Anfrage unter „Meine Anfragen“ als „Angefragt – noch keine
   verbindliche Buchung“; dort lässt sie sich vor Beginn stornieren.
3. **Betreiberseite:** Als Demo-Betreiberin „Nora“ anmelden und den Betreiberbereich öffnen. Die Demodaten enthalten für
   morgen eine bestätigte Buchung (Lea, 18–20 Uhr) und zwei Anfragen (Tom 20–22 Uhr, Kim 19–21 Uhr). „Bestätigen“ bei Kim
   zeigt den Konflikt „In dieser Zeit ist die Halle bereits bestätigt vergeben.“
4. **Eigene Halle:** Jede angemeldete Person kann im Profil die Rolle „Betreiber“ einschalten und im Betreiberbereich eine
   Halle mit Zeitfenstern anlegen.
5. **Treffen mit Halle:** Mit einer bestätigten eigenen Buchung (Demo-Person Lea) bietet der Erstellen-Assistent
   „Gebuchte Halle verwenden“ an; das Treffen zeigt dann „Halle gebucht“.

Produktionsbuild lokal: `npm run build` und danach `npm start`.

### 2.3 Supabase-Modus (echte Konten)

1. Supabase-Projekt anlegen (Region EU). Unter Authentication → Providers „Email“ aktivieren; „Confirm email“ für die
   Demo ausschalten; Mindestlänge Passwort 8.
2. Im SQL-Editor die Migrationen `0001` bis `0007` in Nummernfolge ausführen (Dateien in `supabase/migrations/`),
   danach `supabase/seed.sql`. `0003` (Hallenpilot E-8) braucht die Erweiterung `btree_gist`, bei Supabase verfügbar,
   beim Anwenden prüfen. Der Seed legt auch die Testhallen an und **setzt `0004` (Spalte `equipment`) voraus**; ohne `0001`
   bis `0007` bricht er ab. Die Migrationen `0003` bis `0007` sind noch von keinem Menschen gelesen und auf keiner
   Datenbank ausgeführt worden (Kopfkommentare der Dateien). Dieselbe Reihenfolge steht in `supabase/README.md`.
   Testhallen haben kein Betreiberkonto; Anfragen an sie bleiben „Angefragt“, bis einer Testhalle ein Testkonto als
   Betreiber zugeordnet wird (SQL-Beispiel im Kommentar von `supabase/seed.sql`).
3. Im Projektordner `.env.example` nach `.env.local` kopieren und eintragen:
   ```
   NEXT_PUBLIC_SUPABASE_URL=<Project URL>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
   ```
4. `npm run dev` neu starten. Sind beide Werte gesetzt, verschwindet der Demo-Hinweis und die Daten kommen aus Supabase.

Ausführlich mit Prüfschritten: `supabase/README.md`. Der `service_role`-Schlüssel wird nie benötigt.

## 3. Tests ausführen

| Zweck | Befehl |
| --- | --- |
| Lint, Typen, Unit-/Komponenten-/Integrationstests | `make check` (ohne make: `npm run check`) |
| Coverage | `make coverage` |
| Akzeptanztests einmalig vorbereiten | `npx playwright install chromium` |
| Akzeptanztests (Mobile Chrome und Desktop Chrome) | `npx playwright test` |
| Supabase-Integration (echte Datenbank, Variablen in der Shell gesetzt) | `SUPABASE_INTEGRATION=1 npx vitest run tests/integration/supabase-event-repository.int.test.ts` |

Playwright startet selbst einen Server auf Port 3010 (Demo-Modus, Offline-Karte). Vorher einen laufenden
`npm run dev` beenden; Next.js 16 erlaubt nur einen Dev-Server je Projektordner. Erwartetes Ergebnis (Lauf vom 08.12.2026, Stand mit F-51 bis F-53): `make check` mit Vitest 817 bestanden / 2 übersprungen
(72 Dateien), `npx playwright test` 280 bestanden / 2 übersprungen (141 Tests × 2 Projekte). Zum Vergleich: Am 07.12.2026 waren es
Vitest 504/2 und Playwright 186/2, am 23.11.2026 Vitest 283/2 und Playwright 117/1. Für den Hallenpilot gibt es noch keine
Supabase-Integrationstests.

## 4. Bereitstellung auf Vercel

1. Repository in Vercel importieren (Framework: Next.js, Build `npm run build`).
2. Unter Project Settings → Environment Variables `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY` setzen.
   Ohne diese Variablen läuft auch die gehostete Version im Demo-Modus.
3. In Supabase unter Authentication → URL Configuration die Vercel-Adresse als Site URL eintragen.
4. Vor Präsentationen `supabase/seed.sql` erneut ausführen, damit die Beispieltreffen in der Zukunft liegen (seit E-8 nur
   nach den Migrationen `0001` bis `0007` möglich).
5. **Reihenfolge beim Hallenpilot: erst die Migrationen `0003` bis `0007` auf der Datenbank, dann den Code bereitstellen.**
   Der Code liest `events.booking_id`; ohne die Migration `0003` scheitert im Supabase-Modus schon das Laden der Treffen
   (Review F-50). Vorher muss ein Mensch die Migrationen lesen (Schema und Rechte).

## 5. Bekannte Einschränkungen

- Der Supabase-Free-Tarif kann inaktive Projekte pausieren; dann zeigt die Live-App keine Daten (`docs/architecture.md`, Risiken).
- OpenFreeMap hat keine Verfügbarkeitszusage; bei Ausfall erscheint die Offline-Karte.
- Fehler: BUG-01 bis BUG-04 sind behoben und gemergt, BUG-05 ist auf einem Branch behoben (Pull Request #20 noch nicht gemergt), BUG-06 (Fokus im Belegungsraster, Issue #19) ist offen (Fehlerprotokoll, Stand 08.12.2026).
- Hallenpilot E-8: nur Testhallen; Öffnungszeiten nur als Wochenmuster (keine Feiertage), keine Buchung über Mitternacht,
  keine Benachrichtigung bei Bestätigung oder Ablehnung (Status beim Öffnen von „Meine Anfragen“). Im Supabase-Modus erst
  nach den Migrationen `0003` bis `0007`.
