// Welche Halle in Entdecken auf der Karte im Fokus steht: die aufgeklappte Halle der Liste (F-62).
import type { Venue } from './venue-model';

/**
 * Findet die geöffnete Halle; auf sie zoomt die Karte, über ihr steht das Fenster mit den Bildern.
 * Eingaben: Hallen der Liste, Kennung der offenen Halle oder null. Rückgabe: Halle oder null (Details zu, Halle unbekannt).
 * Feature: F-62 AK1, AK4
 */
export function findOpenVenue(venues: readonly Venue[], openId: string | null): Venue | null {
  if (openId === null) return null;
  return venues.find((venue) => venue.id === openId) ?? null;
}
