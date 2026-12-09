---
description: Pull Request für eine fertige Story öffnen, nachdem der Branch gepusht ist
argument-hint: "F-XX"
---
Öffne den Pull Request für: $ARGUMENTS

Du bist der Orchestrator.

1. Prüfe, dass `/feature` für diese Story abgeschlossen ist: `specs/F-XX/review.md` endet mit Freigabe, `make check` grün,
   Arbeitsstand sauber. Sonst stoppe und sage mir, was fehlt.
2. Prüfe, ob der Branch auf GitHub liegt (`git ls-remote --heads origin $(git branch --show-current)`).
   Wenn nicht: stoppe und nenne mir den Befehl `git push -u origin <branch>`. Den Push mache ich selbst.
3. tracker (Auftrag pr F-XX). Prüfung: PR-Adresse vorhanden, PR enthält `Closes #<Issue>`, Reviewer ist eine andere Person als ich.
4. STOPP. Nenne mir die PR-Adresse und erinnere mich:
   - die zweite Person reviewt im PR nach `docs/review-leitfaden.md` und gibt frei,
   - gemergt wird erst nach Freigabe und grüner CI, durch einen Menschen,
   - nach dem Merge reicht ein Satz wie „ist gemergt“: der tracker schließt das Issue und setzt die Story auf „umgesetzt“; die Doku zieht beim `/sync` vor der nächsten Abgabe nach.
