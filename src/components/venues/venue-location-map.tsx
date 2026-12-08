'use client';
// Bereich „Lage der Halle“ auf der Hallenseite: Kartenausschnitt mit Hallennadel oder Ersatzfläche „Karte offline“, dazu die Adresse (F-39).
import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';
import { MapPlaceholder } from '@/components/map/map-placeholder';
import { useCanRenderMap } from '@/components/map/use-can-render-map';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueLocationPin } from './venue-location-pin';
import styles from './venue-location-map.module.css';

// Karten-Code erst im Browser laden (Q3); bis dahin steht der ruhige Platzhalter.
const VenueLocationCanvas = dynamic(() => import('./venue-location-canvas'), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

/**
 * Zeigt den Bereich „Lage der Halle“ mit nicht bedienbarem Kartenausschnitt und Adresse.
 * Eingaben: die Halle, optional eine Klasse für die Platzierung durch die Seite. Rückgabe: Bereich (Landmark `complementary`) mit genau einer Hallennadel; ohne Karte
 * (Testmodus, kein WebGL, kein Netz) oder bei einem Fehler im Kartenaufbau eine Ersatzfläche „Karte offline“ mit der Nadel in der Mitte.
 * Fehlerfälle: keine nach außen; Kartenfehler fallen auf die Ersatzfläche zurück.
 * Feature: F-39
 */
export function VenueLocationMap({ venue, className }: { venue: Venue; className?: string }) {
  const canRenderMap = useCanRenderMap();
  const [failed, setFailed] = useState(false);
  const markUnavailable = useCallback(() => setFailed(true), []);
  const online = canRenderMap && !failed;
  return (
    <aside className={className ? `${styles.area} ${className}` : styles.area} aria-label="Lage der Halle">
      <div className={styles.frame} data-map-mode={online ? 'online' : 'offline'}>
        {online ? (
          <>
            {/* Die Kartenfläche ist für Hilfstechnik verborgen; die Nadel steht als Text daneben. */}
            <div className={styles.canvasHost} aria-hidden="true">
              <VenueLocationCanvas venue={venue} onUnavailable={markUnavailable} />
            </div>
            <span className="visually-hidden">Halle {venue.name}</span>
          </>
        ) : (
          <div className={styles.plane}>
            <span className={styles.offlineLabel}>Karte offline</span>
            <div className={styles.pin}>
              <VenueLocationPin venue={venue} />
            </div>
          </div>
        )}
        <p className={styles.source}>Karte: © OpenFreeMap, © OpenStreetMap</p>
      </div>
      <p className={styles.address}>{venue.address}</p>
    </aside>
  );
}
