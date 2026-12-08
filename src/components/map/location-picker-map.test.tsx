// @vitest-environment jsdom
// Komponententest der MapLibre-Ortswahl mit Ersatzkarte: Sprung zum Suchtreffer (AK1) und Verschieben danach (AK2) (F-52).
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoPoint } from '@/lib/events/event-model';
import LocationPickerMap from './location-picker-map';

type Center = { lat: number; lng: number };
type Target = { center?: unknown } | [number, number] | Center | undefined;

const fake = vi.hoisted(() => ({ center: { lat: 0, lng: 0 }, handlers: {} as Record<string, () => void> }));

// Die Ersatzkarte nimmt jede übliche Art, den Mittelpunkt zu setzen (jumpTo, setCenter, flyTo, easeTo), und meldet danach "moveend".
function readCenter(target: Target): Center | null {
  if (!target) return null;
  if (Array.isArray(target)) return { lat: target[1], lng: target[0] };
  if ('lat' in target && 'lng' in target) return { lat: target.lat, lng: target.lng };
  return 'center' in target ? readCenter(target.center as Target) : null;
}

vi.mock('./themed-map', () => ({
  createThemedMap: (_container: HTMLElement, start: GeoPoint) => {
    fake.center = { lat: start.latitude, lng: start.longitude };
    const moveTo = (target: Target) => {
      const next = readCenter(target);
      if (next) fake.center = next;
      fake.handlers.moveend?.();
    };
    return {
      on: (event: string, handler: () => void) => {
        fake.handlers[event] = handler;
      },
      getCenter: () => fake.center,
      jumpTo: moveTo,
      setCenter: moveTo,
      flyTo: moveTo,
      easeTo: moveTo,
      remove: () => {},
    };
  },
}));

beforeEach(() => {
  fake.handlers = {};
});
afterEach(cleanup);

const flensburg: GeoPoint = { latitude: 54.7856, longitude: 9.4 };
const kiel: GeoPoint = { latitude: 54.3213, longitude: 10.1349 };

describe('LocationPickerMap', () => {
  it('F-52 AK1: ein neuer Startpunkt (Suchtreffer) bringt den Kartenmittelpunkt dorthin', () => {
    const { rerender } = render(<LocationPickerMap initial={flensburg} onChange={() => {}} onUnavailable={() => {}} />);
    expect(fake.center.lat).toBeCloseTo(54.7856, 4);
    rerender(<LocationPickerMap initial={kiel} onChange={() => {}} onUnavailable={() => {}} />);
    expect(fake.center.lat).toBeCloseTo(54.3213, 4);
    expect(fake.center.lng).toBeCloseTo(10.1349, 4);
  });

  it('F-52 AK2: nach dem Sprung meldet Verschieben der Karte den neuen Mittelpunkt (F-17 bleibt)', () => {
    const onChange = vi.fn();
    const { rerender } = render(<LocationPickerMap initial={flensburg} onChange={onChange} onUnavailable={() => {}} />);
    rerender(<LocationPickerMap initial={kiel} onChange={onChange} onUnavailable={() => {}} />);
    expect(fake.center.lat).toBeCloseTo(54.3213, 4);
    fake.center = { lat: 54.3301234567, lng: 10.1402345678 };
    fake.handlers.moveend?.();
    expect(onChange).toHaveBeenLastCalledWith({ latitude: 54.330123, longitude: 10.140235 });
  });
});
