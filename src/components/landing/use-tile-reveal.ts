'use client';
// Blendet die Kacheln der Startseite beim Scrollen nacheinander ein; ohne JS oder bei reduzierter Bewegung bleiben sie sichtbar (F-31).
import { useEffect, useRef } from 'react';

/**
 * Beobachtet alle Elemente mit `data-tile` im Raster. Erst wenn das klappt, markiert es das Raster mit `data-reveal`
 * (CSS blendet dann noch nicht gezeigte Kacheln aus) und setzt `data-shown` an jeder Kachel, sobald sie ins Bild kommt.
 * Ohne `IntersectionObserver` oder bei `prefers-reduced-motion: reduce` passiert nichts: alle Kacheln bleiben sichtbar.
 * Rückgabe: Ref für das Raster.
 * Feature: F-31 (AK3, AK4)
 */
export function useTileReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const grid = ref.current;
    if (!grid || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-shown', '');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 },
    );
    grid.querySelectorAll('[data-tile]').forEach((tile) => observer.observe(tile));
    grid.setAttribute('data-reveal', '');
    return () => {
      observer.disconnect();
      grid.removeAttribute('data-reveal');
    };
  }, []);

  return ref;
}
