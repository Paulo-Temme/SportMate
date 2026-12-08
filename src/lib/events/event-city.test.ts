// Unit-Tests: Stadt aus der Adresse des Treffpunkts ableiten (F-60).
import { describe, expect, it } from 'vitest';
import { createDemoEvents } from './demo-events';
import { findCity } from './event-city';

describe('F-60: Stadt aus dem Treffpunkt', () => {
  it('F-60 AK1: liest die Stadt hinter der Postleitzahl, ohne Straße und PLZ', () => {
    expect(findCity('Straße 1, 24937 Flensburg')).toBe('Flensburg');
    expect(findCity('Nordstraße 5, 24939 Flensburg')).toBe('Flensburg');
  });

  it('F-60 AK1: lässt einen Zusatz in Klammern am Ende weg', () => {
    expect(findCity('Teststraße 1, 24937 Flensburg (Testdaten)')).toBe('Flensburg');
  });

  it('F-60 AK1: behält mehrteilige Städtenamen und endet vor einem weiteren Komma', () => {
    expect(findCity('Am Markt 3, 23552 Lübeck, Eingang Ost')).toBe('Lübeck');
    expect(findCity('Hauptstraße 2, 24768 Rendsburg-Büdelsdorf')).toBe('Rendsburg-Büdelsdorf');
    expect(findCity('Bahnhofstraße 1, 60329 Frankfurt am Main')).toBe('Frankfurt am Main');
  });

  it('F-60 AK2: ohne Postleitzahl und Stadt gibt es keine Stadt', () => {
    expect(findCity('Sporthalle Sandberg, Eingang Nord')).toBeNull();
    expect(findCity('Eingang Nord, am Netz 2')).toBeNull();
    expect(findCity('')).toBeNull();
    expect(findCity('24937')).toBeNull();
  });

  it('F-60 AK1: jedes Beispieltreffen nennt Flensburg als Stadt', () => {
    const cities = createDemoEvents(new Date('2026-12-09T09:00:00Z')).map((event) => findCity(event.meetingPoint));
    expect(cities.length).toBeGreaterThan(0);
    expect(cities.every((city) => city === 'Flensburg')).toBe(true);
  });
});
