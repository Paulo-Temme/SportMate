// @vitest-environment jsdom
// Komponententest der MapLibre-Karte mit Ersatzkarte: Marker kommen nach Verstecken und Wiederzeigen der Seite zurück (BUG-08).
import { act, cleanup, render } from '@testing-library/react';
import { Activity } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MapMarkerItem } from './map-marker-item';
import MaplibreMap from './maplibre-map';

type FakeMap = { id: number; handlers: Record<string, () => void>; removed: boolean };

const fake = vi.hoisted(() => ({ maps: [] as FakeMap[], attached: [] as Array<{ mapId: number; removed: boolean }> }));

vi.mock('./themed-map', () => ({
  prefersReducedMotion: () => true,
  createThemedMap: () => {
    const state: FakeMap = { id: fake.maps.length + 1, handlers: {}, removed: false };
    fake.maps.push(state);
    return {
      state,
      on: (event: string, handler: () => void) => {
        state.handlers[event] = handler;
      },
      off: () => {},
      project: () => ({ x: 0, y: 0 }),
      getZoom: () => 12,
      flyTo: () => {},
      fitBounds: () => {},
      remove: () => {
        state.removed = true;
      },
    };
  },
}));

vi.mock('maplibre-gl', () => {
  class Marker {
    entry: { mapId: number; removed: boolean } | null = null;
    setLngLat() {
      return this;
    }
    addTo(map: { state: FakeMap }) {
      this.entry = { mapId: map.state.id, removed: false };
      fake.attached.push(this.entry);
      return this;
    }
    remove() {
      if (this.entry) this.entry.removed = true;
      return this;
    }
  }
  class LngLatBounds {
    extend() {
      return this;
    }
  }
  return { Marker, LngLatBounds };
});

afterEach(cleanup);

const markers: MapMarkerItem[] = [
  { id: 'lauf', sport: 'laufen', timeLabel: '18:00', accessibleLabel: 'Laufen 18:00', latitude: 54.78, longitude: 9.43, state: 'default' },
];

function loadMap(index: number) {
  act(() => fake.maps[index].handlers.load?.());
}

function markersOn(mapId: number) {
  return fake.attached.filter((entry) => entry.mapId === mapId && !entry.removed).length;
}

describe('MaplibreMap', () => {
  it('BUG-08: nach Verlassen und Wiederkehren (Seite versteckt und wieder gezeigt) stehen die Marker auf der neuen Karte', () => {
    const props = { markers, cameraRequest: null, onSelectMarker: () => {}, onUnavailable: () => {} };
    const view = render(
      <Activity mode="visible">
        <MaplibreMap {...props} />
      </Activity>,
    );
    loadMap(0);
    expect(markersOn(1)).toBe(1);

    view.rerender(
      <Activity mode="hidden">
        <MaplibreMap {...props} />
      </Activity>,
    );
    view.rerender(
      <Activity mode="visible">
        <MaplibreMap {...props} />
      </Activity>,
    );
    const latest = fake.maps.length - 1;
    expect(fake.maps[latest].removed).toBe(false);
    loadMap(latest);

    expect(markersOn(fake.maps[latest].id)).toBe(1);
  });
});
