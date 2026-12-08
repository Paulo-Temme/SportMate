// Prüft die Angaben einer Halle in Formularreihenfolge und liefert verständliche Meldungen (F-43).
import { sports } from '../events/event-model';
import { parseClock } from './berlin-clock';
import { VenueError } from './venue-error';
import { venueLimits, weekdays, type OpeningSlot, type VenueInput } from './venue-model';

type VenueRule = { field: keyof VenueInput; message: string; isValid: (input: VenueInput) => boolean };

const slotFormatMessage = 'Bitte Uhrzeiten im Format HH:MM angeben.';
const slotOrderMessage = 'Ein Zeitfenster muss nach seinem Beginn enden.';
const slotOverlapMessage = 'Zeitfenster am selben Tag dürfen sich nicht überschneiden.';

function hasTrimmedLength(text: string, min: number, max: number): boolean {
  const length = text.trim().length;
  return length >= min && length <= max;
}

function isIntegerBetween(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

const equipmentItemMessage = `Bitte jeden Ausstattungspunkt mit ${venueLimits.equipmentItemMin}–${venueLimits.equipmentItemMax} Zeichen angeben.`;
const equipmentCountMessage = `Bitte höchstens ${venueLimits.equipmentMax} Ausstattungspunkte angeben.`;
const equipmentDuplicateMessage = 'Jeden Ausstattungspunkt nur einmal angeben.';

function hasUniqueItems(items: readonly string[]): boolean {
  return new Set(items.map((item) => item.trim().toLowerCase())).size === items.length;
}

const fieldRules: VenueRule[] = [
  {
    field: 'name',
    message: `Bitte einen Namen mit ${venueLimits.nameMin}–${venueLimits.nameMax} Zeichen angeben.`,
    isValid: (input) => hasTrimmedLength(input.name, venueLimits.nameMin, venueLimits.nameMax),
  },
  {
    field: 'address',
    message: `Bitte eine Adresse mit ${venueLimits.addressMin}–${venueLimits.addressMax} Zeichen angeben.`,
    isValid: (input) => hasTrimmedLength(input.address, venueLimits.addressMin, venueLimits.addressMax),
  },
  {
    field: 'latitude',
    message: 'Bitte den Ort auf der Karte wählen.',
    isValid: (input) => Math.abs(input.latitude) <= 90 && Math.abs(input.longitude) <= 180,
  },
  {
    field: 'sports',
    message: 'Bitte mindestens eine Sportart wählen.',
    isValid: (input) => input.sports.length > 0 && input.sports.every((sport) => sports.includes(sport)),
  },
  {
    field: 'equipment',
    message: equipmentItemMessage,
    isValid: (input) => isEquipmentValid(input.equipment),
  },
  {
    field: 'capacity',
    message: `Bitte ${venueLimits.capacityMin} bis ${venueLimits.capacityMax} Personen angeben.`,
    isValid: (input) => isIntegerBetween(input.capacity, venueLimits.capacityMin, venueLimits.capacityMax),
  },
  {
    field: 'pricePerHourCents',
    message: `Bitte einen Richtpreis zwischen 0 und ${venueLimits.priceCentsMax / 100} € pro Stunde angeben.`,
    isValid: (input) => isIntegerBetween(input.pricePerHourCents, 0, venueLimits.priceCentsMax),
  },
  {
    field: 'cancellationTerms',
    message: `Bitte Stornobedingungen mit ${venueLimits.termsMin}–${venueLimits.termsMax} Zeichen angeben.`,
    isValid: (input) => hasTrimmedLength(input.cancellationTerms, venueLimits.termsMin, venueLimits.termsMax),
  },
  {
    field: 'houseRules',
    message: `Hallenregeln dürfen höchstens ${venueLimits.rulesMax} Zeichen haben.`,
    isValid: (input) => input.houseRules.trim().length <= venueLimits.rulesMax,
  },
  {
    field: 'openingHours',
    message: 'Bitte mindestens ein buchbares Zeitfenster angeben.',
    isValid: (input) => input.openingHours.length > 0,
  },
];

function isEquipmentValid(items: readonly string[]): boolean {
  const itemsFit = items.every((item) => hasTrimmedLength(item, venueLimits.equipmentItemMin, venueLimits.equipmentItemMax));
  return itemsFit && items.length <= venueLimits.equipmentMax && hasUniqueItems(items);
}

// Nur für ungültige Ausstattung aufrufen: nennt den ersten Grund; ohne die beiden anderen bleibt nur ein Doppelter.
function describeEquipmentProblem(items: readonly string[]): string {
  if (!items.every((item) => hasTrimmedLength(item, venueLimits.equipmentItemMin, venueLimits.equipmentItemMax))) return equipmentItemMessage;
  return items.length > venueLimits.equipmentMax ? equipmentCountMessage : equipmentDuplicateMessage;
}

function isReadableSlot(slot: OpeningSlot): boolean {
  return weekdays.includes(slot.weekday) && parseClock(slot.opensAt) !== null && parseClock(slot.closesAt) !== null;
}

function overlapsAnother(slot: OpeningSlot, index: number, slots: readonly OpeningSlot[]): boolean {
  return slots.some(
    (other, otherIndex) =>
      otherIndex !== index && other.weekday === slot.weekday && other.opensAt < slot.closesAt && slot.opensAt < other.closesAt,
  );
}

// "HH:MM" lässt sich als Text vergleichen, sobald das Format geprüft ist.
function findSlotMessage(slots: readonly OpeningSlot[]): string | null {
  if (!slots.every(isReadableSlot)) return slotFormatMessage;
  if (slots.some((slot) => slot.closesAt <= slot.opensAt)) return slotOrderMessage;
  return slots.some((slot, index) => overlapsAnother(slot, index, slots)) ? slotOverlapMessage : null;
}

/**
 * Findet das erste ungültige Feld einer Halle in Formularreihenfolge.
 * Eingaben: Hallenangaben. Rückgabe: `VenueError` mit Feld und Meldung oder `null`, wenn alles gültig ist.
 * Feature: F-43
 */
export function findVenueInputError(input: VenueInput): VenueError | null {
  const broken = fieldRules.find((rule) => !rule.isValid(input));
  if (broken) return new VenueError(broken.field === 'equipment' ? describeEquipmentProblem(input.equipment) : broken.message, broken.field);
  const slotMessage = findSlotMessage(input.openingHours);
  return slotMessage ? new VenueError(slotMessage, 'openingHours') : null;
}

/**
 * Prüft eine Halle vollständig.
 * Eingaben: Hallenangaben. Rückgabe: nichts. Fehler: `VenueError` beim ersten ungültigen Feld.
 * Feature: F-43
 */
export function validateVenueInput(input: VenueInput): void {
  const error = findVenueInputError(input);
  if (error) throw error;
}

/**
 * Liefert die Grundregel eines Feldes, z. B. für Datenbankfehler mit Constraint-Namen.
 * Eingaben: Feld. Rückgabe: Meldung; für Felder ohne eigene Regel eine allgemeine Bitte.
 * Feature: F-43
 */
export function describeVenueFieldRule(field: keyof VenueInput): string {
  return fieldRules.find((rule) => rule.field === field)?.message ?? 'Bitte die Angaben prüfen.';
}
