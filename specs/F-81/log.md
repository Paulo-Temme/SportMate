# Protokoll F-81

- 2026-12-12 · tester: Tests AK1–AK7 (rot, mit Stub), später korrigiert und um `sportmate.payment-invitations` ergänzt.
- 2026-12-12 · coder: Anfragen im `persistent`-Speicher (`sportmate.booking-requests.v1`), Hallen weiter im Arbeitsspeicher (`sportmate.venues.v3`); `clearDemoState` (6 Schlüssel); Knopf „Demo zurücksetzen“ mit Rückfragedialog im Profil; neuer Text der Demo-Hinweisleiste, auf schmalen Bildschirmen zweizeilig statt abgeschnitten. `KeyValueStorage` hat jetzt `removeItem`. make check grün (1489 Tests bestanden, 2 übersprungen). Versuche: 1 (nach Testkorrektur). E2E nicht ausgeführt.
- BESONDERE VORSICHT: Zahlungen und Daten im Browser (localStorage). Bitte lesen: `src/lib/data/clear-demo-state.ts` (löscht Zahlungen!) und die Persistenz in `src/lib/data/local-venue-repository.ts` (`readState`/`writeState`).
