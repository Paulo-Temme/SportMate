# Sicherheitsprüfung F-52

## Fassung 1 (08.12.2026, security-reviewer)

Geprüft: `git diff fb61ce3..HEAD` mit Schwerpunkt auf der neuen Datenweitergabe an Nominatim (OpenStreetMap Foundation):
`src/lib/geocoding/place-search.ts`, `nominatim-place-search.ts`, `demo-place-search.ts`, `unavailable-place-search.ts`,
`src/lib/data/data-services.ts`, `src/components/create-event/place-search-fields.tsx`, `step-place-time.tsx`, `create-wizard.tsx`,
`src/components/map/location-picker.tsx`, `location-picker-map.tsx`, die zugehörigen Tests, `e2e/f-52-ortssuche.spec.ts`,
dazu `next.config.ts`, `.env.example` und ADR-0014. Keine Anfrage an den echten Dienst gestellt; alle Aussagen sind aus dem Code
abgeleitet. Datenbank, Migrationen und RLS sind nicht berührt.

### Übersicht S1–S7

| Punkt | Ergebnis | Begründung |
| --- | --- | --- |
| S1 Row Level Security | nicht betroffen | Keine Migration, keine Policy, kein Recht geändert. Der Suchtreffer wird nur zum Punkt des Entwurfs und läuft beim Speichern durch dieselbe Prüfung wie bisher (`event-validation.ts:45–46`, Bereich ±90/±180). |
| S2 Schlüssel | ok | Nominatim braucht keinen Schlüssel. Kein Secret, kein `service_role` im Diff. Die einzige neue Einstellung `NEXT_PUBLIC_PLACE_SEARCH` ist bewusst öffentlich und kein Geheimnis. |
| S3 Eingaben | ok, Befunde SEC-02, SEC-06 | URL-Bau nur über `URL`/`searchParams.set` (`nominatim-place-search.ts:17–25`): Werte werden kodiert, `&`, `#`, `?` oder Zeilenumbrüche in Ort oder Straße können keine weiteren Parameter einschleusen; die Basis-URL ist fest (nur in Tests austauschbar). Antwort: nicht-Array, Nicht-2xx, kein JSON → `PlaceSearchUnavailable`; NaN und `''` werden abgelehnt. Es fehlt eine Bereichsprüfung (SEC-02). |
| S4 Ausgaben | ok | Aus der Antwort werden nur `lat`/`lon` als Zahl übernommen; `display_name` und andere Felder werden nie gelesen oder angezeigt. Meldungen sind feste Texte (`place-search.ts:8–20`), keine Fehlerdetails des Dienstes. Kein `dangerouslySetInnerHTML`. `data-latitude`/`data-longitude` (`location-picker.tsx:40`) enthalten nur Zahlen. |
| S5 Gleichzeitigkeit | ok | Drossel als Warteschlange (`place-search.ts:83–103`): gleichzeitige Aufrufe laufen nacheinander mit ≥ 1000 ms Abstand; der Knopf ist während der Suche gesperrt (`place-search-fields.tsx:56`, `88`). Fehler werden nicht gespeichert, die Warteschlange läuft nach einem Fehler weiter (`queue = result.catch(...)`). Keine Schleife, kein automatischer Wiederholversuch. |
| S6 Personenbezogene Daten | Befunde SEC-01, SEC-03, SEC-04 | Siehe Q1 unten. Hinaus gehen nur PLZ, Ort, Straße plus das, was der Browser ohnehin sendet (IP-Adresse, User-Agent, Referer). Hinweis in der Datenschutzerklärung fehlt (F-45 offen). |
| S7 Sitzung | nicht betroffen | Keine Änderung an Anmeldung oder Weiterleitung. Die Suche ist nur im Assistenten (angemeldet) erreichbar. |

### Q1 Datensparsamkeit im Einzelnen

- **Parameter:** `format`, `limit`, `countrycodes`, `accept-language` (fest), `postalcode`, `city`, `street` (nur wenn nicht leer)
  (`nominatim-place-search.ts:18–24`). Keine Kennung des Kontos, des Treffens, der Sitzung, kein Standort des Geräts
  (keine Geolocation-API im Diff), kein Kartenmittelpunkt. Tests prüfen die genaue Parameterliste (`nominatim-place-search.test.ts`).
- **Cookies und Zugangsdaten:** `fetch(url, { signal })` (`nominatim-place-search.ts:41`) ohne `credentials` → Standard
  `same-origin`; an die fremde Herkunft gehen keine Cookies. Supabase-Tokens liegen im `localStorage` und werden nur vom
  Supabase-Client gesetzt; kein `Authorization`-Header an Nominatim. Ein Preflight entsteht nicht (einfache GET-Anfrage ohne eigene Header).
- **Referer:** Weder `next.config.ts` noch ein Header, Meta-Tag oder Middleware setzt eine `Referrer-Policy`. Es gilt der
  Browser-Standard `strict-origin-when-cross-origin`: Nominatim erhält nur die Herkunft (z. B. `https://<app-domain>/`), nicht den
  Pfad `/erstellen` oder Abfrageparameter. Das passt zu ADR-0014 Punkt 4 (Ausweis über den Referer) und verrät nichts über das
  Treffen. Der Wert hängt aber vom Browser-Standard ab (SEC-03).
- **Straße:** wird nicht am Treffen gespeichert (nur Zustand von `PlaceSearchFields`), bleibt aber als Schlüssel im
  Zwischenspeicher im Arbeitsspeicher, bis die Seite neu geladen wird (`place-search.ts:81`, `97`). Nicht dauerhaft, kein
  `localStorage`. Unkritisch.
- **IP-Adresse an die OSMF:** unvermeidlich bei direktem Aufruf aus dem Browser (ADR-0014, Konsequenzen). Die OSMF sitzt im
  Vereinigten Königreich (Angemessenheitsbeschluss der EU). Muss in die Datenschutzerklärung (SEC-01).

### Missbrauch und Verfügbarkeit

- **Drossel:** 1 Anfrage pro Sekunde je Browser-Instanz; `browserServices` ist ein Singleton (`data-services.ts:105`), die Drossel
  überlebt also Seitenwechsel innerhalb der App, nicht aber ein Neuladen. Die app-weite Grenze der Nutzungsregeln kann der Browser
  nicht durchsetzen; ADR-0014 nennt das (Pilot, später Proxy). Wer die Grenze absichtlich überschreiten will, kann Nominatim auch
  ohne die App mit gefälschtem Referer aufrufen; die App macht das nicht leichter.
- **Zeitüberschreitung:** 8 s mit `AbortController` und Wettlauf gegen einen Zeitgeber (`nominatim-place-search.ts:57–72`), der
  Zeitgeber wird im `finally` gelöscht. Hängt der Dienst, blockiert die Warteschlange höchstens 8 s je Anfrage.
- **Abschalten:** `NEXT_PUBLIC_PLACE_SEARCH=off` wählt in beiden Modi eine Umsetzung ohne `fetch` (`data-services.ts:66`, `84–85`);
  getestet mit gestubbtem `fetch`. Siehe SEC-05 zur Schreibweise und Dokumentation.
- **Content-Security-Policy:** Das Projekt hat keine CSP (kein `headers()` in `next.config.ts`, keine Middleware, kein Meta-Tag).
  Deshalb muss jetzt nichts angepasst werden. Wird später eine CSP eingeführt, braucht `connect-src` zusätzlich
  `https://nominatim.openstreetmap.org` (SEC-07).
- **Antwortgröße:** `response.json()` liest die ganze Antwort; bei `limit=1` und HTTPS zum festen Host unkritisch.

### Demo-Modus und Tests

- Lokaler Modus nutzt immer die Demo-Liste (`data-services.ts:55`), auch ohne Netz; E2E läuft im Demo-Modus und fängt jede Anfrage
  an `nominatim.openstreetmap.org` ab und zählt sie (Erwartung 0, `e2e/f-52-ortssuche.spec.ts:7–14`).
- Alle Unit-Tests von `createNominatimPlaceSearch` übergeben `fetchImpl`; die Tests von `data-services` stubben das globale `fetch`
  und prüfen „nie aufgerufen“. Kein Test erzeugt Nominatim mit echtem `fetch` und ruft `findPlace` auf. ok.

### Befunde

| Nr. | Datei:Zeile | Schweregrad | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| SEC-01 | ADR-0014 Konsequenzen; `docs/backlog.md:82` (F-45 offen) | mittel | Neue Weitergabe personenbezogener Daten an Dritte (PLZ, Ort, Straße zusammen mit IP-Adresse an die OSMF). Im Supabase-Betrieb ist die Suche standardmäßig an, eine Datenschutzerklärung gibt es noch nicht, und neben dem Feld steht nur die Quellenangabe, kein Hinweis auf die Weitergabe. | **Auflage vor dem Pilotbetrieb mit echten Personen:** F-45 muss Nominatim/OSMF nennen (Zweck, Daten inkl. IP, Empfänger, Link zur OSMF-Datenschutzrichtlinie). Bis dahin in `docs/tech-debt.md` mit Verweis auf F-45 eintragen; alternativ bis F-45 die Suche im Betrieb mit `NEXT_PUBLIC_PLACE_SEARCH=off` ausliefern. Optional kurzer Hinweis am Feld („Suche über OpenStreetMap“). |
| SEC-02 | `nominatim-place-search.ts:34–36` | niedrig | Die Antwort wird nur auf „endliche Zahl“ geprüft. `Number()` macht aus `null`, `true`, `' '`, `[]` oder `'0x10'` gültige Zahlen (z. B. `lat: null` → Punkt 0/0 im Atlantik), und der Bereich wird nicht geprüft. Bei `lat` > 90 wirft MapLibre in `jumpTo` (`location-picker-map.tsx:52`) einen Fehler im Effekt; die App hat kein `error.tsx`, der Assistent stürzt ab und der Entwurf ist weg. Speichern würde `event-validation.ts:46` verhindern. Auslösbar nur bei fehlerhafter oder manipulierter Antwort des Dienstes (HTTPS, fester Host). | In `readFirstPoint` nur `typeof === 'string'` mit nicht leerem Inhalt annehmen und `Math.abs(lat) <= 90 && Math.abs(lon) <= 180` prüfen, sonst `PlaceSearchUnavailable`. Optional grober Rahmen Deutschland (lat 47–55.1, lon 5.8–15.1), sonst `null`. tester: Fälle `lat: null`, `lat: '91'`, `lon: true` → `PlaceSearchUnavailable`. |
| SEC-03 | `nominatim-place-search.ts:41`; `next.config.ts` (keine `Referrer-Policy`) | Hinweis | Was als Referer hinausgeht, hängt vom Browser-Standard ab. Heute: nur die Herkunft, das ist datensparsam und erfüllt den Ausweis laut ADR-0014. Setzt jemand später global `no-referrer`, weist sich die App nicht mehr aus (Verstoß gegen die Nutzungsregeln); setzt jemand `unsafe-url`, geht der volle Pfad hinaus. | Im Aufruf festschreiben: `fetchImpl(url, { signal, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' })`, mit Unit-Test auf die übergebenen Optionen. `credentials: 'omit'` ändert heute nichts, macht die Absicht aber prüfbar. |
| SEC-04 | `place-search-fields.tsx:72–80`; `place-search.ts:46–52` | Hinweis | Ort und Straße sind Freitext ohne Längengrenze und gehen ungeprüft hinaus. Eine Person kann dort beliebige Daten eintragen (auch eigene Wohnadresse oder Namen); das ist ihre Entscheidung, aber die Grenze „nur PLZ, Ort, Straße“ ist nur inhaltlich, nicht technisch. | `maxLength` an den Feldern (z. B. Ort 100, Straße 150) und dieselbe Grenze in `validatePlaceQuery`. Kein Muss. |
| SEC-05 | `data-services.ts:66`, `84`; `.env.example` | Hinweis | Abschalten greift nur bei genau `off`; `OFF`, `" off"` oder `false` lassen die Suche an. Die Einstellung steht nicht in `.env.example`. Im Ernstfall (Aufforderung der OSMF) ist das eine vermeidbare Fehlerquelle. | Wert vor dem Vergleich mit `trim().toLowerCase()` normalisieren; `NEXT_PUBLIC_PLACE_SEARCH=` mit Kommentar in `.env.example` und im Betriebsabschnitt der Doku nennen (wo setzen, neuer Build nötig). |
| SEC-06 | `nominatim-place-search.ts:22–23` | Hinweis | `postalcode` und `city` werden auch leer gesendet (`postalcode=&city=Kiel`). Kein Sicherheitsproblem, aber unnötige Parameter; ob Nominatim leere strukturierte Felder ignoriert, ist im Projekt nicht belegt (M1). | Wie bei `street` nur nicht leere Werte setzen; im manuellen Test M1 auch „nur Ort“ prüfen. |
| SEC-07 | `next.config.ts` | Hinweis | Keine Content-Security-Policy im Projekt (vor F-52 schon so). Für F-52 ist nichts anzupassen. | In `docs/tech-debt.md` beim Thema CSP vermerken: bei Einführung `connect-src 'self' <supabase-url> https://nominatim.openstreetmap.org` plus Kartenquellen. |
| SEC-08 | ADR-0014 Konsequenzen | Hinweis | App-weite Grenze 1 Anfrage/s ist im Browser nicht durchsetzbar; bei Sperrung durch die OSMF greift AK6 (Erstellen bleibt möglich). Bewusst angenommen. | Keine Änderung. Bei mehr als Pilotnutzung Proxy mit Zwischenspeicher (steht in ADR-0014). |

Blockierende Befunde: keine.

### Negative Testfälle

Vorbedingung: Unit-Test mit `createNominatimPlaceSearch({ fetchImpl })`, Anfrage `24103`/`Kiel`.

| Nr. | Antwort von `fetchImpl` oder Eingabe | Erwartetes Ergebnis heute | Erwartetes Ergebnis mit SEC-02/03/05 |
| --- | --- | --- | --- |
| N1 | `[{ lat: null, lon: null }]` | Punkt 0/0 | `PlaceSearchUnavailable` |
| N2 | `[{ lat: '91', lon: '10' }]` | Punkt 91/10, Karte wirft in `jumpTo` | `PlaceSearchUnavailable` |
| N3 | `[{ lat: true, lon: ' ' }]` | Punkt 1/0 | `PlaceSearchUnavailable` |
| N4 | Straße `"Holstenstraße 1&format=xml#x"` | ein Parameter `street` mit genau diesem Text, `format=json` bleibt | gleich |
| N5 | Aufruf von `findPlace` | `fetchImpl` bekommt `{ signal }` | `fetchImpl` bekommt `credentials: 'omit'`, `referrerPolicy: 'strict-origin-when-cross-origin'` |
| N6 | `selectPlaceSearch('OFF')`, `selectPlaceSearch(' off ')` | Nominatim aktiv | abgeschaltete Suche, `fetch` nie aufgerufen |
| N7 | Komponente: Antwort mit `display_name: '<img src=x onerror=alert(1)>'` | nichts davon im DOM | gleich |

### Urteil

Keine blockierenden Befunde. Q1 ist im Code erfüllt: An Nominatim gehen nur PLZ, Ort und Straße als sauber kodierte
Query-Parameter, keine Konto-, Treffen- oder Gerätestandortdaten, keine Cookies oder Tokens; der Referer enthält nach
Browser-Standard nur die Herkunft der App, was ADR-0014 so vorsieht. Die Antwort wird nicht als HTML ausgegeben, Drossel,
Zwischenspeicher, Zeitüberschreitung und Abschalten sind umgesetzt und ohne Netz getestet; Demo-Modus, Unit- und E2E-Tests senden
nie echte Anfragen.
Auflage: SEC-01 (Nennung in der Datenschutzerklärung, F-45) vor dem Betrieb mit echten Personen, bis dahin als technische Schuld.
Empfohlen in diesem Feature, weil klein: SEC-02 (Bereichsprüfung der Antwort) und SEC-03 (`credentials`/`referrerPolicy`
festschreiben). SEC-04 bis SEC-08 sind Hinweise.

Mensch muss diesen Code selbst lesen: `src/lib/geocoding/nominatim-place-search.ts` (vollständig, vor allem Zeilen 16–44),
`src/lib/geocoding/place-search.ts` (Zeilen 77–107, Drossel und Zwischenspeicher), `src/lib/data/data-services.ts`
(Zeilen 60–107, Auswahl und Abschalten) und `src/components/create-event/place-search-fields.tsx`.

Freigabe

## Nachtrag (Orchestrator, 08.12.2026)
- SEC-02 (Wertebereich lat/lon), SEC-03 (`credentials: 'omit'`, feste `referrerPolicy`), SEC-04 (`maxLength`), SEC-05 (Abschalten unabhängig von Schreibweise), SEC-06 (leere Parameter entfallen) umgesetzt in 21bdcbb, Tests 717ff4b.
- SEC-01 (Auflage) als technische Schuld bis F-45 (Doku-Abgleich); im Betrieb mit echten Personen vorher Datenschutzerklärung ergänzen oder `NEXT_PUBLIC_PLACE_SEARCH=off`.
- SEC-07, SEC-08 bewusst offen (ADR-0014). Die Einstellung in `.env.example` nachzutragen bleibt einem Menschen überlassen (Agenten schreiben keine `.env`-Dateien).
- **Ein Mensch muss die Datenweitergabe an die OSMF (`nominatim-place-search.ts`, ADR-0014) selbst lesen.**
