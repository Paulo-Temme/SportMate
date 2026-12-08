// Verschiebt das Ende eines Treffens, wenn sich der Beginn ändert (F-57).

const minutesPerDay = 24 * 60;
const maxDurationMinutes = 12 * 60;
const latestEndMinutes = minutesPerDay - 1;

function parseTime(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function formatTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * Berechnet das neue Ende, wenn der Beginn eines Treffens verschoben wird; die bisherige Dauer bleibt erhalten (F-57 AK1, AK3, AK4).
 * Ein Treffen endet am selben Tag, deshalb wird das Ende auf „23:59“ begrenzt.
 *
 * @param previousStart bisheriger Beginn als „HH:MM“
 * @param previousEnd bisheriges Ende als „HH:MM“
 * @param nextStart neuer Beginn als „HH:MM“
 * @returns neues Ende als „HH:MM“ (höchstens „23:59“); bei ungültiger bisheriger Dauer (Ende nicht nach dem Beginn,
 *   über 12 Std., unlesbar) oder unlesbarem neuen Beginn `previousEnd` unverändert. Wirft nicht.
 */
export function shiftEndTime(previousStart: string, previousEnd: string, nextStart: string): string {
  const start = parseTime(previousStart);
  const end = parseTime(previousEnd);
  const shiftedStart = parseTime(nextStart);
  if (start === null || end === null || shiftedStart === null) return previousEnd;
  const duration = end - start;
  if (duration <= 0 || duration > maxDurationMinutes) return previousEnd;
  return formatTime(Math.min(shiftedStart + duration, latestEndMinutes));
}
