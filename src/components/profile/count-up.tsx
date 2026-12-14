'use client';
// Zahl, die beim ersten Anzeigen von 0 hochzählt; ohne Bewegung (prefers-reduced-motion) sofort der Endwert (F-03, design.md „Zähler zählt hoch“).
import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

/**
 * Zeigt eine ganze Zahl und zählt beim Erscheinen in 0,6 s hoch.
 * Eingaben: Endwert. Rückgabe: Text der aktuellen Zahl. Fehler: keine.
 * Feature: F-03 AK7
 */
export function CountUp({ value }: { value: number }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const controls = animate(0, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: (latest) => setShown(Math.round(latest)) });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return <>{reduceMotion ? value : shown}</>;
}
