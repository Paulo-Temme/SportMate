'use client';
// Verfolgt beim Scrollen den Schritt der Scroll-Story im Bild und blendet Schritte ein; ohne JS bleibt alles sichtbar (F-31).
import { useEffect, useRef, useState } from 'react';

function readStep(element: Element): number {
  return Number(element.getAttribute('data-step'));
}

/**
 * Beobachtet alle Elemente mit `data-step` im Abschnitt. Der Schritt in der Bildmitte wird aktiv; erst wenn das klappt,
 * markiert der Hook den Abschnitt mit `data-tracking` (CSS schwächt dann die übrigen Schritte ab). Ohne
 * `prefers-reduced-motion: reduce` setzt er zusätzlich `data-reveal` am Abschnitt und `data-shown` an jedem Schritt,
 * sobald er ins Bild kommt (mobiles Einblenden). Ohne `IntersectionObserver` passiert nichts: alles bleibt sichtbar.
 * Rückgabe: Ref für den Abschnitt und die Nummer des aktiven Schritts (ab 1, anfangs 1).
 * Feature: F-31 (AK2, AK4)
 */
export function useScrollStory<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const story = ref.current;
    if (!story || typeof IntersectionObserver === 'undefined') return;
    const steps = story.querySelectorAll('[data-step]');
    const tracker = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActiveStep(readStep(entry.target));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    steps.forEach((step) => tracker.observe(step));
    story.setAttribute('data-tracking', '');

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const revealer = reducedMotion
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.setAttribute('data-shown', '');
              revealer?.unobserve(entry.target);
            }
          },
          { threshold: 0.2 },
        );
    if (revealer) {
      steps.forEach((step) => revealer.observe(step));
      story.setAttribute('data-reveal', '');
    }

    return () => {
      tracker.disconnect();
      revealer?.disconnect();
      story.removeAttribute('data-tracking');
      story.removeAttribute('data-reveal');
    };
  }, []);

  return { ref, activeStep };
}
