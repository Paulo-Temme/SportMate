// Unit-Test F-81 AK5: der Demo-Stand wird gezielt gelöscht, Anmeldung und Betreiberliste bleiben.
import { describe, expect, it } from 'vitest';
import { clearDemoState } from './clear-demo-state';
import { createMemoryStorage } from './key-value-storage';

const demoKeys = ['sportmate.booking-requests.v1', 'sportmate.payments', 'sportmate.payment-plans', 'sportmate.payment-shares', 'sportmate.checkout-intents', 'sportmate.payment-invitations'];
const keptKeys = ['sportmate.accounts.v1', 'sportmate.session.v1', 'sportmate.operators.v1'];

describe('F-81 AK5: clearDemoState', () => {
  it('F-81 AK5: löscht genau die Demo-Schlüssel und lässt Konten, Sitzung und Betreiberliste stehen', () => {
    const storage = createMemoryStorage();
    for (const key of [...demoKeys, ...keptKeys]) storage.setItem(key, '[]');
    clearDemoState(storage);
    for (const key of demoKeys) expect(storage.getItem(key), key).toBeNull();
    for (const key of keptKeys) expect(storage.getItem(key), key).toBe('[]');
  });

  it('F-81 AK5: ein leerer Speicher bleibt ohne Ausnahme leer', () => {
    const storage = createMemoryStorage();
    expect(() => clearDemoState(storage)).not.toThrow();
    expect(storage.getItem('sportmate.booking-requests.v1')).toBeNull();
  });
});
