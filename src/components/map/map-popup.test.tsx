// @vitest-environment jsdom
// Komponententest Fenster über einem Kartenpunkt in Ersatzkarte und MapLibre-Karte (mit Kartenmock), Zoom auf die Halle (F-62 AK1, AK2, AK4).
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MapMarkerItem, MapPopup } from './map-marker-item';
import MaplibreMap from './maplibre-map';
import { OfflineMap } from './offline-map';

const fake = vi.hoisted(() => ({
  handlers: {} as Record<string, () => void>,
  flights: [] as unknown[],
  markers: [] as Array<{ lngLat: unknown; element: HTMLElement; removed: boolean }>,
}));

vi.mock('./themed-map', () => ({
  prefersReducedMotion: () => true,
  createThemedMap: () => ({
    on: (event: string, handler: () => void) => {
      fake.handlers[event] = handler;
    },
    off: () => {},
    project: () => ({ x: 0, y: 0 }),
    getZoom: () => 12,
    flyTo: (options: unknown) => fake.flights.push(options),
    fitBounds: () => {},
    remove: () => {},
  }),
}));

vi.mock('maplibre-gl', () => {
  class Marker {
    private entry: { lngLat: unknown; element: HTMLElement; removed: boolean };
    constructor(options: { element: HTMLElement }) {
      this.entry = { lngLat: null, element: options.element, removed: false };
      fake.markers.push(this.entry);
    }
    setLngLat(lngLat: unknown) {
      this.entry.lngLat = lngLat;
      return this;
    }
    addTo() {
      document.body.appendChild(this.entry.element);
      return this;
    }
    remove() {
      this.entry.removed = true;
      this.entry.element.remove();
    }
  }
  class LngLatBounds {
    extend() {
      return this;
    }
  }
  return { Marker, LngLatBounds };
});

const hall: MapMarkerItem = { id: 'nord', kind: 'venue', sport: 'Volleyball', timeLabel: '', accessibleLabel: 'Halle Nord', latitude: 54.8, longitude: 9.4, state: 'selected' };
const popup: MapPopup = { key: 'nord', latitude: 54.8, longitude: 9.4, content: <p>Fenster Halle Nord</p> };

beforeEach(() => {
  fake.handlers = {};
  fake.flights = [];
  fake.markers = [];
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
});
afterEach(cleanup);

describe('Fenster über der Halle', () => {
  it('F-62 AK2: Ersatzkarte zeigt das Fenster; ohne Fenster (Details zu, AK4) ist es weg', () => {
    const { rerender } = render(<OfflineMap markers={[hall]} onSelectMarker={() => undefined} popup={popup} />);
    expect(screen.getByText('Fenster Halle Nord')).toBeTruthy();
    rerender(<OfflineMap markers={[hall]} onSelectMarker={() => undefined} popup={null} />);
    expect(screen.queryByText('Fenster Halle Nord')).toBeNull();
  });

  it('F-62 AK1, AK2, AK4: MapLibre fliegt zur Halle, das Fenster steht über ihrem Standort und verschwindet mit den Details', () => {
    const request = { kind: 'event' as const, latitude: 54.8, longitude: 9.4, bottomInset: 0, key: 1 };
    const { rerender } = render(<MaplibreMap markers={[hall]} cameraRequest={request} onSelectMarker={() => undefined} onUnavailable={() => undefined} popup={popup} />);
    act(() => fake.handlers.load());
    expect(fake.flights).toEqual([expect.objectContaining({ center: [9.4, 54.8] })]);
    expect(screen.getByText('Fenster Halle Nord')).toBeTruthy();
    const window = fake.markers.find((entry) => entry.element.textContent === 'Fenster Halle Nord');
    expect(window?.lngLat).toEqual([9.4, 54.8]);
    rerender(<MaplibreMap markers={[hall]} cameraRequest={request} onSelectMarker={() => undefined} onUnavailable={() => undefined} popup={null} />);
    expect(screen.queryByText('Fenster Halle Nord')).toBeNull();
    expect(window?.removed).toBe(true);
  });
});
