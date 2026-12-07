// Belegungskalender einer Halle für mehrere Tage: Abschnitte je Zeitfenster als frei, belegt, angefragt oder bestätigt (F-49, NFR-7).
import { addDays, formatClock, parseClock, readBerlinClock } from './berlin-clock';
import { weekdayLabels, type OccupancyBlock, type OpeningSlot, type Weekday } from './venue-model';

/** Sicht auf die Belegung: Gruppen (nur frei/belegt) oder Betreiberin (mit Anfragen und Details). */
export type OccupancyPerspective = 'public' | 'operator';

/** Zustand eines Abschnitts. `occupied` nur in der öffentlichen Sicht. */
export type SegmentState = 'free' | 'occupied' | 'requested' | 'confirmed';

/** Abschnitt eines Tages mit Uhrzeiten "HH:MM". `detail` nur in der Betreibersicht. */
export type OccupancySegment = { start: string; end: string; state: SegmentState; detail?: string };

/** Ein Tag des Kalenders. `closed`: kein Zeitfenster an diesem Wochentag. */
export type OccupancyDay = { day: string; label: string; closed: boolean; segments: OccupancySegment[] };

type DayBlock = { start: number; end: number; status: 'requested' | 'confirmed'; detail?: string };

const segmentLabels: Readonly<Record<SegmentState, string>> = {
  free: 'Frei',
  occupied: 'Belegt',
  requested: 'Angefragt',
  confirmed: 'Bestätigt',
};

/**
 * Beschreibt den Zustand eines Abschnitts.
 * Eingaben: Zustand. Rückgabe: „Frei“, „Belegt“, „Angefragt“ oder „Bestätigt“.
 * Feature: F-49
 */
export function describeSegmentState(state: SegmentState): string {
  return segmentLabels[state];
}

function formatShortDay(day: string): string {
  return `${day.slice(8, 10)}.${day.slice(5, 7)}.`;
}

/**
 * Beschreibt den Zeitraum des Kalenders, z. B. „07.12. – 13.12.“.
 * Eingaben: erster Tag "YYYY-MM-DD", Anzahl Tage. Rückgabe: Text.
 * Feature: F-49
 */
export function describeDayRange(startDay: string, dayCount: number): string {
  return `${formatShortDay(startDay)} – ${formatShortDay(addDays(startDay, dayCount - 1))}`;
}

function toWeekday(day: string): Weekday {
  return (new Date(`${day}T12:00:00Z`).getUTCDay() || 7) as Weekday;
}

/**
 * Kurzname des Wochentags eines Tages, z. B. „Mo“.
 * Eingaben: Tag "YYYY-MM-DD". Rückgabe: Text.
 * Feature: F-49
 */
export function describeWeekday(day: string): string {
  return weekdayLabels[toWeekday(day)];
}

/**
 * Beschriftung eines Tages, z. B. „Mo, 07.12.“.
 * Eingaben: Tag "YYYY-MM-DD". Rückgabe: Text.
 * Feature: F-49
 */
export function describeDayLabel(day: string): string {
  return `${describeWeekday(day)}, ${formatShortDay(day)}`;
}

// Öffentlich zählen nur bestätigte Buchungen, ohne Details (NFR-7); eine Anfrage ist keine Belegung (FB-24).
function collectDayBlocks(blocks: readonly OccupancyBlock[], day: string, perspective: OccupancyPerspective): DayBlock[] {
  return blocks.flatMap((block) => {
    if (perspective === 'public' && block.status !== 'confirmed') return [];
    const start = readBerlinClock(block.startsAt);
    const end = readBerlinClock(block.endsAt);
    if (start.day !== day) return [];
    const endMinutes = end.day === day ? end.minutes : 24 * 60;
    return [{ start: start.minutes, end: endMinutes, status: block.status, detail: perspective === 'operator' ? block.detail : undefined }];
  });
}

function describeInterval(from: number, to: number, blocks: DayBlock[], perspective: OccupancyPerspective): Omit<OccupancySegment, 'start' | 'end'> {
  const covering = blocks.filter((block) => block.start < to && from < block.end);
  const confirmed = covering.filter((block) => block.status === 'confirmed');
  const winners = confirmed.length > 0 ? confirmed : covering;
  if (winners.length === 0) return { state: 'free' };
  if (perspective === 'public') return { state: 'occupied' };
  const details = winners.map((block) => block.detail).filter((detail): detail is string => Boolean(detail));
  const state: SegmentState = confirmed.length > 0 ? 'confirmed' : 'requested';
  return details.length > 0 ? { state, detail: details.join(' / ') } : { state };
}

function buildSlotSegments(slot: OpeningSlot, blocks: DayBlock[], perspective: OccupancyPerspective): OccupancySegment[] {
  const opens = parseClock(slot.opensAt) ?? 0;
  const closes = parseClock(slot.closesAt) ?? 0;
  const inner = blocks.flatMap((block) => [block.start, block.end]).filter((minute) => minute > opens && minute < closes);
  const bounds = [...new Set([opens, ...inner, closes])].sort((first, second) => first - second);
  const segments: OccupancySegment[] = [];
  for (let index = 0; index < bounds.length - 1; index += 1) {
    const segment = { start: formatClock(bounds[index]), end: formatClock(bounds[index + 1]), ...describeInterval(bounds[index], bounds[index + 1], blocks, perspective) };
    const previous = segments.at(-1);
    if (previous && previous.state === segment.state && previous.detail === segment.detail) previous.end = segment.end;
    else segments.push(segment);
  }
  return segments;
}

/**
 * Baut die Belegung für aufeinanderfolgende Tage ab `startDay` in Berliner Zeit.
 * Eingaben: Halle (Zeitfenster), Blöcke (angefragt/bestätigt), erster Tag, Sicht, Anzahl Tage (Standard 7).
 * Rückgabe: je Tag Beschriftung („Mo, 07.12.“), `closed` und Abschnitte innerhalb der Zeitfenster.
 * Öffentliche Sicht: nur „frei“/„belegt“ ohne Details; Betreibersicht: „frei“/„angefragt“/„bestätigt“ mit Details,
 * bei Überschneidung gewinnt „bestätigt“.
 * Feature: F-49
 */
export function buildOccupancyDays(
  venue: { openingHours: readonly OpeningSlot[] },
  blocks: readonly OccupancyBlock[],
  startDay: string,
  perspective: OccupancyPerspective,
  dayCount = 7,
): OccupancyDay[] {
  return Array.from({ length: dayCount }, (_, offset) => {
    const day = addDays(startDay, offset);
    const weekday = toWeekday(day);
    const slots = venue.openingHours.filter((slot) => slot.weekday === weekday).sort((first, second) => first.opensAt.localeCompare(second.opensAt));
    const dayBlocks = collectDayBlocks(blocks, day, perspective);
    return {
      day,
      label: describeDayLabel(day),
      closed: slots.length === 0,
      segments: slots.flatMap((slot) => buildSlotSegments(slot, dayBlocks, perspective)),
    };
  });
}
