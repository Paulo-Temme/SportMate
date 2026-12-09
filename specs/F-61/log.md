# Protokoll F-61

## 2026-12-09 · tester + coder (sparsamer Ablauf A-04)
- **Besondere Vorsicht: Datenbankschema, Speicher und Rechte – Mensch liest selbst.**
  Neue Migration `supabase/migrations/0008_venue_images.sql` (Tabelle `venue_images` mit RLS, Trigger „höchstens 8 Bilder“,
  Storage-Bucket `venue-images` mit Policies über den Pfad-Präfix `<venue_id>/`). Nicht gegen eine Datenbank angewendet.
- Rechte-Code zum Mitlesen: `src/lib/data/supabase-venue-image-repository.ts` (Prüfungen dort sind nur Bedienhilfe).
