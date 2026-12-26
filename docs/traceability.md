# Nachvollziehbarkeit

Erzeugt von `make trace`. Nicht von Hand ändern.

## Feedback → Story

| Feedback | Aussage | Konsequenz | Stories | Status |
| --- | --- | --- | --- | --- |
| FB-01 | 3 von 4 finden Mitspieler „gar nicht – ich finde oft niemanden“; Schwierigkeit spontan Leute zu finden: 4 von 4 mit 4 oder 5 (von 5). | Kernumfang Finden, Erstellen, Beitreten bleibt Must; stützt H-1 | F-05, F-17, F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-02 | In den letzten 3 Monaten fiel Sport wegen fehlender Mitspieler/Platz aus: 3× „1–2 Mal“, 1× „öfter als 5 Mal“. | keine Änderung, stützt H-1 | – | entschieden (Renat Schentler, 26.12.2026) |
| FB-03 | Vor einem Treffen mit Fremden wollen sie wissen: Altersgruppe 3/4, Spielniveau 2/4, Anzahl Teilnehmende 2/4, genauer Ort 2/4. Bewertungen nennt niemand. | Details und Filter für Alter/Niveau/Plätze/Ort; Bewertungen verworfen, weil 0 von 4 Nennungen | F-07, F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-04 | Entfernung für spontanes Treffen: bis 2 km 1×, bis 5 km 2×, bis 10 km 1×. | Umkreis 2/5/10/20 km, Standard 5 km | F-10 | entschieden (Renat Schentler, 26.12.2026) |
| FB-05 | Würden ein Treffen in einer App einstellen: 3× „Ja“, 1× „Vielleicht“. | Treffen erstellen Must; stützt H-3a | F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-06 | Hinderungsgrund: „Die angst das niemand mit macht“. | Mindestteilnehmerzahl mit Status und Hinweis an Organisator | F-25, F-27 | entschieden (Renat Schentler, 26.12.2026) |
| FB-07 | Was am meisten nervt: Mitspieler finden 2×, freien Platz finden/buchen 1×, gemeinsamen Termin finden 1×. | Buchung ist Nebenproblem (1/4): Buchungspilot nur Could; Priorität überholt durch ADR-0011 (Should, Teamentscheidung ohne Nutzerbeleg) | F-33 | entschieden (Renat Schentler, 26.12.2026) |
| FB-08 | Platz zuletzt gebucht: 2× „noch nie“, 2× „länger her“; Bezahlung: 2× eine Person zahlt, andere schicken Geld (PayPal), 1× online beim Betreiber. | verworfen: Bezahlung/Kostenaufteilung in der App, weil bestehende Lösung genügt und kein Bedarf genannt wurde. Die Stripe-Demo (F-64 ff., ADR-0015) ist eine Annahme des Teams, keine Folge dieser Aussage | – | entschieden (Renat Schentler, 26.12.2026) |
| FB-09 | Haben bisher keine Apps/Websites zum Finden von Mitspielern genutzt („nein“, 2 ohne Angabe). | keine Änderung, kein Vorbild für Wettbewerb ableitbar | – | entschieden (Renat Schentler, 26.12.2026) |
| FB-10 | App muss leisten: „das man wirklich leute kennen lernt und sich trifft“. | stützt Fokus auf Beitreten mit Fremden; H-5 | F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-11 | Niemand hat eine Kontaktmöglichkeit für einen 10-Minuten-Prototyptest hinterlassen (0 von 4). | keine Story; Nutzertest muss anders rekrutiert werden (erster Test: NT1, 08.12.2026) | – | entschieden (Renat Schentler, 26.12.2026) |
| FB-12 | Ohne Niveauangabe geht sie nicht hin: „Ich muss vorher sehen, ob Anfänger willkommen sind.“ | Niveau Pflichtangabe und sichtbar; Hinweis „Anfänger willkommen“ | F-12, F-13, F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-13 | Ein Kartenpunkt reicht nicht, sie braucht Eingang oder klaren Treffpunkt (z. B. „am nördlichen Tor“). | Treffpunkttext Pflichtfeld und in Details | F-12, F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-14 | Will einen Stadtteil eingeben, ohne Standort freizugeben; nicht dauerhaft; andere sollen ihren Aufenthaltsort nicht sehen. | Ortssuche ohne Standort; Standort nur optional und nicht gespeichert (SM-R22) | F-10, F-11, F-52, F-45 | entschieden (Renat Schentler, 26.12.2026) |
| FB-15 | Vor Anmeldung braucht sie Sportart, Niveau, Dauer, freie Plätze, Kosten, Mitbringen und wer organisiert. | Detailansicht mit allen Angaben | F-13, F-14, F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-16 | Will sich wieder abmelden können, damit der Platz frei wird; Änderungen/Absagen in der App sehen. | Zurückziehen Must; Hinweis bei Änderung | F-23, F-26 | entschieden (Renat Schentler, 26.12.2026) |
| FB-17 | Für den ersten Versuch reichen offene Treffen und einfache Anmeldung; Hallenbuchung später; Feed braucht sie nicht. | Social Feed verworfen (Nicht-Ziel); Buchung Could, Priorität überholt durch ADR-0011 | F-33 | entschieden (Renat Schentler, 26.12.2026) |
| FB-18 | Braucht eindeutige Teilnehmerliste und Obergrenze; bei vollem Treffen klare Voll-Meldung; Warteliste erst später. | Kapazität, Ausgebucht-Zustand, Teilnehmerliste; Warteliste verworfen für Version 1, weil laut Aussage nicht nötig | F-20, F-17, F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-19 | Letzter Platz bei zwei gleichzeitigen Klicks: nur eine Zusage. Grenze erhöhen ja, unter die Zahl Angemeldeter senken nein. | atomarer Beitritt (NFR-5); Kapazitätsregel beim Bearbeiten | F-19, F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-20 | Bei Absage oder neuem Treffpunkt müssen die Angemeldeten es mitbekommen; Eintrag allein reicht nicht. | In-App-Hinweis; Benachrichtigung außerhalb der App als Could | F-18, F-26, F-29 | entschieden (Renat Schentler, 26.12.2026) |
| FB-21 | „Für eine leere Karte wechselt meine Gruppe nicht von WhatsApp.“ Braucht teilbaren Link; Chat-Ersatz nicht nötig. | Link teilen; Leerzustand mit „Treffen erstellen“; kein Chat | F-06, F-15, F-30 | entschieden (Renat Schentler, 26.12.2026) |
| FB-22 | Will Sportart, Niveau, Treffpunkt und Ausrüstung angeben; für den Prototyp sind nur öffentliche Treffen okay. | Felder beim Erstellen; private Treffen verworfen für Version 1 | F-17, F-13 | entschieden (Renat Schentler, 26.12.2026) |
| FB-23 | Risiko: Wenn die Anmeldung zu aufwendig ist, schreiben Leute weiter „bin dabei“ in WhatsApp und er pflegt doppelt. | keine eigene Story; Beitritt mit einem Klick (F-22) und Test mit echter Gruppe offen | F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-24 | „Eine Anfrage ist noch keine Zusage; verbindlich wird es erst nach unserer Bestätigung.“ | Status „Angefragt – noch keine verbindliche Buchung“ | F-33, F-40, F-41, F-35 | entschieden (Renat Schentler, 26.12.2026) |
| FB-25 | Ohne Kalenderabgleich darf die App freie Zeiten nicht als garantiert anzeigen. | keine Verfügbarkeitsgarantie; Kalenderintegration verworfen (kein Partner) | F-38, F-49, F-33, F-35 | entschieden (Renat Schentler, 26.12.2026) |
| FB-26 | Braucht Feld, Datum, Startzeit, Dauer, Sportart, Gruppengröße und eine verantwortliche Person; keine Daten aller Mitspielenden. | Pflichtangaben der Anfrage; NFR-7 | F-33, F-42, F-43 | entschieden (Renat Schentler, 26.12.2026) |
| FB-27 | „Gesamtpreis und Stornobedingungen müssen vor dem Absenden der Anfrage sichtbar sein.“ | Konditionen vor Absenden | F-39, F-34, F-43 | entschieden (Renat Schentler, 26.12.2026) |
| FB-28 | Pflegt keinen zweiten Kalender; höchstens Test mit wenigen Anfragen; keine Kooperationszusage. | H-3b nicht bestätigt; „Buchungspilot bleibt Could/Won't“ überholt durch ADR-0011, H-3b weiter offen | F-43, F-35, F-33, F-34 | entschieden (Renat Schentler, 26.12.2026) |
| FB-29 | Volleyball scheiterte, weil nicht genug Leute zusammenkamen; WhatsApp-Gruppen werden unübersichtlich; Fremde findet man so nicht. | stützt H-1 und Wertversprechen | F-05, F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-30 | Möchte sehen, ob für Anfänger, Fortgeschrittene oder alle, und dass neue Leute willkommen sind. | Niveau inkl. „Alle Niveaus“; Hinweis „Neue willkommen“ | F-13, F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-31 | Vor Anmeldung: Datum, Uhrzeit, genauer Treffpunkt, Dauer, wie viele schon dabei, was mitbringen, ob es etwas kostet. | Detailansicht inkl. Kosten und Mitbringen | F-12, F-13 | entschieden (Renat Schentler, 26.12.2026) |
| FB-32 | Sucht zuerst nach Sportart, dann nach Tag/Uhrzeit, dann Ort. | Filter Sportart und Zeitraum Must, Ort Should | F-06, F-10 | entschieden (Renat Schentler, 26.12.2026) |
| FB-33 | Eine Liste mit Stadtteil und Treffpunkt reicht ihr; Karte praktisch, aber nicht nötig. **Widerspruch zu FB-48.** | Liste Must, Karte Should | F-05, F-08 | entschieden (Renat Schentler, 26.12.2026) |
| FB-34 | Anmeldung per Button; vorher klar, ob Plätze frei; danach Bestätigung „Du bist angemeldet“; wieder abmelden können. | Beitreten mit Bestätigung, Zurückziehen | F-22, F-23 | entschieden (Renat Schentler, 26.12.2026) |
| FB-35 | Will ohne Registrierung stöbern; Konto erst zum Mitmachen okay; kein langes Profil vorab. | Stöbern ohne Konto; Profil optional und nachrangig | F-01, F-02, F-03 | entschieden (Renat Schentler, 26.12.2026) |
| FB-36 | Bei kurzfristiger Absage Benachrichtigung aufs Handy; bei Tagen Vorlauf reicht Info in der App. | In-App-Hinweis Should; E-Mail/Push Could | F-26, F-29 | entschieden (Renat Schentler, 26.12.2026) |
| FB-37 | Würde kleines Treffen (6–8 Leute) erstellen: Sportart, Zeit, Ort, Maximalzahl; App soll automatisch zeigen, wer kommt und wie viele Plätze frei sind. | Erstellen, Teilnehmerliste, Meine Treffen; stützt H-3a | F-17, F-20, F-24 | entschieden (Renat Schentler, 26.12.2026) |
| FB-38 | Über Teilnehmende reicht Name/Benutzername, evtl. Niveau; keine Wohnorte/Telefonnummern; Organisator soll erkennbar sein. | Teilnehmerliste nur mit Anzeigenamen; Organisator sichtbar | F-03, F-14, F-45, F-20 | entschieden (Renat Schentler, 26.12.2026) |
| FB-39 | Hallenbuchung nur in der Gruppe praktisch; Kosten und echte Verfügbarkeit vorher sehen; richtige Bestätigung. | Buchungspilot Could, Priorität überholt durch ADR-0011; Konditionen vor Absenden | F-37, F-38, F-39, F-34, F-33, F-40, F-41 | entschieden (Renat Schentler, 26.12.2026) |
| FB-40 | Social-Media-Bereich und Chat braucht sie nicht (WhatsApp); wichtiger, dass Grundfunktionen gut funktionieren. **Widerspruch zu FB-56.** | Chat/Nachrichten Won't; Vorrang Kernabläufe | F-30 | entschieden (Renat Schentler, 26.12.2026) |
| FB-41 | Hört auf, wenn es kaum Veranstaltungen gibt oder angemeldete Treffen ständig ausfallen. | H-5 (offen); Mindestzahl-Status zeigt Ausfallrisiko | F-25 | entschieden (Renat Schentler, 26.12.2026) |
| FB-42 | Testvorschlag: Volleyball-Treffen finden, Infos prüfen, anmelden, abmelden – ohne Erklärung. | Szenario für Nutzertest NFR-1/H-2 und E2E-Test | F-22, F-23 | entschieden (Renat Schentler, 26.12.2026) |
| FB-43 | Seite modern und übersichtlich; Filter nach Sportart gefällt. Erster Eindruck 4/5. | bestätigt Filter | F-06 | entschieden (Renat Schentler, 26.12.2026) |
| FB-44 | Sieht freie Plätze, aber nicht, wie er mitmachen kann; wünscht Button „Jetzt teilnehmen“ auf jeder Karte. | Teilnahme-Button auf Karte und in Details; Gegenhinweis zu H-2 | F-22 | entschieden (Renat Schentler, 26.12.2026) |
| FB-45 | „20–25“ unklar: Altersbeschränkung oder Alter der Teilnehmenden? Wunsch: „Alter: 20–25 Jahre“. | Altersangabe eindeutig beschriften | F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-46 | Freie Plätze hervorheben: „5 von 10 Plätzen frei“ statt „5 von 10 dabei“. | Platzanzeige in Liste und Details | F-05, F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-47 | Ausgebuchte Treffen optional nach unten sortieren, wenn Alternativen existieren. | Sortierung „Ausgebuchte zuletzt“ | F-05 | entschieden (Renat Schentler, 26.12.2026) |
| FB-48 | Die Karte gefällt besonders, weil sie sieht, wo Treffen stattfinden. Erster Eindruck 3/5. **Widerspruch zu FB-33.** | Karte bleibt (Should, Release 1) | F-08 | entschieden (Renat Schentler, 26.12.2026) |
| FB-49 | Will wissen, ob kostenlos, ob sie etwas mitbringen muss und ob wirklich jeder teilnehmen kann. | Kosten, Mitbringen, Teilnahmevoraussetzung in Details | F-13 | entschieden (Renat Schentler, 26.12.2026) |
| FB-50 | „Anfänger“ beim Fußball hilft; bei anderen Treffen unsicher, ob sie als Anfängerin willkommen ist. | Niveau bei jedem Treffen Pflicht und sichtbar | F-12, F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-51 | Will vorher wissen, wer organisiert (Vorname, Profil, bisherige Treffen). | Organisator in Details | F-14 | entschieden (Renat Schentler, 26.12.2026) |
| FB-52 | Kurze Beschreibung „Was erwartet dich?“ und genauer Treffpunkt mit weiteren Infos. | Beschreibung und Treffpunkttext | F-13, F-12 | entschieden (Renat Schentler, 26.12.2026) |
| FB-53 | Gut, dass man selbst Treffen erstellen kann; praktisch für seine Gruppe. Erster Eindruck 3/5. | stützt H-3a | F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-54 | Button „Treffen erstellen“ oben rechts unauffällig, wirkt fast deaktiviert. | Button sichtbar gestalten (AK in F-17) | F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-55 | Will Teilnehmerzahl festlegen, Teilnehmende entfernen und wissen, was bei kurzfristiger Absage passiert. | Kapazität; Entfernen (Could); Hinweis bei Absage (Could) | F-21, F-27, F-63, F-17 | entschieden (Renat Schentler, 26.12.2026) |
| FB-56 | Will sehen, wer angemeldet ist, und eine Nachricht an alle schicken, sonst bleibt WhatsApp. **Widerspruch zu FB-40/FB-21.** | Teilnehmerliste Should; Nachricht an alle verworfen für Version 1 (Won't), weil andere Befragte WhatsApp behalten wollen und Chat Moderation/Datenschutz erfordert | F-20, F-30 | entschieden (Renat Schentler, 26.12.2026) |
| FB-57 | Wünscht übersichtliche Verwaltung eigener Treffen. | Meine Treffen, Bearbeiten | F-19, F-24 | entschieden (Renat Schentler, 26.12.2026) |
| FB-58 | Wusste nicht, worum es geht; wünscht Startseite mit Erklärung, „So funktioniert's“ in drei Schritten und zwei Buttons. Erster Eindruck 3/5. | Startseite; Gegenhinweis zu H-2 | F-31 | entschieden (Renat Schentler, 26.12.2026) |
| FB-59 | Endzeit bleibt bei 20 Uhr, wenn der Beginn auf 15 Uhr gestellt wird. | Story geändert: Endzeit folgt dem Beginn | F-57 | entschieden (Renat Schentler, 08.12.2026) |
| FB-60 | Wünscht vor dem Veröffentlichen eine Zusammenfassung zur Kontrolle von Ort, Datum und Uhrzeit. | Neue Story: Zusammenfassung mit Ändern | F-59 | entschieden (Renat Schentler, 08.12.2026) |
| FB-61 | Wäre bei der Ortswahl auf der Karte unsicher; genauer Treffpunkt nötig. | Story geändert: Treffpunkt bleibt Pflicht, klarerer Hinweistext, Treffpunkt in der Zusammenfassung | F-57 | entschieden (Renat Schentler, 08.12.2026) |
| FB-62 | Beim Erstellen sind mehr Angaben nötig als erwartet. | Story geändert: fehlende Angaben sichtbar (Sprung zum Feld) statt Felder streichen; genaue Ortsangabe bleibt Pflicht | F-57 | entschieden (Renat Schentler, 08.12.2026) |
| FB-63 | Bei „20–25 Jahre“ unklar, ob Ältere teilnehmen dürfen (hypothetische Frage, Person ist 22). | Story geändert: Altersangabe als Empfehlung | F-58 | entschieden (Renat Schentler, 08.12.2026) |
| FB-64 | Karte und Angaben zu Niveau, freien Plätzen und Mitbringen vor der Zusage gefallen. | keine Änderung, bestätigt F-12, F-13 | F-12, F-13 | entschieden (Renat Schentler, 08.12.2026) |
| FB-65 | Freie Plätze und Mindestteilnehmer helfen beim Koordinieren. | keine Änderung, bestätigt F-25 | F-25 | entschieden (Renat Schentler, 08.12.2026) |
| FB-66 | Sportarten-Kachel auf der Startseite führt auf kurzem Weg zum Treffen. | keine Änderung, bestätigt F-31 (AK9) | F-31 | entschieden (Renat Schentler, 08.12.2026) |
| FB-67 | Findet Mitspielende sonst meist über Freundeskreis und WhatsApp-Gruppen. | keine Änderung, stützt H-1 | – | entschieden (Renat Schentler, 08.12.2026) |

## Story → Kriterium → Test

| Story | Quelle | Status | Kriterium | Ebene | Testdateien |
| --- | --- | --- | --- | --- | --- |
| F-01 | DR-1.1.1–3, SM-R01, FB-35 | ja | AK1 | Unit + Integration | src/lib/auth/credential-validation.test.ts<br>src/lib/data/local-auth-gateway.test.ts<br>e2e/f-01-anmeldung.spec.ts |
| F-01 | DR-1.1.1–3, SM-R01, FB-35 | ja | AK2 | Unit | src/lib/auth/credential-validation.test.ts<br>src/lib/data/local-auth-gateway.test.ts<br>src/lib/data/supabase-gateways.test.ts<br>e2e/f-01-anmeldung.spec.ts |
| F-01 | DR-1.1.1–3, SM-R01, FB-35 | ja | AK3 | Unit | src/lib/auth/credential-validation.test.ts<br>src/lib/data/local-auth-gateway.test.ts<br>src/lib/data/supabase-error-translation.test.ts<br>src/lib/data/supabase-gateways.test.ts<br>e2e/f-01-anmeldung.spec.ts |
| F-01 | DR-1.1.1–3, SM-R01, FB-35 | ja | AK4 | Unit | src/lib/data/local-auth-gateway.test.ts<br>src/lib/data/supabase-gateways.test.ts<br>e2e/f-01-anmeldung.spec.ts |
| F-01 | DR-1.1.1–3, SM-R01, FB-35 | ja | AK5 | Unit | src/lib/data/local-auth-gateway.test.ts<br>src/lib/data/local-session.test.ts<br>src/lib/data/supabase-gateways.test.ts<br>e2e/f-01-anmeldung.spec.ts<br>e2e/smoke.spec.ts |
| F-02 | DR-1.1.4, SM-R27, FB-35 | ja | – | – | – |
| F-36 | Annahme | nein | – | – | – |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK1 | Unit | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/profile-row-mapping.test.ts<br>src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK2 | Unit | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/supabase-profile-repository.test.ts<br>src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK3 | Unit | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/profile-row-mapping.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK4 | Unit | src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK5 | Komponente | src/components/profile/profile-pages.test.tsx<br>src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK6 | Unit + Komponente | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/supabase-profile-repository.test.ts<br>src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK7 | Komponente | – |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK8 | Komponente | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/supabase-profile-repository.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK9 | Komponente | src/lib/data/local-event-repository.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK11 | ? | – |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK10 | Komponente, geändert 26.12.2026 | src/components/profile/profile-pages.test.tsx<br>src/lib/data/local-profile-repository.test.ts<br>src/lib/data/profile-row-mapping.test.ts<br>src/lib/profile/profile-model.test.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK12 | Komponente + E2E, neu 26.12.2026; Quelle: Wunsch Renat Schentler, 26.12.2026 | src/components/profile/profile-pages.test.tsx<br>e2e/f-03-profil.spec.ts |
| F-03 | DR-1.2.1–3, SM-R02, FB-38 | nein | AK13 | Unit + Komponente + E2E, neu 26.12.2026; Quelle: Wunsch Renat Schentler, 26.12.2026 | src/components/profile/profile-pages.test.tsx<br>src/lib/profile/profile-model.test.ts<br>e2e/f-03-profil.spec.ts |
| F-04 | C-1 DSGVO | nein | – | – | – |
| F-05 | SM-R03, DR-2.1.3–4, FB-33, FB-46, FB-47 | ja | – | – | – |
| F-09 | Annahme | nein | – | – | – |
| F-06 | DR-2.2.1–3, SM-R04, SM-R28, FB-32, FB-21 | ja | – | – | – |
| F-07 | DR-2.3.1–2, FB-03 | ja | – | – | – |
| F-08 | DR-2.1.3, SM-R03, FB-48, FB-33 | ja | – | – | – |
| F-10 | DR-2.1.2, DR-2.4.1, SM-R06, SM-R22, FB-14, FB-04 | nein | – | – | – |
| F-11 | DR-2.1.1, SM-R22, FB-14 | nein | – | – | – |
| F-58 | FB-63 (Nutzertest NT1) | nein | AK1 | Unit | src/lib/events/event-presentation.test.ts |
| F-58 | FB-63 (Nutzertest NT1) | nein | AK2 | Unit, Randwerte | src/lib/events/event-presentation.test.ts |
| F-58 | FB-63 (Nutzertest NT1) | nein | AK3 | Integration + E2E | src/components/event/event-card.test.tsx<br>e2e/f-05-liste.spec.ts<br>e2e/f-12-details.spec.ts |
| F-58 | FB-63 (Nutzertest NT1) | nein | AK4 | Integration | src/components/create-event/step-fields.test.tsx |
| F-58 | FB-63 (Nutzertest NT1) | nein | AK5 | Integration | src/components/discover/filter-controls.test.tsx |
| F-60 | Annahme (Renat, 09.12.2026) | nein | – | – | – |
| F-12 | DR-2.5.1, SM-R05, FB-45, FB-46, FB-13, FB-31 | ja | – | – | – |
| F-13 | FB-49, FB-31, FB-15, FB-52, FB-30, H-4 | ja | – | – | – |
| F-14 | SM-R05, FB-51, FB-38, FB-15 | nein | – | – | – |
| F-15 | SM-R27, FB-21 | nein | – | – | – |
| F-16 | DR-2.5.2 | nein | – | – | – |
| F-17 | DR-3.1.1–5, SM-R07, SM-R23, NFR-2, FB-05, FB-37, FB-54 | ja | – | – | – |
| F-18 | DR-3.3.2, SM-R09, SM-R21, FB-20 | ja | – | – | – |
| F-19 | DR-3.3.1, SM-R08, FB-19, FB-57 | nein | – | – | – |
| F-20 | SM-R13, FB-18, FB-37, FB-56 | nein | – | – | – |
| F-21 | FB-55 | nein | – | – | – |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK1 | E2E | src/components/create-event/step-fields.test.tsx<br>e2e/f-51-eigene-sportart.spec.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK2 | Unit | src/lib/data/event-row-mapping.test.ts<br>src/lib/events/event-creation.test.ts<br>src/lib/events/sport-name.test.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK3 | Unit, Fehlerfall | src/components/create-event/step-fields.test.tsx<br>src/lib/data/supabase-error-translation.test.ts<br>src/lib/events/event-creation.test.ts<br>src/lib/events/sport-name.test.ts<br>e2e/f-51-eigene-sportart.spec.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK4 | Unit | src/lib/data/event-row-mapping.test.ts<br>src/lib/events/event-creation.test.ts<br>src/lib/events/sport-name.test.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK5 | E2E | src/components/event/sport-icon.test.tsx<br>e2e/f-51-eigene-sportart.spec.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK6 | Unit + E2E | src/lib/events/event-search.test.ts |
| F-51 | Annahme (Renat, 07.12.2026) | nein | AK7 | manuell M1, Supabase | manueller Testfall in der Spec |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK1 | E2E, Dienst gestubbt | src/components/create-event/place-search-fields.test.tsx<br>src/components/map/location-picker-map.test.tsx<br>src/components/map/location-picker.test.tsx<br>src/lib/geocoding/nominatim-place-search.test.ts<br>e2e/f-52-ortssuche.spec.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK2 | E2E | src/components/map/location-picker-map.test.tsx |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK3 | Unit | src/components/create-event/place-search-fields.test.tsx<br>src/lib/geocoding/nominatim-place-search.test.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK4 | Unit, Fehlerfall | src/components/create-event/place-search-fields.test.tsx<br>src/lib/geocoding/place-search.test.ts<br>e2e/f-52-ortssuche.spec.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK5 | Unit + E2E, Fehlerfall | src/components/create-event/place-search-fields.test.tsx<br>src/lib/geocoding/demo-place-search.test.ts<br>src/lib/geocoding/nominatim-place-search.test.ts<br>e2e/f-52-ortssuche.spec.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK6 | Unit + E2E, Fehlerfall | src/components/create-event/place-search-fields.test.tsx<br>src/lib/geocoding/nominatim-place-search.test.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK7 | Unit | src/components/create-event/place-search-fields.test.tsx<br>src/lib/geocoding/place-search.test.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK8 | E2E, Demo-Modus | src/lib/data/data-services.test.ts<br>src/lib/geocoding/demo-place-search.test.ts<br>e2e/f-52-ortssuche.spec.ts |
| F-52 | Annahme (Renat, 07.12.2026), FB-14 | nein | AK9 | Unit, Nachtrag 08.12.2026 | src/components/create-event/place-search-fields.test.tsx<br>src/lib/data/data-services.test.ts<br>src/lib/geocoding/unavailable-place-search.test.ts |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK1 | Unit | src/lib/events/end-time.test.ts |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK2 | Integration | src/components/create-event/create-wizard.test.tsx |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK3 | Unit, Randwert Mitternacht | src/lib/events/end-time.test.ts |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK4 | Unit, Fehlerfall | src/lib/events/end-time.test.ts |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK5 | Integration | src/components/create-event/create-wizard.test.tsx |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK6 | Integration | src/components/create-event/step-fields.test.tsx |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK7 | Integration + E2E | src/components/create-event/create-wizard.test.tsx<br>e2e/f-57-erstellen-fehler.spec.ts |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK8 | Integration | src/components/create-event/create-wizard.test.tsx<br>src/components/create-event/step-fields.test.tsx |
| F-57 | FB-59, FB-61, FB-62 (Nutzertest NT1) | nein | AK9 | Integration | src/components/create-event/create-wizard.test.tsx |
| F-59 | FB-60 (Nutzertest NT1) | nein | – | – | – |
| F-22 | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | ja | AK1 | Unit + Integration | src/components/event/event-card.test.tsx<br>tests/integration/local-event-repository.int.test.ts<br>tests/integration/supabase-event-repository.int.test.ts<br>e2e/f-22-teilnahme.spec.ts |
| F-22 | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | ja | AK2 | Unit + Integration | src/components/event/event-card.test.tsx<br>src/lib/events/participation.test.ts<br>tests/integration/local-auth-flow.int.test.ts<br>tests/integration/supabase-event-repository.int.test.ts<br>e2e/f-22-teilnahme.spec.ts |
| F-22 | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | ja | AK3 | Unit + Integration | tests/integration/local-auth-flow.int.test.ts |
| F-22 | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | ja | AK4 | Integration, offen | src/lib/data/supabase-error-translation.test.ts<br>src/lib/data/supabase-gateways.test.ts<br>src/lib/events/failure-message.test.ts |
| F-22 | DR-4.1.1–4, SM-R10–11, NFR-5, FB-44, FB-34, FB-19 | ja | AK5 | ? | src/components/event/event-card.test.tsx<br>e2e/f-22-teilnahme.spec.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK1 | Unit | src/lib/events/time-overlap.test.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK2 | Unit | src/lib/events/participation.test.ts<br>src/lib/events/time-overlap.test.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK3 | Unit + Integration lokal | src/lib/data/local-event-repository.test.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK4 | Unit + Integration lokal | src/components/create-event/create-wizard.test.tsx<br>src/lib/data/local-event-repository.test.ts<br>e2e/f-53-ueberschneidung.spec.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK5 | E2E, Nachtrag 08.12.2026 nach Hinweis des testers: „Beachvolleyball am Ostseebad“ ist in den Demo-Daten
  abgesagt und taugt nicht als Beispiel | src/lib/events/demo-events.test.ts<br>e2e/f-53-ueberschneidung.spec.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK6 | Unit, Supabase-Ersatz | src/lib/data/supabase-error-translation.test.ts |
| F-53 | Annahme (Renat, 07.12.2026) | nein | AK7 | manuell, Migration | manueller Testfall in der Spec |
| F-23 | DR-4.2.1, SM-R12, FB-34, FB-16 | ja | – | – | – |
| F-24 | DR-4.1.2, FB-57, FB-37 | ja | – | – | – |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK1 | Unit | src/lib/events/event-card-details.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK2 | Unit | src/lib/events/event-card-details.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK3 | Unit | src/lib/events/event-card-details.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK4 | Unit | – |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK5 | Unit | src/lib/events/my-events-overview.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK6 | Unit | src/lib/events/my-events-overview.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK7 | Unit | src/lib/events/my-events-overview.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK8 | Unit | src/lib/events/my-events-overview.test.ts |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK9 | Komponente | src/components/my-events/my-event-card.test.tsx |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK10 | Komponente | src/components/my-events/next-event-tile.test.tsx |
| F-54 | Annahme (Julien, 08.12.2026), Vorbild Playtomic | nein | AK11 | E2E | e2e/f-54-meine-treffen-karten.spec.ts |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK1 | Unit | src/lib/events/my-events-overview.test.ts |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK2 | Unit | src/lib/events/my-events-overview.test.ts |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK3 | Unit | src/components/create-event/event-draft.test.ts |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK4 | Unit | src/lib/events/demo-events.test.ts |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK5 | Komponente | src/components/my-events/my-event-card.test.tsx |
| F-56 | Annahme (Julien, 08.12.2026) | nein | AK6 | E2E | e2e/f-56-nochmal-organisieren.spec.ts |
| F-25 | DR-3.2.1–2, FB-06, FB-41 | nein | – | – | – |
| F-26 | SM-R14, DR-3.3.1–2, FB-20, FB-36, FB-16 | nein | – | – | – |
| F-29 | FB-36, FB-20 | nein | – | – | – |
| F-27 | DR-4.3.1, DR-4.2.1, FB-06, FB-55 | nein | – | – | – |
| F-28 | DR-3.2.3 | nein | – | – | – |
| F-30 | FB-56 (Widerspruch FB-40, FB-21) | nein | – | – | – |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK1 | Unit + E2E | src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/venue-presentation.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK2 | entfällt seit 07.12.2026, ersetzt durch AK2a–AK2h | – |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK3 | offen | – |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK4 | offen | – |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK5 | offen | – |
| F-37 | FB-39, SM-R15, Teamentscheidung 06.12.2026; Änderung 07.12.2026: Annahme (Renat) | nein | AK6 | offen | – |
| F-38 | FB-39, FB-25 | nein | – | – | – |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK6 | Unit | src/lib/venues/venue-presentation.test.ts |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK7 | Komponente + E2E | src/components/venues/venue-detail-view.test.tsx<br>e2e/f-39-anfrageseite.spec.ts |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK8 | Komponente + E2E | src/components/venues/booking-request-form.test.tsx<br>e2e/f-39-anfrageseite.spec.ts |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK9 | E2E | e2e/f-39-anfrageseite.spec.ts |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK10 | E2E, Rechner | e2e/f-39-anfrageseite.spec.ts |
| F-39 | DR-5.4.1, SM-R15, FB-27, FB-39 | nein | AK11 | E2E, Handy | e2e/f-39-anfrageseite.spec.ts |
| F-34 | DR-5.4.1–2, SM-R15, FB-27, FB-39 | nein | AK1 | Unit + E2E | src/lib/venues/booking-price.test.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-34 | DR-5.4.1–2, SM-R15, FB-27, FB-39 | nein | AK2 | Unit + E2E | src/lib/data/booking-row-mapping.test.ts<br>src/lib/data/local-booking-requests.test.ts<br>src/lib/venues/booking-validation.test.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-34 | DR-5.4.1–2, SM-R15, FB-27, FB-39 | nein | AK3 | E2E | e2e/f-33-hallenanfrage.spec.ts |
| F-34 | DR-5.4.1–2, SM-R15, FB-27, FB-39 | nein | AK4 | Integration | src/lib/data/local-booking-requests.test.ts<br>src/lib/venues/booking-request.test.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK1 | Integration + E2E | src/lib/data/booking-row-mapping.test.ts<br>src/lib/data/local-booking-requests.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-request.test.ts<br>src/lib/venues/booking-validation.test.ts<br>tests/fixtures/sample-venues.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK2 | Unit + E2E | src/lib/data/local-booking-requests.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-request.test.ts<br>src/lib/venues/booking-validation.test.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK3 | Unit | src/lib/venues/booking-request.test.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK4 | Komponente + E2E | e2e/f-33-hallenanfrage.spec.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK5 | Unit, Fehlerfälle | src/lib/data/local-booking-requests.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-validation.test.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK6 | Unit + E2E | src/lib/data/local-booking-requests.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-request.test.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK7 | E2E | src/components/venues/booking-request-form.test.tsx<br>src/lib/venues/occupancy-calendar.test.ts<br>e2e/f-33-hallenanfrage.spec.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK8 | Unit | src/lib/venues/booking-validation.test.ts<br>src/lib/venues/responsible-person.test.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK9 | Unit + Integration | src/lib/data/booking-row-mapping.test.ts<br>src/lib/data/local-booking-requests.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-request.test.ts<br>tests/integration/local-venue-flow.int.test.ts |
| F-33 | DR-5.1.1–2, DR-5.2.1, SM-R16, FB-24, FB-26, FB-39; Änderung 07.12.2026: Annahme (Renat) | nein | AK10 | manuell, Migration | src/lib/data/supabase-error-translation.test.ts |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK1 | Unit + E2E | – |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK2 | Unit + Integration + E2E | src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-decision.test.ts<br>e2e/f-35-betreiber-entscheidet.spec.ts |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK3 | Unit + Integration + E2E | src/lib/data/local-booking-decisions.test.ts<br>src/lib/venues/booking-decision.test.ts<br>tests/integration/local-venue-flow.int.test.ts<br>e2e/f-35-betreiber-entscheidet.spec.ts |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK4 | manuell, Datenbank | manueller Testfall in der Spec |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK5 | Komponente | src/components/venues/my-requests-view.test.tsx |
| F-40 | SM-R19, DR-5.2.1, FB-24, FB-39 | nein | AK6 | Komponente, neu 26.12.2026; Quelle: Wunsch Renat Schentler, 26.12.2026 | src/components/venues/my-requests-view.test.tsx |
| F-41 | FB-24, FB-39 | nein | – | – | – |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK1 | Unit | src/lib/venues/booking-link.test.ts |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK2 | Unit + E2E | src/lib/venues/booking-link.test.ts<br>e2e/f-50-treffen-mit-halle.spec.ts |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK3 | Unit + Integration | src/lib/data/event-booking-mapping.test.ts<br>src/lib/venues/booking-link.test.ts<br>tests/integration/event-booking-link.int.test.ts |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK4 | Integration + E2E | src/lib/data/event-booking-mapping.test.ts<br>tests/integration/event-booking-link.int.test.ts<br>e2e/f-50-treffen-mit-halle.spec.ts |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK5 | Integration | src/lib/venues/booking-link.test.ts<br>tests/integration/event-booking-link.int.test.ts |
| F-50 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), SM-R20 | nein | AK6 | E2E | e2e/f-50-treffen-mit-halle.spec.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/stripe-settings.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Integration, Route | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Integration, Komponente | src/components/payments/pay-booking-button.test.tsx<br>src/lib/payments/payment-offer.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Integration, Komponente | src/components/payments/pay-booking-button.test.tsx<br>src/lib/payments/payment-offer.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit, Fehlerfall: kein Endpreis | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Unit, Fehlerfall: nicht bestätigt | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Unit, Fehlerfall | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Unit, Fehlerfall: schon bezahlt | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | Unit, Fehlerfall | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK11 | Unit, Randwerte | src/lib/payments/payment-rules.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK12 | Integration, Route | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK13 | Integration, Route, Fehlerfall | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK14 | Integration, Route, Fehlerfall | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK15 | Integration, Route | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK16 | Integration, Route, Fehlerfall: Session ungültig | tests/integration/stripe-routes.int.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK17 | Unit | src/lib/payments/checkout-return.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK18 | Unit, Fehlerfall: Session fremd | src/lib/payments/checkout-return.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK19 | Unit, Fehlerfall | src/lib/payments/checkout-return.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK20 | Unit, Fehlerfall | src/lib/payments/checkout-return.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK21 | Integration, idempotent | src/lib/data/local-payment-repository.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK22 | Integration | src/lib/data/local-payment-repository.test.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK23 | Integration, Komponente | src/components/payments/pay-booking-button.test.tsx |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK24 | Integration, Komponente | src/components/payments/pay-booking-button.test.tsx |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK25 | E2E | src/components/payments/pay-booking-button.test.tsx<br>e2e/f-64-halle-bezahlen.spec.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK26 | E2E, Fehlerfall | e2e/f-64-halle-bezahlen.spec.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK27 | E2E, Fehlerfall | e2e/f-64-halle-bezahlen.spec.ts |
| F-64 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK28 | manuell | manueller Testfall in der Spec |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Unit, Randwerte | src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Unit, Fehlerfall, Stripe-Grenze | src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit, Fehlerfall | src/lib/data/local-payment-repository.test.ts<br>src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit, Fehlerfall | src/lib/payments/payment-plan.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Unit | src/lib/payments/payment-rules.test.ts<br>src/lib/payments/share-status.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Unit | src/lib/payments/payment-rules.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Integration | src/lib/data/local-payment-repository.test.ts |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | Integration, Komponente | src/components/payments/payment-plan-choice.test.tsx |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK11 | Integration, Komponente | src/components/payments/payment-plan-choice.test.tsx |
| F-65 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK12 | E2E | e2e/f-65-anzahlung.spec.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Unit, Rundung | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Unit, Randwert | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Unit | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit, Fehlerfall: Betrag ≠ Summe | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit, Fehlerfall | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Unit, Eingabe | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Unit, Randwert | src/lib/payments/cost-split.test.ts<br>src/lib/payments/share-status.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Unit, Fehlerfall | src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | Unit, Fehlerfall: nicht bestätigt | src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK11 | Unit, Fehlerfall | src/lib/data/local-payment-repository.test.ts<br>src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK12 | Unit, Fehlerfall | src/components/payments/cost-split-dialog.test.tsx<br>src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK13 | Unit, Fehlerfall: schon bezahlt | src/components/payments/cost-split-dialog.test.tsx<br>src/lib/data/local-payment-repository.test.ts<br>src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK14 | Unit, Fehlerfall | src/lib/data/local-payment-repository.test.ts<br>src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK15 | Integration | src/lib/data/local-payment-repository.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK16 | Integration | src/lib/data/local-payment-repository.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK17 | Integration, Komponente | src/components/payments/cost-split-dialog.test.tsx |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK18 | E2E | src/components/payments/cost-split-dialog.test.tsx<br>e2e/f-66-kosten-aufteilen.spec.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK19 | Unit, Fehlerfall | src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK20 | Unit, Fehlerfall | src/lib/payments/share-change.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK21 | Unit | src/components/payments/cost-split-dialog.test.tsx<br>src/lib/data/supabase-gateways.test.ts<br>src/lib/payments/cost-split.test.ts |
| F-66 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK22 | Unit | – |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Unit, Randwert | src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Unit, Anzahlung | src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit | src/components/payments/share-payment-panel.test.tsx<br>src/lib/payments/checkout-return.test.ts<br>src/lib/payments/payment-rules.test.ts<br>src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit, Fehlerfall: schon bezahlt | src/lib/payments/payment-rules.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Unit, Fehlerfall | src/lib/payments/payment-rules.test.ts<br>src/lib/payments/share-progress.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Unit, Fehlerfall: nicht bestätigt | src/lib/payments/payment-rules.test.ts<br>src/lib/payments/share-status.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Unit, Fehlerfall: Session fremd | src/lib/payments/checkout-return.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | Unit, Fehlerfall: falscher Betrag | src/lib/payments/checkout-return.test.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK11 | Integration, Komponente | src/components/payments/share-payment-panel.test.tsx |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK12 | Integration, Komponente | src/components/payments/share-payment-panel.test.tsx |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK13 | E2E | src/components/payments/checkout-return-view.int.test.tsx<br>e2e/f-67-anteil-bezahlen.spec.ts |
| F-67 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK14 | E2E, Fehlerfall | e2e/f-67-anteil-bezahlen.spec.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/fully-paid.test.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/payments/friend-split.test.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Integration | src/lib/data/local-payment-invitations.int.test.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Komponente | src/components/payments/verbindlich-buchen.test.tsx<br>src/lib/payments/friend-split.test.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Komponente | src/components/payments/verbindlich-buchen.test.tsx |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK6 | Komponente | src/components/payments/verbindlich-buchen.test.tsx |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK7 | Komponente, Fehler | src/components/payments/verbindlich-buchen.test.tsx<br>src/lib/data/local-payment-invitations.int.test.ts |
| F-73 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK8 | E2E, nur schreiben | e2e/f-73-verbindlich-buchen.spec.ts |
| F-74 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/venues/booking-status-label.test.ts |
| F-74 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Komponente | src/components/payments/jetzt-bezahlen.test.tsx |
| F-74 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Komponente | src/components/payments/jetzt-bezahlen.test.tsx |
| F-74 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Komponente | src/components/payments/jetzt-bezahlen.test.tsx |
| F-74 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Komponente | src/components/venues/operator-payment-amount.test.tsx<br>src/lib/payments/booking-payment-state.test.ts |
| F-75 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/venues/booking-duplicate.test.ts |
| F-75 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/venues/booking-duplicate.test.ts |
| F-75 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Integration, lokal | src/lib/data/local-duplicate-request.int.test.ts |
| F-75 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Komponente | src/components/venues/booking-request-form.test.tsx |
| F-76 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | – | – | – |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Integration, lokal | src/lib/data/local-payment-time.int.test.ts |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/payments/payment-rows.test.ts |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Unit | src/lib/payments/payment-rows.test.ts |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Komponente | src/components/payments/payment-rows-list.test.tsx<br>src/lib/payments/payment-rows.test.ts |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Komponente | src/components/payments/payment-rows-list.test.tsx |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK6 | Komponente | src/components/venues/operator-payment-list.test.tsx |
| F-78 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK7 | Unit, Fehlerfall | src/lib/payments/payment-rows.test.ts |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/checkout-intent.test.ts |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Integration, lokal | src/lib/data/local-payment-intents.int.test.ts |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Unit | src/lib/payments/payment-rules-pending.test.ts |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Integration | src/components/payments/checkout-return-view.int.test.tsx |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Integration, Fehler | src/components/payments/checkout-return-view.int.test.tsx |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK6 | Komponente | src/components/payments/pending-payment.test.tsx |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK7 | Komponente | src/components/payments/pending-payment.test.tsx |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK8 | Komponente | src/components/payments/pending-payment.test.tsx<br>src/lib/payments/checkout-intent.test.ts |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK9 | Komponente | src/components/payments/pending-payment.test.tsx |
| F-79 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK10 | E2E, nur schreiben | e2e/f-79-zahlung-neuladen.spec.ts |
| F-62 | Annahme (Renat, 09.12.2026) | nein | – | – | – |
| F-42 | Z4, DR-5.2.2, NFR-7, FB-26 | nein | AK1 | Unit + Integration | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>tests/integration/local-venue-flow.int.test.ts |
| F-42 | Z4, DR-5.2.2, NFR-7, FB-26 | nein | AK2 | Unit + E2E | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-42 | Z4, DR-5.2.2, NFR-7, FB-26 | nein | AK3 | manuell, Datenbank | manueller Testfall in der Spec |
| F-42 | Z4, DR-5.2.2, NFR-7, FB-26 | nein | AK4 | Unit + Integration + E2E | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>tests/integration/migration-operator-role.int.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-42 | Z4, DR-5.2.2, NFR-7, FB-26 | nein | AK5 | Unit + E2E | – |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK1 | Unit + Integration | src/lib/data/local-venue-repository.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK2 | Unit + E2E | src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/venue-validation.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK3 | Unit | src/lib/venues/venue-validation.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK4 | Unit | src/lib/venues/berlin-clock.test.ts<br>src/lib/venues/venue-validation.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK5 | Unit | – |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK6 | Unit, manuell gegen die Datenbank | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK7 | Unit + Integration + E2E, Ergänzung | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/data/venue-row-mapping.test.ts<br>src/lib/venues/venue-validation.test.ts<br>tests/integration/local-venue-flow.int.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK8 | Unit, Ergänzung, Fehlerfälle und Randwerte | src/lib/venues/venue-validation.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK9 | Unit | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-error-translation.test.ts<br>src/lib/data/venue-row-mapping.test.ts<br>src/lib/venues/venue-validation.test.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK10 | E2E | src/components/venues/venue-draft.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK11 | Unit + Integration | src/lib/data/local-venue-repository.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/data/venue-row-mapping.test.ts<br>e2e/f-43-halle-pflegen.spec.ts |
| F-43 | FB-26, FB-27, FB-28, SM-R15; Änderung 07.12.2026: Annahme (Renat) | nein | AK12 | manuell, Migration | manueller Testfall in der Spec |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK1 | Unit + Integration + E2E | src/lib/data/local-booking-decisions.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-decision.test.ts<br>tests/integration/local-venue-flow.int.test.ts<br>e2e/f-35-betreiber-entscheidet.spec.ts |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK2 | Unit + E2E | src/lib/data/local-booking-decisions.test.ts<br>src/lib/venues/booking-decision.test.ts |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK3 | ? | – |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK4 | Unit + Integration + E2E | src/lib/data/local-booking-decisions.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-conflict.test.ts<br>src/lib/venues/booking-decision.test.ts<br>e2e/f-35-betreiber-entscheidet.spec.ts |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK5 | manuell, Datenbank | manueller Testfall in der Spec |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK6 | Komponente + E2E | src/components/venues/operator-cards.test.tsx<br>e2e/f-35-betreiber-entscheidet.spec.ts |
| F-35 | DR-5.2.2, SM-R17–18, NFR-6, FB-24, FB-28 | nein | AK7 | Unit, Ergänzung aus der Umsetzung | src/lib/data/local-booking-decisions.test.ts<br>src/lib/data/supabase-venue-repository.test.ts<br>src/lib/venues/booking-decision.test.ts |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK1 | Unit, Komponente | src/components/venues/operator-cards.test.tsx<br>src/lib/venues/operator-overview.test.ts |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK2 | Komponente | – |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK3 | Unit, Komponente | src/components/venues/operator-cards.test.tsx<br>src/lib/venues/operator-overview.test.ts |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK4 | Unit, Komponente | src/components/venues/operator-cards.test.tsx<br>src/lib/events/event-presentation.test.ts<br>src/lib/venues/operator-overview.test.ts |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK5 | manuell | manueller Testfall in der Spec |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK6 | E2E | e2e/f-55-betreiber-karten.spec.ts |
| F-55 | Annahme (Julien, 08.12.2026), gleiche Kartenoptik wie F-54 | nein | AK7 | E2E, bestehend | – |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK1 | Unit | src/lib/venues/occupancy-calendar.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK2 | Unit | src/lib/venues/occupancy-calendar.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK3 | Unit | src/lib/venues/berlin-clock.test.ts<br>src/lib/venues/occupancy-calendar.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK4 | Integration | src/lib/data/local-occupancy.test.ts<br>src/lib/data/supabase-venue-repository.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK5 | E2E | e2e/f-49-belegung.spec.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK6 | Unit | src/lib/venues/occupancy-grid.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK7 | Unit | src/lib/venues/occupancy-grid.test.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK8 | Unit | src/components/venues/occupancy-calendar.test.tsx<br>src/lib/venues/occupancy-grid.test.ts<br>e2e/f-49-belegung.spec.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK9 | E2E | src/components/venues/occupancy-calendar.test.tsx<br>e2e/f-49-belegung.spec.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK11 | Unit + E2E, ergänzt 07.12.2026, Entscheidung Renat zu REV-04 | src/lib/venues/occupancy-grid.test.ts<br>e2e/f-49-belegung.spec.ts |
| F-49 | Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03), FB-25, NFR-7; Änderung 07.12.2026: Annahme (Renat) | nein | AK10 | E2E | e2e/f-49-belegung.spec.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/euro-input.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Unit, Randwerte | src/lib/payments/final-price.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Unit | src/lib/venues/booking-decision.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Unit | src/lib/venues/booking-decision.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit, Fehlerfall | src/lib/data/local-booking-decisions.test.ts<br>src/lib/venues/booking-decision.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit | src/lib/venues/booking-decision.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Unit | src/lib/payments/final-price.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Integration | src/lib/data/local-booking-decisions.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Integration | src/lib/data/supabase-venue-repository.test.ts |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | Unit | – |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK11 | Integration, Komponente | src/components/venues/operator-cards.test.tsx |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK12 | Integration, Komponente | src/components/venues/operator-cards.test.tsx |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK13 | Integration, Komponente | src/components/venues/operator-cards.test.tsx |
| F-71 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK14 | E2E | e2e/f-71-endpreis.spec.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/booking-payment-state.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/payments/booking-payment-state.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK3 | Unit, Anzahlung | src/lib/payments/booking-payment-state.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK4 | Unit, Randwert | src/lib/payments/booking-payment-state.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK5 | Unit | src/lib/data/local-payment-repository.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK6 | Unit, Datenschutz NFR-7 | src/lib/venues/operator-view.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK7 | Integration, Komponente | src/components/venues/operator-cards.test.tsx |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK8 | Integration, Komponente | src/components/venues/operator-cards.test.tsx |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK9 | Integration, Fehlerfall | src/lib/data/local-payment-repository.test.ts |
| F-70 | Annahme (Paulo, 09.12.2026), Stripe-Demo | nein | AK10 | E2E | e2e/f-70-zahlungsstand-betreiber.spec.ts |
| F-72 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/venues/demo-venues.test.ts |
| F-72 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/venues/demo-venues.test.ts |
| F-72 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Unit | src/lib/venues/demo-venues.test.ts |
| F-72 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Integration | src/lib/data/local-hallenbetreiber.int.test.ts |
| F-72 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Integration | src/lib/data/local-hallenbetreiber.int.test.ts |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Integration, lokal | src/lib/data/local-venue-delete.int.test.ts |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Integration | src/lib/data/local-venue-delete.int.test.ts |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Integration | src/lib/data/local-venue-delete.int.test.ts |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Integration | src/lib/data/local-venue-delete.int.test.ts |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Komponente | src/components/venues/operator-venue-delete.test.tsx |
| F-77 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK6 | Komponente | src/components/venues/operator-venue-delete.test.tsx |
| F-80 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/venues/demo-bookings.test.ts |
| F-80 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/events/demo-events.test.ts |
| F-80 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Integration | src/lib/data/local-demo-requests.int.test.ts |
| F-80 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Integration | – |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK1 | Integration, lokal | src/lib/data/local-booking-persistence.int.test.ts |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK2 | Integration | src/lib/data/local-booking-persistence.int.test.ts |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK3 | Integration, Fehler | src/lib/data/local-booking-persistence.int.test.ts |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK4 | Integration | src/lib/data/local-booking-persistence.int.test.ts |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK5 | Unit | src/lib/data/clear-demo-state.test.ts |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK6 | Komponente | src/components/profile/profile-reset-demo.test.tsx |
| F-81 | Annahme (Paulo, 12.12.2026), Stripe-Demo | nein | AK7 | Komponente | src/components/app/app-shell-demo-banner.test.tsx |
| F-82 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/payments/booking-payment-state.test.ts |
| F-82 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK2 | Komponente | src/components/venues/operator-payment-tone.test.tsx |
| F-82 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK3 | Komponente | src/components/venues/operator-payment-tone.test.tsx |
| F-83 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK1 | Unit | src/lib/events/booking-entries.test.ts |
| F-83 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK2 | Unit | src/lib/events/booking-entries.test.ts |
| F-83 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK3 | Unit | src/lib/events/booking-entries.test.ts |
| F-83 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK4 | Unit | src/lib/events/booking-entries.test.ts |
| F-83 | Annahme (Paulo, 13.12.2026), Stripe-Demo | nein | AK5 | Komponente | src/components/my-events/booking-entry-card.test.tsx |
| F-61 | Annahme (Renat, 09.12.2026) | nein | – | – | – |
| F-31 | FB-58, H-2 | nein | – | – | – |
| F-32 | C-2, Z5, SM-R30 | ja | – | – | – |
| F-44 | rechtliche Vorgabe (Anbieterkennzeichnung) | nein | AK1 | Integration, E2E | src/components/legal/legal-pages.test.tsx |
| F-44 | rechtliche Vorgabe (Anbieterkennzeichnung) | nein | AK2 | Integration | src/components/legal/legal-pages.test.tsx |
| F-44 | rechtliche Vorgabe (Anbieterkennzeichnung) | nein | AK3 | E2E | e2e/f-44-f-45-rechtliches.spec.ts |
| F-44 | rechtliche Vorgabe (Anbieterkennzeichnung) | nein | AK4 | Integration, Fehlerfall | src/components/legal/legal-pages.test.tsx |
| F-45 | C-1, SM-R22, FB-14, FB-38 | nein | AK1 | Integration, E2E | src/components/legal/legal-pages.test.tsx<br>e2e/f-44-f-45-rechtliches.spec.ts |
| F-45 | C-1, SM-R22, FB-14, FB-38 | nein | AK2 | Integration | src/components/legal/legal-pages.test.tsx |
| F-45 | C-1, SM-R22, FB-14, FB-38 | nein | AK3 | Integration, E2E | src/components/auth/auth-form.test.tsx<br>e2e/f-44-f-45-rechtliches.spec.ts |
| F-45 | C-1, SM-R22, FB-14, FB-38 | nein | AK4 | Integration | src/components/legal/legal-pages.test.tsx |
| F-46 | Annahme | nein | – | – | – |
| F-47 | Annahme, NFR-1 | nein | – | – | – |
| F-48 | SM-R25, NFR-3 | nein | – | – | – |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK1 | Unit + Komponente | src/components/moderation/moderation-actions.test.tsx<br>src/lib/data/local-moderation-repository.test.ts<br>src/lib/data/supabase-error-translation.test.ts<br>src/lib/data/supabase-moderation-repository.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK2 | Unit | src/lib/data/local-moderation-repository.test.ts<br>src/lib/moderation/moderation-model.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK3 | Unit + Komponente | src/components/moderation/moderation-actions.test.tsx<br>src/lib/data/local-moderation-repository.test.ts<br>src/lib/data/supabase-moderation-repository.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK4 | Unit | src/lib/data/local-moderation-repository.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK5 | Unit + Komponente | src/components/moderation/moderation-actions.test.tsx<br>src/lib/data/local-moderation-repository.test.ts<br>src/lib/data/supabase-moderation-repository.test.ts<br>src/lib/moderation/moderation-model.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK6 | Unit | src/lib/data/local-moderation-repository.test.ts<br>src/lib/data/supabase-moderation-repository.test.ts<br>src/lib/moderation/moderation-model.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK7 | Unit | src/lib/data/local-moderation-repository.test.ts<br>src/lib/moderation/moderation-model.test.ts |
| F-63 | Annahme (Team, 09.12.2026), FB-55 | nein | AK8 | Unit + Komponente | src/components/moderation/moderation-actions.test.tsx<br>src/lib/data/local-moderation-repository.test.ts<br>src/lib/data/supabase-moderation-repository.test.ts<br>src/lib/moderation/moderation-model.test.ts |

## Lücken

- FB-08: entschieden, aber keine Story verweist darauf.
- FB-11: entschieden, aber keine Story verweist darauf.
- F-02 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-17 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-13 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-17 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-17 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-17 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-25 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-13 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-06 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-06 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-06 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-07 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-06 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-09 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-07 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-18 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-05 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-12 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-12 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-13 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-60 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-60 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-12 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-13 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK8: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK7: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-62 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-62 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-39 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-39 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-39 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK8: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK6: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK7: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-62 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-32 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-32 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-32 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-24 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-14 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-12 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-02 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-32 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-02 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-20 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-20 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-61 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK6: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK9: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-25 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-25 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-05 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-24 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK6: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-08 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-62 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-23 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-23 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-18 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-01 AK6: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-02 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-05 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-06 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-07 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-09 AK2: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-12 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-14 AK1: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-15 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-17 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-24 AK4: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK3: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-31 AK6: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-00 AK8: Test verweist auf ein Kriterium, das in keiner Spec steht.
- F-05 AK5: Test verweist auf ein Kriterium, das in keiner Spec steht.
