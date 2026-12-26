// Löscht im Demo-Modus alles, was Menschen selbst erzeugt haben (Anfragen, Zahlungen), und lässt Anmeldung und Rollen stehen (F-81).
import type { KeyValueStorage } from './key-value-storage';

const demoKeys = [
  'sportmate.booking-requests.v1',
  'sportmate.payments',
  'sportmate.payment-plans',
  'sportmate.payment-shares',
  'sportmate.payment-invitations',
  'sportmate.checkout-intents',
];

/**
 * Setzt den Demo-Stand zurück: Anfragen, Zahlungen, Zahlungsarten, Anteile, Einladungen und Merkzettel.
 * Eingaben: dauerhafter Speicher. Rückgabe: nichts. Fehlerfälle: keine. Feature: F-81 AK5
 */
export function clearDemoState(storage: KeyValueStorage): void {
  for (const key of demoKeys) storage.removeItem(key);
}
