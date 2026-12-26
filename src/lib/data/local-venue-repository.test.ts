import { describe, expect, it } from 'vitest';
import { validVenueInput } from '../../../tests/fixtures/sample-venues';
import { createMemoryStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import { LocalVenueRepository } from './local-venue-repository';
import type { VenueRepository } from './venue-repository';
import { toVenueInput } from '../venues/venue-model';

const now = new Date('2026-12-07T09:00:00Z');
const sam = { id: 'sam', displayName: 'Sam', email: null };
const nora = { id: 'nora', displayName: 'Nora', email: null };

/** Demo-Umschalter „Demo: als Betreiber ansehen“ (F-42 AK4): gibt es nur im Demo-Modus. */
async function setDemoRole(repository: VenueRepository, enabled: boolean) {
  if (!repository.setDemoOperatorRole) throw new Error('Demo-Umschalter fehlt');
  await repository.setDemoOperatorRole(enabled);
}

function setup() {
  const session = new LocalSession();
  const persistent = createMemoryStorage();
  let counter = 0;
  const repository = new LocalVenueRepository({
    storage: createMemoryStorage(),
    persistent,
    session,
    now: () => now,
    createId: () => `halle-neu-${++counter}`,
  });
  return { session, persistent, repository };
}

describe('F-42/F-43: Hallen und Betreiberrolle im Demo-Modus', () => {
  it('F-42 AK2: ohne Rolle wird nichts gespeichert, Gäste müssen sich anmelden', async () => {
    const { session, repository } = setup();
    await expect(repository.saveVenue(validVenueInput)).rejects.toThrow('Bitte zuerst anmelden.');
    await expect(setDemoRole(repository, true)).rejects.toThrow('Bitte zuerst anmelden.');
    expect(await repository.isOperator()).toBe(false);

    session.setUser(sam);
    expect(await repository.isOperator()).toBe(false);
    await expect(repository.saveVenue(validVenueInput)).rejects.toThrow('Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.');
    expect((await repository.listVenues()).map((venue) => venue.name)).not.toContain('Testhalle Sam (Testdaten)');
  });

  it('F-42 AK4: nur der gekennzeichnete Demo-Umschalter setzt die Rolle, sie bleibt im dauerhaften Speicher', async () => {
    const { session, persistent, repository } = setup();
    session.setUser(sam);
    await setDemoRole(repository, true);
    expect(await repository.isOperator()).toBe(true);

    const reloaded = new LocalVenueRepository({ storage: createMemoryStorage(), persistent, session, now: () => now });
    expect(await reloaded.isOperator()).toBe(true);

    await setDemoRole(repository, false);
    expect(await repository.isOperator()).toBe(false);
  });

  it('F-42 AK1: die Demo-Betreiberin Nora hat die Rolle von Anfang an', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    expect(await repository.isOperator()).toBe(true);
  });

  it('F-43 AK7: eine angelegte Halle steht unter "Deine Hallen" und für alle in der Liste', async () => {
    const { session, repository } = setup();
    session.setUser(sam);
    await setDemoRole(repository, true);
    const saved = await repository.saveVenue(validVenueInput);
    expect(saved).toMatchObject({
      id: 'halle-neu-1',
      name: 'Testhalle Sam (Testdaten)',
      operatorId: 'sam',
      operatorName: 'Sam',
      isDemo: false,
      isViewerOperator: true,
      capacity: 24,
      pricePerHourCents: 3000,
      openingHours: [{ weekday: 1, opensAt: '17:00', closesAt: '22:00' }],
    });
    expect((await repository.listOwnVenues()).map((venue) => venue.id)).toEqual(['halle-neu-1']);

    session.setUser(null);
    const names = (await repository.listVenues()).map((venue) => venue.name);
    expect(names).toEqual(['Halle Demo (Testdaten)', 'Sporthalle Hallenbetreiber (Testdaten)', 'Sporthalle Nord (Testdaten)', 'Testhalle Sam (Testdaten)']);
    expect(await repository.listOwnVenues()).toEqual([]);
    expect((await repository.getVenue('halle-neu-1'))?.isViewerOperator).toBe(false);
  });

  it('F-43 AK7: speichert getrimmte Texte und prüft die Eingaben vor dem Speichern', async () => {
    const { session, repository } = setup();
    session.setUser(sam);
    await setDemoRole(repository, true);
    const saved = await repository.saveVenue({ ...validVenueInput, name: '  Testhalle Sam (Testdaten)  ' });
    expect(saved.name).toBe('Testhalle Sam (Testdaten)');
    await expect(repository.saveVenue({ ...validVenueInput, capacity: 201 })).rejects.toThrow('Bitte 2 bis 200 Personen angeben.');
  });

  it('F-43 AK1 und F-43 AK6: Nora ändert ihre Demohalle, Sam darf sie nicht bearbeiten', async () => {
    const { session, repository } = setup();
    const demo = (await repository.listVenues()).find((venue) => venue.name === 'Halle Demo (Testdaten)');
    expect(demo).toBeDefined();
    const id = demo!.id;
    const input = toVenueInput(demo!);

    session.setUser(nora);
    const changed = await repository.saveVenue({ ...input, pricePerHourCents: 2800 }, id);
    expect(changed.pricePerHourCents).toBe(2800);
    expect((await repository.getVenue(id))?.pricePerHourCents).toBe(2800);

    session.setUser(sam);
    await setDemoRole(repository, true);
    await expect(repository.saveVenue({ ...input, pricePerHourCents: 100 }, id)).rejects.toThrow('Nur der Betreiber dieser Halle darf sie bearbeiten.');
    expect((await repository.getVenue(id))?.pricePerHourCents).toBe(2800);
    await expect(repository.saveVenue(input, 'gibt-es-nicht')).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-43 AK7: unbekannte Halle ergibt null', async () => {
    const { repository } = setup();
    expect(await repository.getVenue('gibt-es-nicht')).toBeNull();
  });

  it('F-43 AK9/AK11: speichert die Ausstattung getrimmt und gibt sie unverändert zurück', async () => {
    const { session, repository } = setup();
    session.setUser(sam);
    await setDemoRole(repository, true);
    const saved = await repository.saveVenue({ ...validVenueInput, equipment: ['  Fußballtore ', 'Umkleiden', ' Kletterwand'] });
    expect(saved.equipment).toEqual(['Fußballtore', 'Umkleiden', 'Kletterwand']);
    expect((await repository.getVenue(saved.id))?.equipment).toEqual(['Fußballtore', 'Umkleiden', 'Kletterwand']);
    await expect(repository.saveVenue({ ...validVenueInput, equipment: ['Umkleiden', 'umkleiden'] })).rejects.toThrow('Jeden Ausstattungspunkt nur einmal angeben.');
  });

  it('F-43 AK11: Noras Demohalle hat die fünf Ausstattungspunkte in dieser Reihenfolge', async () => {
    const { repository } = setup();
    const demo = (await repository.listVenues()).find((venue) => venue.name === 'Halle Demo (Testdaten)');
    expect(demo?.equipment).toEqual(['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen']);
  });
});
