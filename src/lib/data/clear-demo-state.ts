// Löscht im Demo-Modus alles, was Menschen selbst erzeugt haben (Anfragen, Zahlungen), und lässt Anmeldung und Rollen stehen (F-81).
import type { KeyValueStorage } from './key-value-storage';

/**
 * Setzt den Demo-Stand zurück: Anfragen, Zahlungen, Zahlungsarten, Anteile und Merkzettel.
 * Eingaben: dauerhafter Speicher. Rückgabe: nichts. Fehlerfälle: keine. Feature: F-81 AK5
 */
export function clearDemoState(_storage: KeyValueStorage): void {
  // Stub (Tests zuerst): die Umsetzung folgt im nächsten Schritt.
}
