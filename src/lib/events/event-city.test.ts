// Unit-Tests: Stadt aus der Adresse des Treffpunkts ableiten (F-60).
import { describe, expect, it } from 'vitest';
import { createDemoEvents } from './demo-events';
import { addPlaceAddress, findCity } from './event-city';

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

describe('BUG-09: Stadt aus der Ortssuche bleibt erhalten', () => {
  it('BUG-09: hängt PLZ und Stadt der Ortssuche an einen Treffpunkt ohne Stadt an, findCity findet sie', () => {
    const meetingPoint = addPlaceAddress('Haupteingang am Kiosk', '24103 Kiel');
    expect(meetingPoint).toBe('Haupteingang am Kiosk, 24103 Kiel');
    expect(findCity(meetingPoint)).toBe('Kiel');
  });

  it('BUG-09: lässt einen Treffpunkt mit eigener Stadt, einen leeren Treffpunkt und eine fehlende Adresse unverändert', () => {
    expect(addPlaceAddress('Straße 1, 24937 Flensburg', '24103 Kiel')).toBe('Straße 1, 24937 Flensburg');
    expect(addPlaceAddress('   ', '24103 Kiel')).toBe('   ');
    expect(addPlaceAddress('Haupteingang am Kiosk', undefined)).toBe('Haupteingang am Kiosk');
    expect(addPlaceAddress('Haupteingang am Kiosk', '')).toBe('Haupteingang am Kiosk');
  });

  it('BUG-09: hängt nichts an, wenn der Treffpunkt dadurch zu lang würde (höchstens 200 Zeichen)', () => {
    const long = 'x'.repeat(190);
    expect(addPlaceAddress(long, '24103 Kiel')).toBe(long);
  });
});
