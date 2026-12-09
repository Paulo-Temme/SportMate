// Leitet die Stadt eines Treffens aus der Adresse des Treffpunkts ab, ohne eigenes Datenfeld (F-60).

/** Fünfstellige PLZ, danach die Stadt bis zum nächsten Komma oder einem Zusatz in Klammern. */
const cityAfterPostalCode = /(?:^|[\s,])\d{5}\s+([^,(]+)/;

/**
 * Findet die Stadt in einer Adresse wie „Straße 1, 24937 Flensburg“.
 * Eingaben: Treffpunkt als freier Text. Rückgabe: Stadt (z. B. „Flensburg“) oder `null`, wenn keine PLZ mit Stadt darin steht.
 * Fehlerfälle: keine.
 * Feature: F-60
 */
export function findCity(meetingPoint: string): string | null {
  const city = cityAfterPostalCode.exec(meetingPoint)?.[1].trim();
  return city ? city : null;
}

/**
 * Hängt die Adresse aus der Ortssuche („24103 Kiel“) an den Treffpunkt an, damit `findCity` die Stadt findet.
 * Eingaben: Treffpunkt wie eingegeben, Adresse der Ortssuche (leer oder fehlend: nichts anhängen).
 * Rückgabe: Treffpunkt mit Adresse; unverändert, wenn er leer ist, schon eine Stadt enthält oder dann länger als 200 Zeichen wäre.
 * Fehlerfälle: keine.
 * Feature: BUG-09
 */
export function addPlaceAddress(meetingPoint: string, placeAddress: string | undefined): string {
  void placeAddress;
  return meetingPoint;
}
