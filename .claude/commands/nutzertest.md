---
description: End-User-Test mit echten Personen vorbereiten oder auswerten
argument-hint: "vorbereiten <runde> | auswerten <Ordner der Runde>"
---
Nutzertest: $ARGUMENTS

Du bist der Orchestrator.

Bei "vorbereiten":
1. usability (Modus vorbereiten): Leitfaden, Aufgaben, SUS-Bogen und Protokollvorlage in `docs/testing/nutzertests/<datum>-<runde>/`.
   Prüfung: jede Aufgabe hat ein Erfolgskriterium und eine Story-ID; die SUS-Aussagen sind vollständig (10).
2. STOPP. Zeige mir Aufgaben, gewünschte Rollen der Testpersonen und die Checkliste für den Termin.
   Erinnere mich: je Person ein Protokoll nach Vorlage in `protokolle/` ablegen (Stichpunkte oder Foto-Abschrift genügen).

Bei "auswerten":
1. Frage, falls nicht angegeben: Wann und wie (persönlich, online) wurde getestet, mit welcher Version (Adresse, Commit)?
   Waren alle Personen echte Personen außerhalb des Teams? Wenn nein: diese Protokolle als Pilotlauf kennzeichnen.
2. usability (Modus auswerten): `auswertung.md` mit berechneten Werten.
3. analyst: übernimm die zurückgegebenen Aussagen ins Feedback-Register (wie bei `/feedback`, Rohmaterial = Protokolle).
4. STOPP. Zeige mir Befunde nach Schwere, SUS-Wert und vorgeschlagene Konsequenzen. Ich entscheide je Konsequenz.
5. Trage meine Entscheidungen ein wie in `/feedback` Schritt 4. Bugs: Eintrag in `docs/testing/fehlerprotokoll.md`
   über den Orchestrator, danach legt der tracker je Bug ein Issue an (Label `bug`, Bereich `qa`, Milestone der nächsten Präsentation).
6. Kein Abgleich hier (A-02): die Abgabe zieht beim `/sync` vor der nächsten Abgabe nach.
