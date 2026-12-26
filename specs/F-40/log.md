# Protokoll F-40

## 2026-12-26 · tester + coder (sparsamer Ablauf)
- Quelle: Wunsch Renat Schentler, 26.12.2026. AK6 neu (Karten, Gruppen), Test für AK5 ergänzt; dieser Test war sofort grün, weil das Verhalten schon da war. Tests `e9c06ad`, Code `0a26db1`.
- Texte und Funktionen unverändert; „Stornieren“ steht jetzt unter dem Zahlbereich, Einladungen nutzen denselben Kartenrahmen.
- Ergebnis: `make check` grün (1663 Tests bestanden, 2 übersprungen). E2E-Gesamtlauf: 363 bestanden, 2 übersprungen (nur-mobil-Tests im jeweils anderen Projekt), 1 fehlgeschlagen (F-40 AK2 Desktop, Zeitüberschreitung beim Öffnen der Hallenseite in der Vorbereitung); `f-35` danach viermal wiederholt: 24 von 24 bestanden. Sichtprüfung 375 und 1280 px.

## 2026-12-26 · Kriterien angepasst
- Quelle: Teamentscheidung Renat Schentler, 26.12.2026. AK1 ohne Grund, AK2 im Wortlaut der App, AK3 erlaubt das Stornieren bestätigter Buchungen. Status bleibt „teilweise“: AK4 ohne automatischen Test. Nur Dokumente geändert.
