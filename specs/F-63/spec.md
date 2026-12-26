# F-63: Teilnehmende melden und blockieren, Sperre ab 3 Meldungen

Epic: E-9 Vertrauen, Recht und Bedienbarkeit · Priorität: mittel · Größe: M
Art: neu · Issue: #62
Status: freigegeben am 09.12.2026 von nife1060 (Auftrag im Chat; Sperrgrenze 3 verschiedene Meldende, automatisch – Entscheidung des Menschen im Chat)

## Story
Als Organisatorin möchte ich Personen, die sich wiederholt eintragen und nicht erscheinen, melden und blockieren, damit sie meine Treffen nicht mehr belegen.

## Herkunft
Quelle: Wunsch des Teams vom 09.12.2026 (Annahme, nicht validiert); Bezug FB-55 (Plätze freihalten).
Stakeholder: Organisatorinnen, Teilnehmende.
Begründung: No-Shows blockieren Plätze; wiederholtes Fehlverhalten soll Folgen haben.

## Szenario
Kim trägt sich bei Alex’ Fußballtreffen ein und erscheint zweimal nicht. Alex öffnet über die Teilnehmerliste Kims Profil, meldet „Nicht erschienen“ und blockiert Kim. Kim wird aus Alex’ kommendem Treffen entfernt und kann keinem Treffen von Alex mehr beitreten. Melden zwei weitere Personen Kim, ist Kims Konto gesperrt.

## Akzeptanzkriterien (funktional)
- AK1 (Unit + Komponente): Gegeben Alex hat Kim blockiert. Wenn Kim einem Treffen von Alex beitreten will, dann erscheint „Beitritt zu diesem Treffen nicht möglich.“.
- AK2 (Unit): Gegeben Kim ist in Alex’ kommendem Treffen. Wenn Alex Kim blockiert, dann ist Kim nicht mehr in der Teilnehmerliste; vergangene, abgesagte und fremde Treffen bleiben unverändert.
- AK3 (Unit + Komponente): Das eigene Profil zeigt „Blockierte Personen“ mit „Freigeben“; nach dem Freigeben kann Kim wieder beitreten.
- AK4 (Unit): Sich selbst blockieren ergibt „Du kannst dich nicht selbst blockieren.“.
- AK5 (Unit + Komponente): „Melden“ verlangt einen Grund (Nicht erschienen, Unangemessenes Verhalten, Spam oder Fake, Sonstiges), Text optional bis 500 Zeichen; danach „Danke, deine Meldung ist eingegangen.“.
- AK6 (Unit): Ohne gemeinsames Treffen: „Melden geht nur, wenn ihr gemeinsam in einem Treffen wart.“.
- AK7 (Unit): Zweite Meldung derselben Person: „Du hast diese Person bereits gemeldet.“; sich selbst melden: „Du kannst dich nicht selbst melden.“.
- AK8 (Unit + Komponente): Ab 3 Meldungen verschiedener Personen ist das Konto gesperrt: Beitreten und Erstellen ergeben „Dein Konto ist wegen mehrerer Meldungen gesperrt.“, das eigene Profil zeigt den Hinweis.

## Randbedingungen
- Supabase: Regeln in der Datenbank (Trigger auf `participations` und `events`, RPCs), Migration `0010`.
- Meldungen sind für Konten nicht lesbar; die gemeldete Person erfährt nicht, wer gemeldet hat.

## Nicht enthalten
- Oberfläche für das Projektteam zum Prüfen von Meldungen und Entsperren (vorerst SQL Editor).
- Blockierte Personen sehen die Treffen weiterhin auf der Karte.

## Entwurf
- Kernlogik: `src/lib/moderation/moderation-model.ts`, `moderation-error.ts`.
- Datenzugriff: `moderation-repository.ts`, `local-moderation-store.ts`, `local-moderation-repository.ts`, `supabase-moderation-repository.ts`; `LocalEventRepository` prüft Sperre und Blockierung; `DataServices.moderation`.
- Oberfläche: `src/components/moderation/*`, `src/hooks/use-blocked-users.ts`, eingebunden in öffentliches und eigenes Profil.
- Datenmodell: `profiles.banned_at`, Tabellen `user_blocks`, `user_reports`.
