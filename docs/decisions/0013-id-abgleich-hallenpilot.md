# ADR-0013: ID-Abgleich des Hallenpilots mit der Backlog-Gliederung E-7/E-8

Status: angenommen (Auftrag des Teams vom 07.12.2026) · Datum: 2026-12-07 · Rolle: Orchestrator-Auftrag (Merge `origin/develop`)

## Kontext
Der Hallenpilot (ADR-0011, ADR-0012) wurde auf dem lokalen `develop` unter den Story-IDs F-33 bis F-38 gebaut. Parallel hat
Renat im Backlog auf `origin/develop` (06.12.2026) die Epics E-7 „Hallen finden und anfragen“ und E-8 „Hallen anbieten und
Anfragen bearbeiten“ mit den Stories F-33 bis F-43 neu gegliedert. Dieselben Nummern stehen dort teils für andere Inhalte
(z. B. F-37 = Hallen auf Karte und Liste statt Belegung). Beim Merge gilt Renats Gliederung als Grundlage.

## Entscheidung
1. Renats IDs und AKs gelten. Die gebaute Umsetzung wird ihnen zugeordnet; zwei gebaute Inhalte ohne Entsprechung erhalten
   neue IDs (F-49, F-50).
2. Zuordnung alt → neu:

| Alt (Pilot) | Inhalt | Neu |
| --- | --- | --- |
| F-33 | Hallenanfrage stellen | F-33 (unverändert), Liste „Meine Anfragen“ zusätzlich F-40 AK1 |
| F-34 | Anfragen der eigenen Halle sehen | F-34 (unverändert) |
| F-35 AK1–AK4, AK6 | Bestätigen, Ablehnen, überlappende Anfrage gesperrt, nur der Betreiber der Halle entscheidet, Exclusion-Constraint | F-35 AK1, AK2, AK4, AK7, AK5 |
| F-35 AK5 | Stornieren | F-40 AK2 |
| F-36 AK1 | Betreiberrolle im Profil | F-42 AK2/AK4 |
| F-36 AK2–AK4 | Halle anlegen, prüfen, bearbeiten | F-43 AK7, AK2–AK4/AK8, AK1/AK6 |
| F-36 AK5 | Bereich „Hallen“ in Entdecken | F-37 AK1/AK2 |
| F-37 | Belegung einer Halle ansehen | F-49 (neu, E-8, Teilziel 8.4) |
| F-38 | Treffen mit gebuchter Halle | F-50 (neu, E-7, Teilziel 7.4) |

3. Ordner `specs/F-36` → `specs/F-43`, `specs/F-37` → `specs/F-49`, `specs/F-38` → `specs/F-50` (per `git mv`); neue Specs
   `specs/F-37`, `specs/F-40`, `specs/F-42`. Testnamen, Feature-ID-Kommentare und Doku tragen die neuen IDs.
4. Die Commit-Historie bleibt unverändert. Commits vor dem Abgleich (bis einschließlich Merge `1c0a886`) nennen die alten IDs;
   diese Tabelle ist der Schlüssel.
5. Abweichungen der Umsetzung von Renats AKs stehen im Backlog-Status je Story und in `abgabe/LUECKEN.md`; nur F-42 AK4
   (niemand vergibt sich die Betreiberrolle selbst) wird sofort korrigiert.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |
| Pilot-IDs behalten, Renats Stories umnummern | kein Umbenennen im Code | Renats Gliederung ist Teamstand und schon in der Abgabe verlinkt |
| Historie umschreiben (Rebase mit neuen IDs) | einheitliche IDs überall | Force-Push auf `develop`, gemeinsame Historie geht verloren |

## Folgen
- Alte IDs in Commit-Nachrichten und älteren Protokollen sind über diese Notiz auflösbar.
- ADR-0011 und ADR-0012 nennen noch die alten IDs im Text; beide tragen einen Hinweis auf diese Notiz.
