// Richtpreis einer Anfrage aus Preis je Stunde und Dauer, mit Angebotsvorbehalt (F-34, DR-5.4.1).
import { formatEuro } from './venue-presentation';

/**
 * Berechnet den Richtpreis: Preis je Stunde × Dauer, kaufmännisch auf Cent gerundet.
 * Eingaben: Cent je Stunde, Beginn und Ende als ISO-Text. Rückgabe: Cent; 0 bei unlesbarer oder nicht positiver Dauer.
 * Feature: F-34
 */
export function calculateGuidePriceCents(pricePerHourCents: number, startsAt: string, endsAt: string): number {
  const minutes = (Date.parse(endsAt) - Date.parse(startsAt)) / 60_000;
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  return Math.round((pricePerHourCents * minutes) / 60);
}

/**
 * Beschreibt den Richtpreis mit Vorbehalt, z. B. „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“.
 * Eingaben: Cent. Rückgabe: Text.
 * Feature: F-34
 */
export function describeGuidePrice(cents: number): string {
  return `Richtpreis ${formatEuro(cents)} – endgültiger Preis laut Angebot des Betreibers`;
}
