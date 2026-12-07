// Belegungsraster einer Halle: Tage als Zeilen, volle Stunden als Spalten, jede Zelle aus zwei halben Stunden (F-49 Fassung 2).
import type { OccupancyDay } from './occupancy-calendar';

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

/**
 * Baut das Raster aus den Tagen von `buildOccupancyDays`.
 *
 * Zweck: Tage × Stunden als Tabelle darstellbar machen (AK6–AK8).
 * Eingaben: Tage (öffentliche oder Betreibersicht), in Anzeigereihenfolge; deren Verhalten bleibt unverändert.
 * Rückgabe: `OccupancyGrid`.
 * - Spalten (AK6): von der abgerundeten frühesten Öffnungsstunde bis zur aufgerundeten spätesten Schließstunde
 *   (exklusive) über alle Abschnitte aller Tage, z. B. 16:00–22:00 und 10:00–14:00 ergibt 10, 11, …, 21.
 * - Zeilen: eine je Tag in Eingabereihenfolge, `label` aus dem Tag, `shortWeekday` die ersten zwei Buchstaben des Labels.
 * - Zellen (AK6, AK7): je Spalte genau eine, zwei Hälften. Außerhalb von Abschnitten `closed`, sonst der Zustand des
 *   Abschnitts, der die Hälfte abdeckt (`free`, `occupied`, `requested`, `confirmed`); `detail` wird übernommen.
 *   Ein geschlossener Tag besteht nur aus `closed`-Zellen.
 * - `label` jeder Zelle kommt von `describeGridCell`.
 * - `empty` (AK8): wahr, wenn kein Tag Abschnitte hat; dann gibt es keine Spalten und Zellen, die Zeilen bleiben.
 * Fehlerfälle: keine; eine leere Eingabe ergibt ein leeres Raster ohne Zeilen.
 * Feature: F-49
 */
export function buildOccupancyGrid(days: readonly OccupancyDay[]): OccupancyGrid {
  void days;
  throw new Error('noch nicht umgesetzt');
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
  void shortWeekday;
  void hour;
  void halves;
  throw new Error('noch nicht umgesetzt');
}
