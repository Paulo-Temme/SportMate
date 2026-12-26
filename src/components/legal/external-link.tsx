// Link auf eine fremde Seite in neuem Tab, für Impressum und Datenschutzerklärung (F-44, F-45).
import type { ReactNode } from 'react';

/**
 * Externer Link in neuem Tab, ohne Herkunftsangabe an die Zielseite.
 * Eingaben: Adresse und Linktext. Rückgabe: Link.
 * Feature: F-44, F-45
 */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
