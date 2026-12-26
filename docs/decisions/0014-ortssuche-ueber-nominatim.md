# ADR-0014: Ortssuche über Nominatim

Status: angenommen (Renat Schentler, Sammelfreigabe `/aenderung` vom 07.12.2026) · Datum: 2026-12-08 · Rolle: Orchestrator im Auftrag (architect)

## Kontext
F-52 (Issue #4) soll beim Erstellen eines Treffens PLZ, Ort und optional Straße in einen Kartenpunkt übersetzen, damit die Nadel
nicht von Flensburg aus verschoben werden muss. Dafür braucht die App einen Geocoding-Dienst. Randbedingungen: kein Budget, keine
Schlüssel im Code (CLAUDE.md), Kartendaten kommen schon aus OpenStreetMap (ADR-0004), Demo-Modus und Tests laufen ohne Netz (ADR-0010).

Die Nutzungsregeln des öffentlichen Dienstes stehen in der „Nominatim Usage Policy (aka Geocoding Policy)“ der OpenStreetMap
Foundation, https://operations.osmfoundation.org/policies/nominatim/ (gelesen am 08.12.2026). Für uns wichtig:
- höchstens 1 Anfrage pro Sekunde, gezählt je Anwendung, nicht je Person;
- die Anwendung muss sich über HTTP-Referer oder User-Agent ausweisen;
- Autovervollständigung (Suche beim Tippen) ist ausdrücklich verboten;
- Quellenangabe sichtbar anzeigen, die Daten stehen unter der ODbL;
- gleiche Anfragen nicht wiederholt senden (Zwischenspeichern), eine App muss auf Wunsch der OSMF jederzeit abschaltbar sein;
- die Regeln können sich ohne Ankündigung ändern, der Zugang kann entzogen werden.

## Entscheidung
1. Die App nutzt den öffentlichen Nominatim-Dienst (`https://nominatim.openstreetmap.org/search`, JSON) direkt aus dem Browser.
2. Zugriff nur hinter der Schnittstelle `PlaceSearch` im Datenzugriff (`src/lib/geocoding/`): Nominatim-Umsetzung für den echten
   Betrieb, feste Beispielliste für Demo-Modus und Tests. `data-services` wählt die Umsetzung wie bei den Repositories (ADR-0003).
3. Einhaltung der Regeln im Code: Anfrage nur auf Knopfdruck oder Enter, nie beim Tippen; Drossel auf höchstens 1 Anfrage pro
   Sekunde; gleiche Anfrage wird aus einem Zwischenspeicher im Arbeitsspeicher beantwortet; `countrycodes=de`, `limit=1`,
   `accept-language=de`; Zeitüberschreitung nach 8 s.
4. Ausweis: Der Browser sendet den Referer der App mit (ein eigener User-Agent lässt sich aus dem Browser nicht setzen).
5. Quellenangabe „Suche: © OpenStreetMap-Mitwirkende“ neben dem Knopf „Suchen“.
6. Abschalten ohne Codeänderung: Ist die öffentliche Einstellung `NEXT_PUBLIC_PLACE_SEARCH` auf `off` gesetzt, nutzt die App eine
   Umsetzung, die immer „nicht erreichbar“ meldet; die Karte bleibt von Hand bedienbar (AK6). Das braucht einen neuen Build mit
   geänderter Einstellung, aber keine Softwareänderung.
7. Datensparsamkeit: An den Dienst gehen nur PLZ, Ort und Straße, keine Konto- oder Treffendaten. Die Straße wird nicht gespeichert.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |
| Photon (Komoot, ebenfalls OSM-Daten) | erlaubt Suche beim Tippen | Autovervollständigung ist laut Spec nicht enthalten; öffentlicher Dienst ohne zugesicherte Verfügbarkeit, gleicher Abhängigkeitsgrad |
| Kommerzielle Dienste mit Schlüssel | Verfügbarkeit vertraglich, höhere Grenzen | Schlüssel im Browser wäre öffentlich oder braucht eigenen Server; Kosten; weitere Datenweitergabe an Dritte |
| Eigene PLZ-Liste im Code | kein externer Dienst, offline | keine Straßensuche, Liste muss gepflegt und lizenziert werden, Ort ohne PLZ schwer abbildbar |
| Eigener Nominatim-Server | volle Kontrolle | Betrieb und Speicherbedarf weit über dem Projektumfang |

## Konsequenzen
- Neue externe Abhängigkeit: fällt der Dienst aus oder wird der Zugang entzogen, erscheint „Suche gerade nicht möglich – verschiebe
  die Karte selbst.“; Erstellen bleibt möglich. Verteilungssicht und Komponentendiagramm nennen den Dienst.
- PLZ, Ort und Straße gehen zusammen mit der IP-Adresse der Person an die OpenStreetMap Foundation. Das gehört in die
  Datenschutzerklärung (F-45, umgesetzt).
- Die Grenze 1 Anfrage pro Sekunde gilt für die ganze App; die Drossel im Browser schützt nur je Person. Bei mehr Nutzung als im
  Projekt (Pilot) neu prüfen: eigener Proxy mit Zwischenspeicher oder kommerzieller Dienst.
- Neu prüfen, wenn sich die Nutzungsregeln ändern oder Autovervollständigung gewünscht wird.
