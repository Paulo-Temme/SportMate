# Testbericht SportMate

## Letzter Lauf: 26.12.2026

Stand: Commit `a99f8ad` mit den Tests dieses Abgleichs. Umgebung: macOS, Vitest 5.1.1, Playwright 1.65.1 mit Chromium, Demo-Modus mit
Offline-Karte. Durchgeführt von Claude (KI).

Tabelle: Testlauf vom 26.12.2026

| Ebene | Befehl | bestanden | fehlgeschlagen | übersprungen |
| --- | --- | ---: | ---: | ---: |
| Unit, Komponente, Integration (lokal) | `make coverage` | 1666 | 0 | 2 |
| Akzeptanz / E2E, erster Lauf auf dem Entwicklungsserver | `npx playwright test` | 356 | 10 | 2 |
| Akzeptanz / E2E, zweiter Lauf auf dem Produktions-Build | `npx playwright test` | 366 | 0 | 2 |

Übersprungen sind zwei Fälle gegen eine echte Supabase-Datenbank und zwei E2E-Tests, die nur für das andere Gerät gelten.

Im ersten E2E-Lauf schlugen 10 von 368 Läufen fehl: F-67 AK13 und AK14 und F-70 AK10 auf beiden Geräten, F-37 AK2a und AK2c und
F-73 AK8 mobil, F-49 AK11 am Desktop. Acht davon erreichten das Zeitlimit von 30 Sekunden. Der Rechner war ausgelastet, und während
des Laufs änderten sich Kommentare im Quellcode, worauf der Entwicklungsserver neu lädt. Eine Wiederholung der betroffenen Dateien auf
einer festen Kopie ergab 45 bestandene und 7 fehlgeschlagene Läufe. Einzeln nacheinander bestanden F-67 und F-70 (6 von 6), brauchten
aber 19 bis 26 Sekunden. Auf dem Produktions-Build derselben Kopie bestand die ganze Suite. Wahrscheinliche Ursache ist
deshalb der langsame Entwicklungsserver. Belegt ist sie nicht für jeden Fall.

### Vergleich mit früheren Läufen

Tabelle: Läufe im Vergleich

| Datum | Commit | Vitest bestanden / übersprungen | E2E bestanden / übersprungen | Coverage `src/lib` Zeilen / Zweige |
| --- | --- | ---: | ---: | ---: |
| 23.11.2026 | `004a9fa` | 283 / 2 | 117 / 1 | 90,66 % / 85,31 % |
| 07.12.2026 | `7685d8a` | 504 / 2 | 186 / 2 | 94,96 % / 87,46 % |
| 26.12.2026 | `989acf6` | 1663 / 2 | 364 / 2 | nicht gemessen |
| 26.12.2026 | `a99f8ad` | 1666 / 2 | 366 / 2 (zweiter Lauf) | 95,55 % / 89,26 % |

Mit echter Supabase-Datenbank liefen die Tests zuletzt am 23.11.2026: 310 von 310 bestanden (`b98064f`).

## Coverage

`make coverage` misst nur `src/lib/**`. Die Oberfläche prüfen Komponenten- und E2E-Tests, sie zählt hier nicht mit.

Tabelle: Coverage vom 26.12.2026

| Bereich | Anweisungen | Zweige | Funktionen | Zeilen |
| --- | ---: | ---: | ---: | ---: |
| **gesamt = `src/lib`** | 93,68 % (2343/2501) | 89,26 % (1605/1798) | 96,39 % (830/861) | 95,55 % (1848/1934) |
| `src/lib/events` | 100 % | 98,67 % | 100 % | 100 % |
| `src/lib/venues` | 99,09 % | 94,64 % | 99,43 % | 100 % |
| `src/lib/payments` | 98,95 % | 96,85 % | 98,82 % | 99,5 % |
| `src/lib/geocoding` | 96,94 % | 95,5 % | 94,44 % | 100 % |
| `src/lib/map` | 92,78 % | 86 % | 100 % | 95,94 % |
| `src/lib/data` | 86,34 % | 78,34 % | 91,96 % | 89,64 % |

Schwach gedeckt (Zeilen): `stripe-checkout-gateway.ts` und `checkout-client.ts` 0 %, `supabase-event-repository.ts` 39,13 %,
`supabase-auth-gateway.ts` 71,42 %, `supabase-client.ts` 75 %. Diese Dateien sprechen mit Stripe oder Supabase, die im Standardlauf
ersetzt sind (REV-02 offen). Eine hohe Coverage der übrigen Supabase-Dateien sagt nichts über die echte Datenbank, denn dort ist der
Client ersetzt.

## Manuelle Tests

Die Fälle TC-M-01 bis TC-M-10 bestanden am 23.11.2026 (`docs/testing/testfaelle.md`). Die Datenbankregeln der Hallen prüften wir am
26.12.2026 lokal (`docs/testing/supabase-pruefung.md`).

## Handtest Hallenbild und Anfrage im Demo-Modus (26.12.2026)

Durchgeführt von Claude (KI) im Auftrag von Renat Schentler. Das ist kein Nutzertest.

| Schritt | Ergebnis |
| --- | --- |
| Hallenbetreiber lädt ein Bild hoch | erscheint als Titelbild auf der Hallenseite und auf der Karte in der Liste |
| Lea fragt die Halle an: 10 Personen, 2 Stunden | Richtpreis 60 €, Anfrage gestellt |
| Hallenbetreiber bestätigt | Anfrage ist bestätigt |

In der Live-App sind Betreiberbereich und Bild-Upload nicht mit einem echten Konto getestet (Teamentscheidung vom 26.12.2026).
Dort gibt es noch kein Betreiberkonto. Der echte Datei-Upload zu Supabase ist damit nicht belegt.

## Fehler, Reviews und Grenzen

Alle 11 gefundenen Fehler sind behoben (`docs/testing/fehlerprotokoll.md`). Review-Befunde stehen in `docs/testing/review-protokoll.md`,
die SE-Eval-Werte in `abgabe/testing.md`, Kapitel 9, und die Grenzen der Tests in `docs/teststrategie.md`, Abschnitt 8.
