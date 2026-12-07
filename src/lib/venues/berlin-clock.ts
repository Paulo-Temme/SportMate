// Uhrzeiten ("HH:MM") und Kalendertage in Berliner Zeit für Zeitfenster, Anfragen und Kalender (F-43, F-49).
import { toBerlinDay } from '../events/event-search';
import type { Weekday } from './venue-model';

const minuteMs = 60_000;
const clockPattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Lage eines Zeitpunkts in Berliner Zeit. */
export type BerlinClock = { day: string; weekday: Weekday; minutes: number };

/**
 * Liest eine Uhrzeit "HH:MM" (00:00–23:59).
 * Eingaben: Text. Rückgabe: Minuten seit Mitternacht oder `null` bei anderem Format.
 * Feature: F-43
 */
export function parseClock(text: string): number | null {
  const match = clockPattern.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/**
 * Formatiert Minuten seit Mitternacht als "HH:MM".
 * Eingaben: Minuten (0–1439). Rückgabe: Text.
 * Feature: F-43
 */
export function formatClock(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function readBerlinOffsetMinutes(moment: Date): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' })
    .formatToParts(moment)
    .find((part) => part.type === 'timeZoneName')?.value;
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name ?? '');
  if (!match) return 0;
  const sign = match[1] === '-' ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}

/**
 * Rechnet eine Berliner Wanduhrzeit in einen UTC-Zeitpunkt um.
 * Eingaben: Tag "YYYY-MM-DD", Uhrzeit "HH:MM". Rückgabe: ISO-Text in UTC; leerer Text bei unlesbarer Eingabe.
 * Feature: F-33, F-49
 */
export function toBerlinIso(day: string, clock: string): string {
  const minutes = parseClock(clock);
  const asUtc = Date.parse(`${day}T00:00:00Z`);
  if (minutes === null || Number.isNaN(asUtc)) return '';
  const localAsUtc = asUtc + minutes * minuteMs;
  // Der Versatz wird an der gesuchten Stelle selbst gelesen, damit Sommer- und Winterzeit stimmen.
  const firstGuess = localAsUtc - readBerlinOffsetMinutes(new Date(localAsUtc)) * minuteMs;
  return new Date(localAsUtc - readBerlinOffsetMinutes(new Date(firstGuess)) * minuteMs).toISOString();
}

/**
 * Liest Kalendertag, ISO-Wochentag und Uhrzeit eines Zeitpunkts in Berliner Zeit.
 * Eingaben: ISO-Zeitpunkt. Rückgabe: Lage in Berliner Zeit. Fehler: `RangeError` bei ungültigem Datum.
 * Feature: F-33, F-49
 */
export function readBerlinClock(iso: string): BerlinClock {
  const moment = new Date(iso);
  const day = toBerlinDay(moment);
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(moment);
  const pick = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? '0');
  const weekday = (new Date(`${day}T12:00:00Z`).getUTCDay() || 7) as Weekday;
  return { day, weekday, minutes: pick('hour') * 60 + pick('minute') };
}

/**
 * Verschiebt einen Kalendertag um ganze Tage.
 * Eingaben: Tag "YYYY-MM-DD", Anzahl (negativ = zurück). Rückgabe: neuer Tag "YYYY-MM-DD".
 * Feature: F-49
 */
export function addDays(day: string, count: number): string {
  const noon = new Date(`${day}T12:00:00Z`);
  noon.setUTCDate(noon.getUTCDate() + count);
  return noon.toISOString().slice(0, 10);
}
