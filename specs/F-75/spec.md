# F-75: Keine doppelte Hallenanfrage mit identischen Angaben

Epic: E-7 Hallen finden und anfragen · Priorität: mittel · Größe: S
Art: ändern (F-33 Hallenanfrage) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Änderung
- Anlass: Wunsch Paulo 12.12.2026: Dieselbe Anfrage 1:1 darf nicht erneut gesendet werden (Spam).
- Bisher → neu: Gleiche Anfragen konnten beliebig oft gesendet werden → Eine Anfrage ist doppelt, wenn dieselbe anfragende Person für dieselbe Halle mit gleichem Beginn und gleichem Ende schon eine Anfrage mit Status „angefragt“ oder „bestätigt“ hat. Sie wird abgelehnt; Anfragen mit Status „abgelehnt“ oder „storniert“ blocken nicht.
- Andere Zeiten, andere Halle oder andere Person sind nie doppelt.

## Akzeptanzkriterien
- AK1 (Unit): `findDuplicateRequest(existing, input, requesterId)` liefert die doppelte Anfrage, wenn Halle, Beginn, Ende und Person gleich sind und der Status `requested` oder `confirmed` ist; sonst `null`. Fälle: gleiche Angaben + requested → doppelt; + confirmed → doppelt; + declined → nein; + cancelled → nein; anderes Ende (1 Minute) → nein; andere Halle → nein; andere Person → nein.
- AK2 (Unit): Zeiten werden als Zeitpunkt verglichen, nicht als Text (`2027-01-12T17:00:00+01:00` und `2027-01-12T16:00:00.000Z` sind gleich).
- AK3 (Integration, lokal): Gegeben `buildLocalServices`, Tom stellt eine gültige Anfrage. Wenn Tom exakt dieselbe noch einmal sendet. Dann wirft `createRequest` einen `VenueError` mit der Meldung „Diese Anfrage hast du schon gestellt.“ und es gibt weiterhin genau eine Anfrage. Nach Ablehnen durch die Betreiberin ist dieselbe Anfrage wieder erlaubt.
- AK4 (Komponente): Gegeben das Anfrageformular. Wenn die Meldung aus AK3 kommt. Dann steht sie sichtbar am Formular (wie andere Anfragefehler), ohne dass die Eingaben verloren gehen.

## Nicht enthalten
Supabase: dort schützt ein Datenbank-Eindeutigkeitsmerkmal (Migration, Besondere Vorsicht Schema) – nicht in dieser Story; im Supabase-Modus bleibt das Verhalten wie bisher. Keine Begrenzung der Anfragen pro Zeit (Rate-Limit).
