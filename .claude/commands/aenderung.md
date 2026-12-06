---
description: Eine Änderung an der App frei beschreiben – neue Funktion, Änderung oder Entfernung – und komplett umsetzen lassen, inklusive Issues, Pull Requests, Doku und Abgabe
argument-hint: "<frei formulierter Wunsch, zum Beispiel: Treffen sollen eine Warteliste bekommen; die Freitextsuche fällt weg>"
---
Setze diesen Wunsch um: $ARGUMENTS

Du bist der Orchestrator. Das ist der Standard-Einstieg, wenn ein Mensch frei beschreibt, was die App können soll.
Du schreibst selbst keinen Anwendungscode. Am Ende passen App, Doku, Diagramme, Board und Abgabedokumente zusammen.

1. Lies `docs/vision.md`, `docs/backlog.md`, `docs/feedback.md`, `docs/architecture.md` und `docs/management/team.md`.
2. Zerlege den Wunsch in einzelne Vorhaben und ordne jedes einer Art zu:
   - **neu**: Funktion gibt es noch nicht → neue Story mit nächster freier F-Nummer (Epic wie bei `/epic`).
   - **ändern**: vorhandene Story F-XX verhält sich anders → Story bleibt, AKs werden geändert (alte und neue Fassung nennen).
   - **entfernen**: vorhandene Story F-XX fällt weg → Story wird Status „entfernt“ mit Datum und Grund, ihre AKs, Tests,
     Codeteile und Doku-Stellen werden aufgelistet (Code und Tests mit `grep` nach `F-XX` finden).
   Nenne je Vorhaben die Quelle (Feedback-ID, Ziel aus der Vision, Wunsch des Teams = „Annahme“) und den Bereich laut `team.md`.
   Widerspricht ein Vorhaben der Vision oder einer ADR: sage es mir, bevor du weitermachst.
3. planner: schreibe für jedes Vorhaben einen Spec-Entwurf nach `specs/_entwurf/F-XX.md` (Vorlage `specs/_vorlage/spec.md`,
   Feld „Art“ = neu / ändern / entfernen). Der Ordner ist nicht versioniert; so bleibt `develop` sauber, bis jede Story
   auf ihrem eigenen Branch landet. Prüfung je Entwurf wie in `/feature` Schritt 3.
   architect: prüfe nur lesend, ob ein Vorhaben die Architektur ändert (neue oder entfallende Bausteine, Datenmodell,
   neue Abhängigkeit). Ergebnis je Vorhaben: „keine Änderung“ oder „Architektur/ADR nötig: …“.
4. **STOPP – Sammelfreigabe.** Zeige mir in einer Übersicht je Vorhaben: Art, Story, Akzeptanzkriterien (bei „ändern“ alt → neu,
   bei „entfernen“ die wegfallenden AKs und Tests), betroffene Bausteine, betroffene Abgabedokumente.
   Ändert ein Vorhaben eine Architekturentscheidung, zeige das ausdrücklich: Diese Freigabe gilt dann auch für die ADR.
   Ich gebe frei, ändere oder streiche. Trage die Freigabe mit Datum und Namen (`git config user.name`) in jeden Entwurf ein.
   Diese Freigabe gilt in `/feature` als Spec-Freigabe, solange die AKs unverändert bleiben.
5. tracker: Issues für neue Stories anlegen (mit Marker, damit die Action `issues.yml` sie nach dem Merge übernimmt), geänderte Issues aktualisieren, entfernte Stories als Issue mit Label `aufgabe`
   („F-XX entfernen“) anlegen, Board-Status „Offen“. Nur GitHub, keine Dateien. Ich habe die Vorhaben in Schritt 4 freigegeben,
   das gilt als Freigabe für diese Issues. Trage die Issue-Nummern in die Entwürfe ein („Issue: #…“).
6. Backlog, Spec und Architektur ändern sich erst auf dem Branch der jeweiligen Story (`/feature` Schritt 2 und 3).
7. Setze die Vorhaben nacheinander mit `/feature F-XX` um, in der Reihenfolge aus Schritt 2 (Entfernungen zuerst, dann Änderungen,
   dann Neues). Jede Story bekommt ihren eigenen Branch und Pull Request. Die Spec-Freigabe aus Schritt 4 ersetzt den STOPP
   in `/feature` Schritt 4. Nach jeder Story: STOPP, damit ich pushe und `/pr F-XX` aufrufe; danach `git switch develop` und weiter mit der nächsten.
8. Nach der letzten Story: `/sync` (läuft am Ende jeder `/feature` schon mit; hier einmal `vollständig`), dann `make pdf`.
9. STOPP. Fasse zusammen: was neu, geändert, entfernt ist; welche Abgabedokumente und Diagramme sich geändert haben;
   Ergebnis des Auditors; offene Pull Requests; was nur ich tun kann.

Du führst niemals `git push`, `git pull` oder `git merge` aus.
