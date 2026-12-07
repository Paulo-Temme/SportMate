# F-XX: <Titel der Story>

Epic: E-XX <Name> · Priorität: hoch | mittel | niedrig · Größe: S | M | L
Art: neu | ändern | entfernen · Issue: #<Nummer>
Status: Entwurf | freigegeben am <Datum> von <Name>

## Änderung oder Entfernung (nur bei Art „ändern“ oder „entfernen“)
- Anlass: <Wunsch, Feedback-ID oder Entscheidung, Datum>
- Bisherige AKs → neue AKs: <AK2 alt: … → AK2 neu: …> oder „entfällt“
- Wegfallende Tests (Datei und Testname): <…>  – nur diese darf der tester löschen
- Wegfallender oder geänderter Code (Dateien, Funktionen): <…>
- Betroffene Doku und Diagramme: <docs/…, docs/diagramme/…, abgabe/…>

## Story
Als <Rolle> möchte ich <Ziel>, damit <Nutzen>.

## Herkunft
Quelle: <FB-XX, Ziel Z1 aus der Vision oder "Annahme des Teams, nicht validiert">
Stakeholder: <wer will das>
Begründung: <warum gibt es diese Anforderung, in einem Satz>

## Szenario
<Ein konkretes Beispiel in zwei bis vier Sätzen: wer macht was, in welcher Situation, mit welchem Ergebnis.>

## Akzeptanzkriterien (funktional)
Form: `- AKn (Ebene): Gegeben ... Wenn ... Dann ...` mit konkreten Werten. Ebene: Unit | Integration | E2E | manuell.
- AK1 (Unit): Gegeben <Ausgangslage>. Wenn <Aktion mit Beispielwert>. Dann <prüfbares Ergebnis>.
- AK2 (Integration):
- AK3 (Unit, Fehlerfall):

## Qualitätsanforderungen
Nur eintragen, was messbar ist. Sonst leer lassen.
- Q1 (zum Beispiel Antwortzeit, Sicherheit, Bedienbarkeit):

## Randbedingungen
-

## Nicht enthalten
-

## Entwurf
Betroffene Bausteine und Schnittstellen aus `docs/architecture.md`:
Neue oder geänderte Dateien:
Öffentliche Funktionen (Name, Eingaben, Rückgabe, Fehlerfälle):
Änderungen am Datenmodell:

## Oberfläche
Nur bei Stories mit Oberfläche. Zustände: leer, lädt, Fehler, Erfolg. Bedienung mit Tastatur möglich.

## Offene Fragen
-

## Manuelle Testfälle
Für Kriterien der Ebene "manuell" und für die Abnahme durch den Menschen.

| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK1 | | | | |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | | | |

## Änderungen
Änderungen nach der Freigabe, mit Datum und Auslöser (zum Beispiel FB-07).
