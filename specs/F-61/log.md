# Protokoll F-61

## 2026-12-09 · tester + coder (sparsamer Ablauf A-04)
- **Besondere Vorsicht: Datenbankschema, Speicher und Rechte – Mensch liest selbst.**
  Neue Migration `supabase/migrations/0008_venue_images.sql` (Tabelle `venue_images` mit RLS, Trigger „höchstens 8 Bilder“,
  Storage-Bucket `venue-images` mit Policies über den Pfad-Präfix `<venue_id>/`). Nicht gegen eine Datenbank angewendet.
- Rechte-Code zum Mitlesen: `src/lib/data/supabase-venue-image-repository.ts` (Prüfungen dort sind nur Bedienhilfe).

## 2026-12-26 · tester + coder (sparsamer Ablauf)
- Quelle: Wunsch Renat Schentler, 26.12.2026. AK8 geändert: Die Hallenkarte hat keinen Link „Bilder“ mehr, Bilder pflegt man über „Bearbeiten“. F-61 hat keine `spec.md`, darum steht die Änderung hier.
- F-55 AK3 geändert: Preis als Betrag mit „pro Stunde“. Ursache der schlechten Darstellung: Die Karte nutzte eine CSS-Klasse `price`, die es nicht gab. Tests `e2dec23`, Code `021189f`.
- Ergebnis: `make check` grün (1663 Tests bestanden, 2 übersprungen). E2E-Gesamtlauf: 363 bestanden, 2 übersprungen (nur-mobil-Tests im jeweils anderen Projekt), 1 fehlgeschlagen (F-40 AK2 Desktop, Zeitüberschreitung beim Öffnen der Hallenseite in der Vorbereitung); `f-35` danach viermal wiederholt: 24 von 24 bestanden. Sichtprüfung 375 und 1280 px.
