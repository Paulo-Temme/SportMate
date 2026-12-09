// Belegungsraster einer Halle: Tage als Zeilen, volle Stunden als Spalten, jede Zelle aus zwei halben Stunden (F-49 Fassung 2).
import { addDays, formatClock, parseClock, readBerlinClock } from './berlin-clock';
import { describeDayLabel, describeSegmentState, describeWeekday, type OccupancyDay, type OccupancySegment, type SegmentState } from './occupancy-calendar';
import type { OccupancyBlock } from './venue-model';

/** Zustand einer halben Stunde: wie `SegmentState` plus `closed` (außerhalb der Öffnungszeiten). */
export type GridCellState = 'free' | 'occupied' | 'requested' | 'confirmed' | 'closed';

/** Halbe Stunde einer Zelle, Uhrzeiten "HH:MM" (z. B. "18:00"–"18:30"). `detail` nur in der Betreibersicht. */
export type GridHalf = { start: string; end: string; state: GridCellState; detail?: string };

/** Zelle einer vollen Stunde `hour` (0–23): erste und zweite Hälfte sowie Text für Screenreader (`label`, siehe `describeGridCell`). */
export type GridCell = { hour: number; halves: [GridHalf, GridHalf]; label: string };

/** Zeile eines Tages: `day` "YYYY-MM-DD", `label` z. B. "Mo, 07.12.", `shortWeekday` z. B. "Mo"; `cells` hat je Stundenspalte eine Zelle, in Spaltenreihenfolge. */
export type GridRow = { day: string; label: string; shortWeekday: string; cells: GridCell[] };

/** Raster: `hours` sind die Stundenspalten aufsteigend, `rows` je Tag eine Zeile, `empty` ist wahr, wenn kein Tag Abschnitte hat (dann `hours` leer). */
export type OccupancyGrid = { hours: number[]; rows: GridRow[]; empty: boolean };

/** Text im Raster, wenn kein Tag Öffnungszeiten hat (AK8). */
export const emptyGridText = 'Keine Öffnungszeiten in diesen 7 Tagen';

/** Text unter dem Raster der Betreibersicht, wenn die Liste leer ist (AK11). */
export const noOperatorEntriesText = 'Keine Anfragen in diesen 7 Tagen';

const halfHourMinutes = 30;
const hourMinutes = 60;

/**
 * Zustandswort für Legende und Zellen, z. B. „Belegt“ oder „Geschlossen“ (einzige Quelle der Zustandswörter, REV-09).
 * Eingaben: Zustand einer Zelle. Rückgabe: Text mit großem Anfangsbuchstaben.
 * Feature: F-49
 */
export function describeGridState(state: GridCellState): string {
  return state === 'closed' ? 'Geschlossen' : describeSegmentState(state);
}

// Rangfolge für REV-05: eine Hälfte zeigt den stärksten Zustand der Abschnitte, die sie überlappen.
const stateRank: Readonly<Record<SegmentState, number>> = { free: 0, requested: 1, occupied: 2, confirmed: 2 };

function readMinutes(clock: string): number {
  return parseClock(clock) ?? 0;
}

// Stundenspalten von der abgerundeten frühesten Öffnung bis zur aufgerundeten spätesten Schließung (exklusive).
function collectHours(days: readonly OccupancyDay[]): number[] {
  const segments = days.flatMap((day) => day.segments);
  if (segments.length === 0) return [];
  const first = Math.floor(Math.min(...segments.map((segment) => readMinutes(segment.start))) / hourMinutes);
  const last = Math.ceil(Math.max(...segments.map((segment) => readMinutes(segment.end))) / hourMinutes);
  return Array.from({ length: last - first }, (_, offset) => first + offset);
}

function buildHalf(segments: readonly OccupancySegment[], startMinutes: number): GridHalf {
  const endMinutes = startMinutes + halfHourMinutes;
  const base = { start: formatClock(startMinutes), end: formatClock(endMinutes) };
  const overlapping = segments.filter((segment) => readMinutes(segment.start) < endMinutes && startMinutes < readMinutes(segment.end));
  if (overlapping.length === 0) return { ...base, state: 'closed' };
  const strongest = Math.max(...overlapping.map((segment) => stateRank[segment.state]));
  const winners = overlapping.filter((segment) => stateRank[segment.state] === strongest);
  const details = winners.map((segment) => segment.detail).filter((detail): detail is string => Boolean(detail));
  const state = winners[0].state;
  return details.length > 0 ? { ...base, state, detail: details.join(' / ') } : { ...base, state };
}

function buildRow(day: OccupancyDay, hours: readonly number[]): GridRow {
  const shortWeekday = describeWeekday(day.day);
  const cells = hours.map((hour): GridCell => {
    const halves: [GridHalf, GridHalf] = [
      buildHalf(day.segments, hour * hourMinutes),
      buildHalf(day.segments, hour * hourMinutes + halfHourMinutes),
    ];
    return { hour, halves, label: describeGridCell(shortWeekday, hour, halves) };
  });
  return { day: day.day, label: day.label, shortWeekday, cells };
}

function describeState(half: GridHalf): string {
  const word = describeGridState(half.state).toLowerCase();
  return half.detail ? `${word} · ${half.detail}` : word;
}

/**
 * Baut das Raster aus den Tagen von `buildOccupancyDays`.
 *
 * Zweck: Tage × Stunden als Tabelle darstellbar machen (AK6–AK8).
 * Eingaben: Tage (öffentliche oder Betreibersicht), in Anzeigereihenfolge; deren Verhalten bleibt unverändert.
 * Rückgabe: `OccupancyGrid`.
 * - Spalten (AK6): von der abgerundeten frühesten Öffnungsstunde bis zur aufgerundeten spätesten Schließstunde
 *   (exklusive) über alle Abschnitte aller Tage, z. B. 16:00–22:00 und 10:00–14:00 ergibt 10, 11, …, 21.
 * - Zeilen: eine je Tag in Eingabereihenfolge, `label` aus dem Tag, `shortWeekday` der Kurzname des Wochentags.
 * - Zellen (AK6, AK7): je Spalte genau eine, zwei Hälften. Außerhalb von Abschnitten `closed`, sonst der Zustand des
 *   stärkste Zustand aller Abschnitte, die die Hälfte überlappen (belegt/bestätigt vor angefragt vor frei, REV-05); `detail` kommt
 *   von den siegenden Abschnitten.
 *   Ein geschlossener Tag besteht nur aus `closed`-Zellen.
 * - `label` jeder Zelle kommt von `describeGridCell`.
 * - `empty` (AK8): wahr, wenn kein Tag Abschnitte hat; dann gibt es keine Spalten und Zellen, die Zeilen bleiben.
 * Fehlerfälle: keine; eine leere Eingabe ergibt ein leeres Raster ohne Zeilen.
 * Feature: F-49
 */
export function buildOccupancyGrid(days: readonly OccupancyDay[]): OccupancyGrid {
  const hours = collectHours(days);
  const rows = days.map((day) => buildRow(day, hours));
  return { hours, rows, empty: hours.length === 0 };
}

/**
 * Beschreibt eine Zelle für Screenreader (AK7, AK8).
 *
 * Zweck: eine Beschriftung je Zelle, die Farbe nicht voraussetzt (Q1).
 * Eingaben: Kurzname des Wochentags (z. B. "Mo"), Stunde (0–23), die zwei Hälften der Zelle.
 * Rückgabe: Text mit Zustandswörtern klein: frei, belegt, angefragt, bestätigt, geschlossen.
 * - Gleiche Zustände beider Hälften: "Mo 18:00–19:00 belegt"; geschlossen: "Mo 10:00–11:00 geschlossen".
 * - Verschiedene Zustände: "Mo 18:00–18:30 frei, 18:30–19:00 belegt".
 * - Mit Detail (Betreibersicht): wird mit " · " an den Zustand gehängt, "Mo 20:00–21:00 angefragt · Tom · 6 Personen · Badminton".
 *   Bei verschiedenen Zuständen steht das Detail hinter dem Zustand seiner Hälfte.
 * Fehlerfälle: keine.
 * Feature: F-49
 */
export function describeGridCell(shortWeekday: string, hour: number, halves: readonly [GridHalf, GridHalf]): string {
  const [first, second] = halves;
  if (first.state === second.state && first.detail === second.detail) {
    return `${shortWeekday} ${formatClock(hour * hourMinutes)}–${formatClock((hour + 1) * hourMinutes)} ${describeState(first)}`;
  }
  return `${shortWeekday} ${first.start}–${first.end} ${describeState(first)}, ${second.start}–${second.end} ${describeState(second)}`;
}

/**
 * Listet Anfragen und Buchungen der Betreibersicht als Textzeilen (AK11).
 *
 * Zweck: Liste „Anfragen und Buchungen in diesen 7 Tagen“ unter dem Raster, auch für Anfragen, die eine Buchung überlappen.
 * Eingaben: Blöcke der Betreibersicht; `startDay` "YYYY-MM-DD" (erster Tag); `dayCount` Anzahl Tage.
 * Rückgabe: ein Eintrag je Block, nur Blöcke mit `detail`, deren Beginn (Berliner Zeit) in [startDay, startDay + dayCount) liegt,
 *   nach Beginn aufsteigend sortiert. Text: "<Wochentag>, <TT.MM.> <HH:MM>–<HH:MM> <angefragt|bestätigt> · <detail>",
 *   z. B. "Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball". Ohne Treffer eine leere Liste
 *   (die Oberfläche zeigt dann `noOperatorEntriesText`).
 * Fehlerfälle: keine; leere Eingabe ergibt eine leere Liste.
 * Feature: F-49 AK11
 */
export function listOperatorEntries(blocks: readonly OccupancyBlock[], startDay: string, dayCount: number): string[] {
  const endDay = addDays(startDay, dayCount);
  return blocks
    .filter((block) => block.detail !== undefined)
    .map((block) => ({ block, start: readBerlinClock(block.startsAt), end: readBerlinClock(block.endsAt) }))
    .filter(({ start }) => start.day >= startDay && start.day < endDay)
    .sort((first, second) => first.block.startsAt.localeCompare(second.block.startsAt))
    .map(({ block, start, end }) => {
      const endMinutes = end.day === start.day ? end.minutes : 24 * hourMinutes;
      const word = describeSegmentState(block.status).toLowerCase();
      return `${describeDayLabel(start.day)} ${formatClock(start.minutes)}–${formatClock(endMinutes)} ${word} · ${block.detail}`;
    });
}
