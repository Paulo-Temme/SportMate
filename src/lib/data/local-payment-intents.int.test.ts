// Integrationstest: Merkzettel im lokalen Zahlungsspeicher (F-79 AK2).
import { describe, expect, it } from 'vitest';
import type { CheckoutIntent } from '../payments/checkout-intent';
import { createMemoryStorage } from './key-value-storage';
import { LocalPaymentRepository } from './local-payment-repository';

const intent: CheckoutIntent = {
  sessionId: 'cs_test_a1',
  bookingId: 'demo-anfrage-lea',
  payerId: 'lea',
  amountCents: 5000,
  venueName: 'Halle Demo (Testdaten)',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  createdAt: '2026-12-12T12:00:00.000Z',
};

describe('F-79 AK2: Merkzettel speichern, lesen, löschen', () => {
  it('F-79 AK2: ohne Eintrag ist die Liste leer', async () => {
    expect(await new LocalPaymentRepository({ storage: createMemoryStorage() }).listIntents()).toEqual([]);
  });

  it('F-79 AK2: gespeicherter Merkzettel steht in der Liste und überlebt neu gebaute Repositories', async () => {
    const storage = createMemoryStorage();
    await new LocalPaymentRepository({ storage }).saveIntent(intent);
    expect(await new LocalPaymentRepository({ storage }).listIntents()).toEqual([intent]);
  });

  it('F-79 AK2: dieselbe Session ersetzt den Eintrag statt ihn zu verdoppeln', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.saveIntent(intent);
    await repository.saveIntent({ ...intent, amountCents: 2500 });
    expect(await repository.listIntents()).toEqual([{ ...intent, amountCents: 2500 }]);
  });

  it('F-79 AK2: eine andere Session wird zusätzlich gespeichert', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.saveIntent(intent);
    await repository.saveIntent({ ...intent, sessionId: 'cs_test_a2' });
    expect((await repository.listIntents()).map((entry) => entry.sessionId)).toEqual(['cs_test_a1', 'cs_test_a2']);
  });

  it('F-79 AK2: removeIntent löscht nur die genannte Session, eine unbekannte ändert nichts', async () => {
    const repository = new LocalPaymentRepository({ storage: createMemoryStorage() });
    await repository.saveIntent(intent);
    await repository.saveIntent({ ...intent, sessionId: 'cs_test_a2' });
    await repository.removeIntent('cs_test_a1');
    await repository.removeIntent('cs_test_unbekannt');
    expect((await repository.listIntents()).map((entry) => entry.sessionId)).toEqual(['cs_test_a2']);
  });

  it('F-79 AK2: beschädigter Speicher ergibt eine leere Liste ohne Ausnahme und lässt sich überschreiben', async () => {
    const storage = createMemoryStorage();
    storage.setItem('sportmate.checkout-intents', '{kaputt');
    const repository = new LocalPaymentRepository({ storage });
    expect(await repository.listIntents()).toEqual([]);
    await repository.saveIntent(intent);
    expect(await repository.listIntents()).toEqual([intent]);
  });

  it('F-79 AK2: Einträge ohne gültige Form werden übersprungen', async () => {
    const storage = createMemoryStorage();
    storage.setItem('sportmate.checkout-intents', JSON.stringify([{ sessionId: 1 }, intent]));
    expect(await new LocalPaymentRepository({ storage }).listIntents()).toEqual([intent]);
  });
});
