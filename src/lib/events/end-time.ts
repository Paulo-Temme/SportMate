// Verschiebt das Ende eines Treffens, wenn sich der Beginn ändert (F-57).

/**
 * Berechnet das neue Ende, wenn der Beginn eines Treffens verschoben wird (F-57 AK1, AK3, AK4).
 * Stub: gibt vorerst das bisherige Ende unverändert zurück, damit die Tests fehlschlagen.
 *
 * @param previousStart bisheriger Beginn als „HH:MM“
 * @param previousEnd bisheriges Ende als „HH:MM“
 * @param nextStart neuer Beginn als „HH:MM“
 * @returns neues Ende als „HH:MM“ (höchstens „23:59“); bei ungültiger bisheriger Dauer oder
 *   unlesbarem neuen Beginn `previousEnd` unverändert. Wirft nicht.
 */
export function shiftEndTime(previousStart: string, previousEnd: string, nextStart: string): string {
  void previousStart;
  void nextStart;
  return previousEnd;
}
