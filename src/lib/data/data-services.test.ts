import { afterEach, describe, expect, it, vi } from 'vitest';
import { validInput } from '../../../tests/fixtures/sample-events';
import { PlaceSearchUnavailable } from '@/lib/geocoding/place-search';
import { buildDataServices, buildLocalServices, createDataServices, selectPlaceSearch } from './data-services';
import { createMemoryStorage } from './key-value-storage';
import { LocalAuthGateway } from './local-auth-gateway';
import { LocalEventRepository } from './local-event-repository';
import { SupabaseAuthGateway } from './supabase-auth-gateway';
import { readSupabaseEnvironment, toSupabaseConfig } from './supabase-client';
import { SupabaseEventRepository } from './supabase-event-repository';

describe('F-32: Auswahl von Datenzugriff und Anmeldung', () => {
  it('F-32 AK4: nutzt Supabase nur, wenn URL und Schlüssel gesetzt sind', () => {
    const services = buildDataServices({ url: 'https://beispiel.supabase.co', anonKey: 'oeffentlicher-schluessel' });
    expect(services.mode).toBe('supabase');
    expect(services.events).toBeInstanceOf(SupabaseEventRepository);
    expect(services.auth).toBeInstanceOf(SupabaseAuthGateway);
    expect(services.auth.listDemoAccounts()).toEqual([]);
  });

  it.each([
    {},
    { url: 'https://beispiel.supabase.co' },
    { anonKey: 'schluessel' },
    { url: '  ', anonKey: 'schluessel' },
    { url: 'https://beispiel.supabase.co', anonKey: '' },
  ])('F-32 AK1: fällt ohne vollständige Konfiguration auf den lokalen Modus zurück: %j', (environment) => {
    expect(toSupabaseConfig(environment)).toBeNull();
    const services = buildDataServices(environment);
    expect(services.mode).toBe('local');
    expect(services.events).toBeInstanceOf(LocalEventRepository);
    expect(services.auth).toBeInstanceOf(LocalAuthGateway);
  });

  it('F-32 AK1: läuft ohne .env-Datei im lokalen Modus', () => {
    const environment = readSupabaseEnvironment();
    expect(Object.keys(environment)).toEqual(['url', 'anonKey']);
    if (!toSupabaseConfig(environment)) expect(createDataServices().mode).toBe('local');
  });

  it('F-01: lokales Repository und lokale Anmeldung teilen die angemeldete Person', async () => {
    const { events, auth } = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
    expect(await events.getCurrentUserId()).toBeNull();
    await auth.signInAsDemo('lea');
    expect(await events.getCurrentUserId()).toBe('lea');
    const future = { ...validInput, startsAt: '2099-01-01T10:00:00Z', endsAt: '2099-01-01T12:00:00Z' };
    expect((await events.createEvent(future)).organizerName).toBe('Lea');
    await auth.signOut();
    expect(await events.getCurrentUserId()).toBeNull();
  });

  it('F-32 AK3: Treffen starten nach Neuladen frisch, die Anmeldung bleibt', async () => {
    const persistent = createMemoryStorage();
    const first = buildDataServices({}, persistent);
    await first.auth.signInAsDemo('lea');
    await first.events.joinEvent('demo-badminton-halle');
    const reloaded = buildDataServices({}, persistent);
    expect(await reloaded.events.getCurrentUserId()).toBe('lea');
    expect((await reloaded.events.getEvent('demo-badminton-halle'))?.participantCount).toBe(1);
  });
});

describe('F-52: Auswahl der Ortssuche', () => {
  const kiel = { postalCode: '24103', city: 'Kiel', street: '' };

  afterEach(() => vi.unstubAllGlobals());

  it('F-52 AK9: selectPlaceSearch("off") wirft PlaceSearchUnavailable und sendet nie eine Anfrage', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await expect(selectPlaceSearch('off').findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('F-52 AK9: Supabase-Modus mit Einstellung "off" nutzt die abgeschaltete Suche ohne Anfrage', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const services = buildDataServices({ url: 'https://beispiel.supabase.co', anonKey: 'oeffentlicher-schluessel' }, undefined, 'off');
    await expect(services.placeSearch.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('F-52 AK9: lokaler Modus mit Einstellung "off" nutzt die abgeschaltete Suche ohne Anfrage', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const services = buildDataServices({}, undefined, 'off');
    await expect(services.placeSearch.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('F-52 AK8: lokaler Modus nutzt die Demo-Suche und findet "24103 Kiel" ohne Anfrage', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const point = await buildDataServices({}).placeSearch.findPlace(kiel);
    expect(point?.latitude).toBeCloseTo(54.32, 1);
    expect(point?.longitude).toBeCloseTo(10.13, 1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('BUG-10 AK1: die Nominatim-Suche fragt bei PLZ und Ort zuerst nur die PLZ an', async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response(JSON.stringify([{ lat: '54.7858', lon: '9.4730', address: { postcode: '24943', city: 'Flensburg' } }])));
    vi.stubGlobal('fetch', fetchSpy);
    const place = await selectPlaceSearch(undefined).findPlace({ postalCode: '24943', city: 'Flensburg', street: '' });
    const firstUrl = new URL(String(fetchSpy.mock.calls[0][0]));
    expect(firstUrl.searchParams.get('postalcode')).toBe('24943');
    expect(firstUrl.searchParams.has('city')).toBe(false);
    expect(place).toMatchObject({ postalCode: '24943', city: 'Flensburg' });
  });

  it('F-52 AK8: buildLocalServices liefert die Demo-Suche, "99999 Nirgendwo" ergibt null', async () => {
    const { placeSearch } = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
    expect(await placeSearch.findPlace({ postalCode: '99999', city: 'Nirgendwo', street: '' })).toBeNull();
  });

  it.each(['OFF', 'Off', ' off ', 'off\n'])('F-52 AK9 (SEC-05): selectPlaceSearch(%j) schaltet ab, ohne Anfrage', async (setting) => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await expect(selectPlaceSearch(setting).findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('F-52 AK9 (SEC-05): buildDataServices schaltet im lokalen Modus auch bei " OFF " ab', async () => {
    const services = buildDataServices({}, undefined, ' OFF ');
    await expect(services.placeSearch.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
  });

  it('F-52 AK9 (SEC-05): buildDataServices schaltet im Supabase-Modus auch bei "Off" ab, ohne Anfrage', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const services = buildDataServices({ url: 'https://beispiel.supabase.co', anonKey: 'oeffentlicher-schluessel' }, undefined, 'Off');
    await expect(services.placeSearch.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
