// Klappzustand der Hallen-Liste: höchstens eine Zeile ist offen.

/**
 * Zweck: Berechnet, welche Hallenzeile nach einem Klick offen ist.
 * Eingaben: openId – Kennung der aktuell offenen Halle oder null; clickedId – Kennung der angeklickten Halle.
 * Rückgabe: Kennung der danach offenen Halle oder null (alles zu).
 * Fehlerfälle: keine.
 * Feature-ID: F-37 (AK2a–AK2c)
 */
export function toggleVenueRow(openId: string | null, clickedId: string): string | null {
  void openId;
  void clickedId;
  throw new Error('F-37: noch nicht umgesetzt');
}
