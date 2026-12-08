// Anzeigetexte einer Treffen-Karte: Termin, Niveau und Dauer, Plätze als Kreise, Preisfeld (F-54).
import type { SportEvent } from './event-model';

/** Plätze als Kreise: gefüllte, freie mit „+“, Rest als „+n“ und Text wie „3/8“. */
export type PlaceDots = { filled: number; open: number; more: number; label: string };

const berlinTimeZone = 'Europe/Berlin';
/** Höchstzahl der Kreise; bei mehr Plätzen stehen drei Kreise und „+n“. */
const maxDots = 4;

function parseValidDate(iso: string): Date {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Ungültiges Datum: ${iso}`);
  return date;
}

/**
 * Formatiert den Beginn eines Treffens für die Karte in Berliner Zeit, zum Beispiel „Mi, 10.12. | 18:00 Uhr“.
 * Eingaben: ISO-Zeitpunkt. Rückgabe: Text. Fehler: wirft `RangeError` bei ungültigem Datum.
 * Feature: F-54
 */
export function formatCardSchedule(iso: string): string {
  const parts = new Intl.DateTimeFormat('de-DE', {
    timeZone: berlinTimeZone,
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(parseValidDate(iso));
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('weekday').replace('.', '')}, ${pick('day')}.${pick('month')}. | ${pick('hour')}:${pick('minute')} Uhr`;
}

/**
 * Beschreibt Niveau und Dauer, zum Beispiel „Anfänger · 90 min“.
 * Eingaben: Niveau, Beginn, Ende. Rückgabe: Text; ohne gültige positive Dauer nur das Niveau.
 * Feature: F-54
 */
export function describeLevelAndDuration(event: Pick<SportEvent, 'level' | 'startsAt' | 'endsAt'>): string {
  const minutes = Math.round((Date.parse(event.endsAt) - Date.parse(event.startsAt)) / 60_000);
  return Number.isFinite(minutes) && minutes > 0 ? `${event.level} · ${minutes} min` : event.level;
}

/**
 * Teilt die Plätze in Kreise auf: belegte gefüllt, freie mit „+“; bei mehr als vier Plätzen drei Kreise und „+n“.
 * Eingaben: Belegung und Kapazität. Rückgabe: Aufteilung mit Text „belegt/Kapazität“ oder `null` bei ungültigen Angaben.
 * Feature: F-54
 */
export function buildPlaceDots(event: Pick<SportEvent, 'participantCount' | 'capacity'>): PlaceDots | null {
  const { participantCount: taken, capacity } = event;
  if (!Number.isInteger(capacity) || capacity <= 0 || !Number.isInteger(taken) || taken < 0 || taken > capacity) return null;
  const shown = capacity <= maxDots ? capacity : maxDots - 1;
  const filled = Math.min(taken, shown);
  return { filled, open: shown - filled, more: capacity - shown, label: `${taken}/${capacity}` };
}

/**
 * Beschreibt den Preis pro Person kurz für das Preisfeld, zum Beispiel „Kostenlos“, „5 €“ oder „3,50 €“.
 * Eingaben: Kosten in Cent. Rückgabe: Text; ungültige Werte ergeben „Preis offen“.
 * Feature: F-54
 */
export function describeCardPrice(costCents: unknown): string {
  if (typeof costCents !== 'number' || !Number.isInteger(costCents) || costCents < 0) return 'Preis offen';
  if (costCents === 0) return 'Kostenlos';
  const euros = costCents % 100 === 0 ? String(costCents / 100) : (costCents / 100).toFixed(2).replace('.', ',');
  return `${euros} €`;
}
