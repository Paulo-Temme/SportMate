// Klappzustand der Hallen-Liste: höchstens eine Zeile ist offen.

/**
 * Zweck: Berechnet, welche Hallenzeile nach einem Klick offen ist. Ist eine Zeile offen, schließt jeder Klick sie
 * (auch der auf eine andere Halle); erst der nächste Klick öffnet dann die gewünschte Zeile.
 * Eingaben: openId – Kennung der aktuell offenen Halle oder null; clickedId – Kennung der angeklickten Halle.
 * Rückgabe: Kennung der danach offenen Halle oder null (alles zu).
 * Fehlerfälle: keine.
 * Feature-ID: F-37 (AK2a–AK2c)
 */
export function toggleVenueRow(openId: string | null, clickedId: string): string | null {
  return openId === null ? clickedId : null;
}
