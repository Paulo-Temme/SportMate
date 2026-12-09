'use client';
// Ortswahl mit fester Nadel in der Mitte; ohne Karte (offline/Test) bleibt der Startpunkt und der Treffpunkttext wird wichtiger (F-17, F-57).
import { MapPin, WifiOff } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { useCallback, useId, useState } from 'react';
import type { GeoPoint } from '@/lib/events/event-model';
import { useCanRenderMap } from './use-can-render-map';
import styles from './location-picker.module.css';

const LocationPickerMap = dynamic(() => import('./location-picker-map'), {
  ssr: false,
  loading: () => <div className={styles.canvas} aria-hidden="true" />,
});

type LocationPickerProps = { value: GeoPoint; onChange: (point: GeoPoint) => void; error?: string };

/**
 * Kartenausschnitt zum Festlegen des Treffpunkts. Die Nadel hüpft kurz, wenn ein neuer Punkt gewählt wurde.
 * Eingaben: aktueller Punkt, Änderungs-Callback, Fehlermeldung. Rückgabe: Kartenbereich mit Nadel.
 * Der Punkt steht auch als `data-latitude`/`data-longitude` am Kartenbereich (Nachweis des Entwurfspunkts, F-52).
 * Bei Fehler ist die Gruppe fokussierbar, trägt `data-error` (Ziel für den Fokus; `aria-invalid` gilt nicht für Gruppen)
 * und ist mit der Meldung verknüpft (F-57 AK8).
 * Feature: F-17, F-52, F-57
 */
export function LocationPicker({ value, onChange, error }: LocationPickerProps) {
  const canRenderMap = useCanRenderMap();
  const [failed, setFailed] = useState(false);
  const [moves, setMoves] = useState(0);
  const reduceMotion = useReducedMotion();
  const markUnavailable = useCallback(() => setFailed(true), []);
  const handleChange = useCallback(
    (point: GeoPoint) => {
      setMoves((count) => count + 1);
      onChange(point);
    },
    [onChange],
  );
  const online = canRenderMap && !failed;
  const errorId = `${useId()}-fehler`;

  return (
    <div className={styles.picker} role="group" aria-label="Treffpunkt auf der Karte"
      aria-describedby={error ? errorId : undefined}
      data-error={error ? 'true' : undefined}
      tabIndex={-1}
      data-map-mode={online ? 'online' : 'offline'} data-latitude={value.latitude} data-longitude={value.longitude}>
      {online ? (
        <LocationPickerMap initial={value} onChange={handleChange} onUnavailable={markUnavailable} />
      ) : (
        <div className={styles.offline}>
          <p className={styles.offlineBadge}>
            <WifiOff size={14} aria-hidden="true" />
            Karte offline – Treffpunkt bitte genau beschreiben
          </p>
        </div>
      )}
      <motion.span
        key={moves}
        className={styles.pin}
        aria-hidden="true"
        initial={reduceMotion ? false : { y: -10 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 18 }}
      >
        <MapPin size={36} strokeWidth={2} fill="var(--accent)" color="var(--surface)" />
      </motion.span>
      <span className={styles.pinShadow} aria-hidden="true" />
      <p className={styles.caption}>{online ? 'Karte verschieben, bis die Nadel auf dem Treffpunkt steht' : 'Treffpunkt: Flensburg'}</p>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
