// Formularwerte des Hallenformulars und Umwandlung in die Eingabe der Kernlogik (F-43).
import type { Sport } from '@/lib/events/event-model';
import { toVenueInput, venueEquipmentOptions, type Venue, type VenueInput, type Weekday } from '@/lib/venues/venue-model';

/** Ein Zeitfenster, wie es im Formular steht. */
export type SlotDraft = { weekday: string; opensAt: string; closesAt: string };

/** Rohwerte des Hallenformulars. */
export type VenueDraft = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  sports: Sport[];
  /** Angehakte Punkte der festen Auswahl und eigene Punkte. */
  equipment: string[];
  capacity: string;
  price: string;
  cancellationTerms: string;
  houseRules: string;
  slots: SlotDraft[];
};

/**
 * Leeres Formular: Kartenpunkt Flensburg, ein Zeitfenster Montag 17:00–22:00.
 * Rückgabe: Entwurf. Feature: F-43
 */
export function createEmptyVenueDraft(): VenueDraft {
  return {
    name: '',
    address: '',
    latitude: 54.7856,
    longitude: 9.4366,
    sports: [],
    equipment: [],
    capacity: '',
    price: '',
    cancellationTerms: '',
    houseRules: '',
    slots: [{ weekday: '1', opensAt: '17:00', closesAt: '22:00' }],
  };
}

/**
 * Füllt das Formular mit einer vorhandenen Halle.
 * Eingaben: Halle. Rückgabe: Entwurf. Feature: F-43
 */
export function toVenueDraft(venue: Venue): VenueDraft {
  const input = toVenueInput(venue);
  return {
    ...input,
    capacity: String(input.capacity),
    price: (input.pricePerHourCents / 100).toString().replace('.', ','),
    slots: input.openingHours.map((slot) => ({ weekday: String(slot.weekday), opensAt: slot.opensAt, closesAt: slot.closesAt })),
  };
}

function toCents(price: string): number {
  const normalized = price.trim().replace(/\s|€/g, '').replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Math.round(Number(normalized) * 100) : Number.NaN;
}

function toInteger(text: string): number {
  return /^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN;
}

/**
 * Wandelt die Formularwerte in `VenueInput` um. Unlesbares wird zu `NaN` bzw. bleibt, damit die Prüfung es meldet.
 * Eingaben: Entwurf. Rückgabe: Eingabe der Kernlogik. Feature: F-43
 */
export function buildVenueInput(draft: VenueDraft): VenueInput {
  return {
    name: draft.name,
    address: draft.address,
    latitude: draft.latitude,
    longitude: draft.longitude,
    sports: draft.sports,
    equipment: draft.equipment,
    capacity: toInteger(draft.capacity),
    pricePerHourCents: toCents(draft.price),
    cancellationTerms: draft.cancellationTerms,
    houseRules: draft.houseRules,
    openingHours: draft.slots.map((slot) => ({ weekday: Number(slot.weekday) as Weekday, opensAt: slot.opensAt, closesAt: slot.closesAt })),
  };
}

/**
 * Liefert die eigenen Punkte, also alle Punkte außerhalb der festen Auswahl, in der Reihenfolge des Hinzufügens.
 * Eingaben: Ausstattung. Rückgabe: Liste. Feature: F-43
 */
export function listCustomEquipment(equipment: readonly string[]): string[] {
  return equipment.filter((item) => !venueEquipmentOptions.includes(item));
}

/**
 * Schaltet einen Punkt der festen Auswahl um; die feste Auswahl steht in ihrer Reihenfolge vor den eigenen Punkten.
 * Eingaben: Ausstattung, Punkt der Auswahl. Rückgabe: neue Liste. Feature: F-43
 */
export function toggleEquipmentOption(equipment: readonly string[], option: string): string[] {
  const chosen = venueEquipmentOptions.filter((entry) => (entry === option ? !equipment.includes(entry) : equipment.includes(entry)));
  return [...chosen, ...listCustomEquipment(equipment)];
}

/**
 * Hängt einen eigenen Punkt an. Leere Eingaben (nach dem Trimmen) und Punkte, die ohne Rücksicht auf Groß- und
 * Kleinschreibung schon vorhanden sind (auch angehakte Punkte der festen Auswahl), werden ignoriert.
 * Eingaben: Ausstattung, Text. Rückgabe: neue Liste. Feature: F-43
 */
export function addCustomEquipment(equipment: readonly string[], text: string): string[] {
  const item = text.trim();
  const known = equipment.some((entry) => entry.trim().toLowerCase() === item.toLowerCase());
  return item === '' || known ? [...equipment] : [...equipment, item];
}

/**
 * Entfernt genau einen eigenen Punkt; die Punkte der festen Auswahl bleiben unberührt.
 * Eingaben: Ausstattung, Position in der Liste der eigenen Punkte (siehe `listCustomEquipment`).
 * Rückgabe: neue Liste. Eine Position außerhalb der eigenen Punkte ändert nichts. Feature: F-43
 */
export function removeCustomEquipment(equipment: readonly string[], index: number): string[] {
  const fixed = equipment.filter((item) => venueEquipmentOptions.includes(item));
  const custom = listCustomEquipment(equipment).filter((_, position) => position !== index);
  return [...fixed, ...custom];
}
