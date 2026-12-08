'use client';
// Echte Vektorkarte des Kartenausschnitts „Lage der Halle“: nicht bedienbar, Zoom 15, Hallennadel in der Mitte. Nur im Browser geladen (F-39).
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import pillStyles from '@/components/map/marker-pill.module.css';
import { createThemedMap } from '@/components/map/themed-map';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueLocationPin } from './venue-location-pin';
import styles from './venue-location-map.module.css';

type VenueLocationCanvasProps = { venue: Venue; onUnavailable: () => void };

// Baut die Karte und hängt die Nadel (das Element `host`) daran; liefert, ob die Karte geladen ist.
function useVenueMap(container: React.RefObject<HTMLDivElement | null>, venue: Venue, host: HTMLElement, onUnavailable: () => void) {
  const [ready, setReady] = useState(false);
  const unavailableRef = useRef(onUnavailable);
  useEffect(() => {
    unavailableRef.current = onUnavailable;
  }, [onUnavailable]);
  const { latitude, longitude } = venue;
  useEffect(() => {
    if (!container.current) return;
    let map: maplibregl.Map;
    try {
      map = createThemedMap(container.current, { latitude, longitude }, 15, () => unavailableRef.current(), { interactive: false, attribution: false });
    } catch {
      unavailableRef.current();
      return;
    }
    const marker = new maplibregl.Marker({ element: host, anchor: 'bottom' }).setLngLat([longitude, latitude]).addTo(map);
    map.on('load', () => setReady(true));
    return () => {
      marker.remove();
      map.remove();
    };
  }, [container, host, latitude, longitude]);
  return ready;
}

/**
 * Kartenfläche mit Hallennadel. Meldet über `onUnavailable`, wenn Stil oder WebGL fehlen (dann zeigt der Aufrufer die Ersatzfläche).
 * Eingaben: die Halle (Breite, Länge, Name), Callback bei Ausfall. Rückgabe: Kartenfläche, die ihren Container füllt.
 * Fehlerfälle: wirft nicht; ein Fehler beim Aufbau ruft `onUnavailable`.
 * Feature: F-39
 */
export default function VenueLocationCanvas({ venue, onUnavailable }: VenueLocationCanvasProps) {
  const container = useRef<HTMLDivElement>(null);
  const host = useMemo(() => {
    const element = document.createElement('div');
    element.className = pillStyles.host;
    return element;
  }, []);
  const ready = useVenueMap(container, venue, host, onUnavailable);
  return (
    <div ref={container} className={styles.canvas} data-map-mode="online" data-map-ready={ready}>
      {createPortal(<VenueLocationPin venue={venue} />, host)}
    </div>
  );
}
