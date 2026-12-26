# Use Cases

Die Use Cases beschreiben die wichtigsten Abläufe aus Sicht der Akteure, geordnet nach den Epics aus `docs/backlog.md`.
Sie ergänzen die User Stories: Eine Story beschreibt einen Nutzen, ein Use Case den ganzen Ablauf mit allen Abzweigungen.
Die Schritte sind nummeriert; Ausnahmen stehen als a), b) direkt beim betroffenen Schritt. Meldungstexte und Grenzwerte
stammen aus den Akzeptanzkriterien der genannten Stories. Weichen beide voneinander ab, gelten die Akzeptanzkriterien.

Stand: 26.12.2026. „Stand“ je Use Case: umgesetzt (alle beteiligten Stories umgesetzt), teilweise oder geplant.

## Akteure

| Akteur | Beschreibung |
| --- | --- |
| Gast | Besucht SportMate ohne Konto; darf stöbern, aber nicht mitmachen. |
| Sportinteressierte | Angemeldete Person, die Treffen sucht und beitritt. Nach dem Beitritt: Teilnehmende. |
| Organisator | Angemeldete Person, die ein Treffen erstellt hat und es verwaltet. |
| Gruppenverantwortliche | Angemeldete Person, die für ihre Gruppe eine Halle anfragt. |
| Hallenbetreiber | Konto mit Betreiberrolle; pflegt eigene Hallen und entscheidet Anfragen. Im Pilot mit Testdaten. |
| Zeitsteuerung | Regelmäßige Prüfung im System, zum Beispiel 2 Stunden vor Beginn eines Treffens. |

## Epic 1: Konto und Profil

### Use Case 1.1: Registrieren

- **Ziel:** Ein neues Konto anlegen, um Treffen zu erstellen und ihnen beizutreten.
- **Akteure:** Gast
- **Stories:** F-01, F-45 · **Stand:** teilweise (F-45: Text noch nicht von einem Menschen geprüft)
- **Ablauf im Entwurf:** [design-07](../diagramme/design-07-anmelden.md)
- **Vorbedingung:** Die Person ist nicht angemeldet.
- **Schritte:**
  1. Der Gast wählt „Anmelden“ und wechselt zu „Registrieren“.
  2. Er gibt E-Mail und Passwort ein; vor dem Absenden ist die Datenschutzerklärung verlinkt.
  3. Das System prüft die Eingaben.
     - a) Passwort kürzer als 8 Zeichen: Hinweis „Mindestens 8 Zeichen“, kein Konto wird angelegt.
     - b) E-Mail wird bereits verwendet: Hinweis „Diese E-Mail wird bereits verwendet“, kein zweites Konto.
  4. Das System legt das Konto an und meldet die Person an.
- **Ergebnis:** Die Person ist angemeldet; die Kopfzeile zeigt „Profil“ statt „Anmelden“.

### Use Case 1.2: Anmelden, abmelden und zurück zum Treffen

- **Ziel:** Mit dem eigenen Konto weitermachen, auch wenn die Anmeldung erst beim Mitmachen verlangt wird.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-01, F-02 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** [design-07](../diagramme/design-07-anmelden.md)
- **Vorbedingung:** Ein Konto existiert.
- **Schritte:**
  1. Der Gast sieht sich ein Treffen an und wählt „Jetzt teilnehmen“ oder „Treffen erstellen“.
  2. Das System zeigt die Anmeldung statt der Aktion.
  3. Der Gast gibt E-Mail und Passwort ein.
     - a) Falsches Passwort: Hinweis „E-Mail oder Passwort falsch“, die Person bleibt abgemeldet.
     - b) Passwort vergessen: weiter mit Use Case 1.3.
  4. Das System meldet die Person an und führt sie zurück zur vorherigen Seite; eine Teilnahme wird nicht automatisch ausgelöst.
  5. Später wählt die Person „Abmelden“; „Treffen erstellen“ führt danach wieder zur Anmeldung.
     - a) Eine angemeldete Person öffnet die Anmeldeseite: Hinweis „Du bist bereits angemeldet“ mit Link zum Profil.
- **Ergebnis:** Die Person ist angemeldet und an der Stelle, an der sie mitmachen wollte.

### Use Case 1.3: Passwort zurücksetzen

- **Ziel:** Nach einem vergessenen Passwort wieder ins eigene Konto kommen.
- **Akteure:** Gast
- **Stories:** F-36 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-21](../diagramme/design-21-passwort-zuruecksetzen.md)
- **Vorbedingung:** Die Person ist nicht angemeldet; die App läuft nicht im Demo-Modus.
- **Schritte:**
  1. Der Gast wählt auf der Anmeldeseite „Passwort vergessen“ und gibt seine E-Mail ein.
  2. Das System zeigt immer dieselbe Meldung „Wenn ein Konto zu dieser E-Mail existiert, haben wir dir einen Link geschickt“.
     - a) Es gibt kein Konto zu dieser E-Mail: Es wird keine E-Mail versandt; die Meldung verrät das nicht.
     - b) Demo-Modus: Hinweis „Im Demo-Modus nicht verfügbar“.
  3. Der Gast öffnet den Link aus der E-Mail.
     - a) Link älter als 60 Minuten oder schon benutzt: Hinweis „Der Link ist abgelaufen – fordere einen neuen an“.
  4. Er gibt ein neues Passwort ein.
     - a) Kürzer als 8 Zeichen: Hinweis „Mindestens 8 Zeichen“, nichts wird gespeichert.
  5. Das System speichert das neue Passwort; das alte gilt nicht mehr.
- **Ergebnis:** Die Anmeldung gelingt mit dem neuen Passwort.

### Use Case 1.4: Profil pflegen

- **Ziel:** Anderen zeigen, wer man ist und was man spielt, ohne private Daten preiszugeben.
- **Akteure:** Sportinteressierte
- **Stories:** F-03 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** [design-22](../diagramme/design-22-profil-pflegen.md)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Profil“.
  2. Sie gibt Anzeigenamen, Sportarten mit Niveau und Altersgruppe an.
  3. Das System prüft die Angaben.
     - a) Anzeigename kürzer als 2 oder länger als 40 Zeichen: Hinweis „2–40 Zeichen“, nichts wird gespeichert.
  4. Das System speichert das Profil.
- **Ergebnis:** Andere sehen Anzeigename, Sportarten mit Niveau und Altersgruppe, aber weder E-Mail noch Geburtsdatum.
  Ein leeres Profil hindert niemanden am Beitreten.

### Use Case 1.5: Konto löschen

- **Ziel:** Das eigene Konto mit allen Daten entfernen.
- **Akteure:** Sportinteressierte
- **Stories:** F-04 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-23](../diagramme/design-23-konto-loeschen.md)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person wählt im Profil „Konto löschen“.
  2. Das System fragt nach einer Bestätigung.
  3. Die Person bestätigt.
     - a) Sie organisiert noch ein kommendes Treffen: Hinweis „Sage zuerst deine Treffen ab“, nichts wird gelöscht.
  4. Das System entfernt Konto und Teilnahmen und meldet die Person ab.
- **Ergebnis:** Die Anmeldung mit den alten Zugangsdaten schlägt fehl; Treffen, an denen sie teilnahm, haben einen Platz mehr frei.

## Epic 2: Treffen entdecken

### Use Case 2.1: Treffen in der Liste finden und filtern

- **Ziel:** Schnell ein passendes kommendes Treffen mit freien Plätzen finden.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-05, F-06, F-07, F-09 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** [design-04](../diagramme/design-04-treffen-suchen.md)
- **Vorbedingung:** keine; Stöbern geht ohne Konto.
- **Schritte:**
  1. Die Person öffnet „Entdecken“.
  2. Das System zeigt kommende Treffen mit „x von y Plätzen frei“; ausgebuchte stehen zuletzt, begonnene und abgesagte fehlen.
  3. Die Person wählt Sportarten (oder „Weitere“ für Treffen mit eigener Sportart), Zeitraum („Heute“, „Morgen“, „Diese Woche“ oder ein Datum), Niveau oder Altersgruppe
     oder gibt ein Suchwort ein.
  4. Das System zeigt nur passende Treffen; Treffen mit „Alle Niveaus“ oder ohne Altersgruppe passen immer.
     - a) Kein Treffen passt: „Keine Treffen gefunden“ mit Link „Selbst ein Treffen erstellen“.
     - b) Suchwort besteht nur aus Leerzeichen: Das System zeigt alle Treffen.
  5. Die Person wählt ein Treffen und gelangt zu den Details (Use Case 3.1).
     - a) „Filter zurücksetzen“: Die Liste zeigt wieder alle kommenden Treffen.
- **Ergebnis:** Die Person hat ein passendes Treffen gefunden oder weiß, dass es keines gibt, und kann selbst eines erstellen.

### Use Case 2.2: Treffen auf der Karte finden

- **Ziel:** Erkennen, wo die Treffen stattfinden.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-08 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** [design-20](../diagramme/design-20-karte.md)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person öffnet „Entdecken“; die Karte zeigt dieselben Treffen wie die Liste, auch nach dem Filtern.
  2. Liegen Treffen nah beieinander, fasst das System sie zu einer Gruppe mit Anzahl zusammen.
     - a) Die Person wählt eine Gruppe: Die Treffen erscheinen einzeln; „Alle Treffen auf der Karte zeigen“ stellt die Gesamtansicht wieder her.
  3. Die Person wählt eine Markierung; die Details des Treffens öffnen sich.
     - a) Die Kartenkacheln laden nicht: Die Karte zeigt „Karte nicht verfügbar“, die Liste bleibt bedienbar.
- **Ergebnis:** Die Person kennt den Ort des Treffens.

### Use Case 2.3: Treffen in der Nähe eines Ortes suchen

- **Ziel:** Nur Treffen in erreichbarer Nähe sehen, ohne den eigenen Standort preiszugeben.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-10, F-11 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-24](../diagramme/design-24-umkreissuche.md)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person gibt einen Stadtteil ein, zum Beispiel „Weiche“, oder wählt „Meinen Standort verwenden“.
     - a) Standortfreigabe verweigert: Hinweis „Standort nicht freigegeben – gib einen Ort ein“, die Ortssuche ist ausgewählt.
  2. Sie wählt einen Umkreis von 2, 5, 10 oder 20 km; vorausgewählt sind 5 km.
  3. Das System zentriert die Karte auf den Ort und zeigt nur Treffen im Umkreis.
- **Ergebnis:** Die Person sieht Treffen in ihrer Nähe. Der Suchort wird weder im Konto noch in der Datenbank gespeichert.

## Epic 3: Treffen-Details

### Use Case 3.1: Treffendetails ansehen und entscheiden

- **Ziel:** Vor der Zusage alles wissen, was für eine sichere Entscheidung nötig ist.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-12, F-13, F-14, F-20, F-25 · **Stand:** teilweise
- **Ablauf im Entwurf:** [design-16](../diagramme/design-16-treffendetails.md)
- **Vorbedingung:** Ein Treffen wurde in Liste, Karte oder über einen Link gewählt.
- **Schritte:**
  1. Das System zeigt Sportart, Tag und Uhrzeit, Treffpunkt, Niveau, Altersangabe, freie Plätze und den Status
     „Sucht noch Mitspielende (noch n)“ oder „Findet statt“.
  2. Es zeigt, was mitzubringen ist, und „Was erwartet dich?“.
  3. Es zeigt, wer organisiert, mit Anzahl organisierter Treffen, aber ohne Kontaktdaten.
  4. Teilnehmende und der Organisator sehen die Anzeigenamen aller Teilnehmenden; andere sehen nur die Anzahl.
     - a) Treffen ausgebucht: „Ausgebucht“ statt freier Plätze, kein Beitritt möglich.
     - b) Treffen abgesagt: „Abgesagt“, keine Schaltfläche zum Teilnehmen.
  5. Die Person entscheidet sich und tritt bei (Use Case 5.1) oder geht zurück zur Übersicht.
- **Ergebnis:** Die Person kann ohne Rückfrage über ihre Teilnahme entscheiden.

### Use Case 3.2: Treffen teilen und Route öffnen

- **Ziel:** Ein Treffen an die eigene Gruppe weitergeben und den Treffpunkt finden.
- **Akteure:** Organisator, Teilnehmende, Gast
- **Stories:** F-15, F-16 · **Stand:** teilweise (F-16 geplant)
- **Ablauf im Entwurf:** [design-16](../diagramme/design-16-treffendetails.md)
- **Vorbedingung:** Die Details eines Treffens sind geöffnet.
- **Schritte:**
  1. Die Person wählt „Link kopieren“; das System kopiert den Link und meldet „Link kopiert“.
  2. Eine andere Person öffnet den Link ohne Anmeldung und sieht die Details.
     - a) Das Treffen gibt es nicht: „Treffen nicht gefunden“ mit Link zur Übersicht.
  3. Eine Teilnehmende wählt „Route öffnen“; in einem neuen Tab öffnet sich eine Routenplanung zum Treffpunkt.
- **Ergebnis:** Die Gruppe findet das Treffen und den Weg dorthin.

## Epic 4: Treffen organisieren

### Use Case 4.1: Treffen erstellen

- **Ziel:** Ein Treffen veröffentlichen, damit fehlende Mitspieler beitreten.
- **Akteure:** Organisator
- **Stories:** F-17, F-25, F-51, F-52, F-53, F-57, F-59 · **Stand:** teilweise (F-52: Test gegen den echten Ortssuchdienst offen; F-59 geplant)
- **Ablauf im Entwurf:** [design-05](../diagramme/design-05-treffen-erstellen.md)
- **Vorbedingung:** Die Person ist angemeldet; sonst zuerst Use Case 1.2.
- **Schritte:**
  1. Der Organisator wählt „Treffen erstellen“.
  2. Er gibt Titel, Sportart (eine der festen oder „Andere Sportart“ mit eigenem Namen), Treffpunkt mit Kartenpunkt (auf Wunsch über PLZ, Ort und optional Straße mit „Suchen“, F-52), Datum, Beginn und Ende, Kapazität, Mindestzahl, Niveau,
     Altersgruppe, Mitbringen und Beschreibung ein.
  3. Er wählt „Veröffentlichen“; das System prüft die Angaben.
     - a) Treffpunkt fehlt: Feld markiert mit „Bitte den Treffpunkt mit 5–200 Zeichen beschreiben.“, nichts wird gespeichert.
     - b) Beginn liegt in der Vergangenheit: „Der Termin muss in der Zukunft liegen“.
     - c) Ende vor Beginn: „Das Ende muss nach dem Beginn liegen“.
     - d) Kapazität unter 2 oder über 50: „Die maximale Teilnehmerzahl muss zwischen 2 und 50 liegen.“
     - e) Mindestzahl größer als Kapazität: „Mindestzahl darf die Plätze nicht übersteigen“.
     - f) Das neue Treffen überschneidet sich zeitlich mit einem eigenen, nicht abgesagten Treffen: Das Formular zeigt „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“ als Fehler, nichts wird gespeichert; direkt anschließend ist erlaubt (F-53).
     - g) „Andere Sportart“ ist gewählt, der Name hat weniger als 2 oder mehr als 30 Zeichen: Feld markiert mit „Bitte eine Sportart mit 2–30 Zeichen angeben.“, Schritt 2 öffnet sich nicht. Leerzeichen am Rand werden entfernt; eine Schreibweise einer festen Sportart („volleyball“) wird zur festen Sportart (F-51).
     - h) Ortssuche (F-52): Eingabe leer oder PLZ ohne 5 Ziffern: „Bitte PLZ (5 Ziffern) oder Ort angeben.“; Ort nicht gefunden: „Ort nicht gefunden – prüfe PLZ und Ort.“; Dienst nicht erreichbar: „Suche gerade nicht möglich – verschiebe die Karte selbst.“ In allen Fällen bleibt der Punkt unverändert und die Karte lässt sich von Hand verschieben.
  4. Das System speichert das Treffen; der Organisator zählt als erster Teilnehmender.
- **Ergebnis:** Das Treffen erscheint in Liste und Karte und unter „Meine Treffen“ mit „Ich organisiere“.

### Use Case 4.2: Treffen bearbeiten

- **Ziel:** Ein Treffen an geänderte Bedingungen anpassen.
- **Akteure:** Organisator
- **Stories:** F-19, F-26 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-25](../diagramme/design-25-treffen-bearbeiten.md)
- **Vorbedingung:** Der Organisator ist angemeldet; das Treffen hat noch nicht begonnen.
- **Schritte:**
  1. Der Organisator öffnet sein Treffen und wählt „Bearbeiten“.
     - a) Das Treffen hat schon begonnen: „Bearbeiten“ ist nicht verfügbar.
  2. Er ändert Zeit, Ort oder Plätze und speichert.
     - a) Kapazität kleiner als die Zahl der Angemeldeten: „Mindestens n – so viele sind schon angemeldet“, nichts wird gespeichert.
  3. Das System speichert die Änderung; Teilnehmende erhalten einen Hinweis (Use Case 6.1).
- **Ergebnis:** Alle sehen die neuen Angaben. Andere Personen können das Treffen nicht ändern; die Datenbank lehnt das ab.

### Use Case 4.3: Treffen absagen

- **Ziel:** Verhindern, dass jemand umsonst zum Treffpunkt kommt.
- **Akteure:** Organisator
- **Stories:** F-18, F-26, F-29 · **Stand:** teilweise (Hinweise geplant)
- **Ablauf im Entwurf:** [design-17](../diagramme/design-17-treffen-absagen.md)
- **Vorbedingung:** Der Organisator ist angemeldet; das Treffen ist kommend.
- **Schritte:**
  1. Der Organisator wählt „Treffen absagen“.
  2. Das System fragt nach einer Bestätigung; er bestätigt.
  3. Das System setzt den Status auf „Abgesagt“ und entfernt das Treffen aus Liste und Karte.
  4. Teilnehmende erhalten einen Hinweis, bei Absage weniger als 24 Stunden vor Beginn zusätzlich eine E-Mail (Use Case 6.1).
- **Ergebnis:** Das Treffen steht bei allen Teilnehmenden unter „Meine Treffen“ als „Abgesagt“; niemand kann mehr beitreten.

### Use Case 4.4: Teilnehmende verwalten

- **Ziel:** Wissen, wer kommt, und einen Platz freigeben, wenn jemand nicht kommt.
- **Akteure:** Organisator
- **Stories:** F-20, F-21 · **Stand:** teilweise (F-21 geplant)
- **Ablauf im Entwurf:** [design-28](../diagramme/design-28-teilnehmende-entfernen.md)
- **Vorbedingung:** Der Organisator ist angemeldet.
- **Schritte:**
  1. Der Organisator öffnet sein Treffen und sieht die Anzeigenamen aller Teilnehmenden, ohne E-Mail-Adressen.
  2. Er wählt bei einer Person „Entfernen“ und bestätigt.
     - a) Er wählt sich selbst: nicht möglich, Hinweis „Sage das Treffen stattdessen ab“.
  3. Das System entfernt die Person; ein Platz wird frei.
- **Ergebnis:** Die entfernte Person sieht das Treffen nicht mehr unter „Meine Treffen“.

## Epic 5: Teilnahme

### Use Case 5.1: Einem Treffen beitreten

- **Ziel:** Sicher wissen, dass man dabei ist.
- **Akteure:** Sportinteressierte
- **Stories:** F-22, F-25, F-27, F-53 · **Stand:** teilweise
- **Ablauf im Entwurf:** [design-06](../diagramme/design-06-teilnehmen.md)
- **Vorbedingung:** Das Treffen ist kommend und nicht abgesagt.
- **Schritte:**
  1. Die Person wählt in der Liste oder in den Details „Jetzt teilnehmen“.
     - a) Nicht angemeldet: Use Case 1.2, danach zurück zum Treffen.
     - b) Ausgebucht: Statt „Jetzt teilnehmen“ steht „Ausgebucht“.
     - c) Das Treffen überschneidet sich zeitlich mit einem eigenen, nicht abgesagten Treffen: Statt „Jetzt teilnehmen“ steht in den Details „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“; ein Klick in der Liste zeigt dieselbe Meldung als Fehler. Direkt anschließende Treffen (Ende = Beginn) sind erlaubt (F-53).
  2. Das System trägt die Person ein und zeigt „Du bist dabei“.
     - a) Zwei Personen wollen gleichzeitig den letzten Platz: Genau eine bekommt ihn, die andere sieht „Leider gerade ausgebucht“.
     - b) Doppelklick oder Wiederholung nach Netzfehler: Die Teilnehmerzahl bleibt gleich.
  3. Das System aktualisiert freie Plätze und Status; ist die Mindestzahl erreicht, steht dort „Findet statt“.
  4. Der Organisator erhält einen Hinweis (Use Case 6.2).
- **Ergebnis:** Das Treffen steht unter „Meine Treffen“ mit „Angemeldet“.

### Use Case 5.2: Teilnahme zurückziehen

- **Ziel:** Den eigenen Platz freigeben, wenn etwas dazwischenkommt.
- **Akteure:** Teilnehmende
- **Stories:** F-23, F-27 · **Stand:** teilweise (F-27 geplant)
- **Ablauf im Entwurf:** [design-08](../diagramme/design-08-zurueckziehen.md)
- **Vorbedingung:** Die Person nimmt am Treffen teil; es hat noch nicht begonnen.
- **Schritte:**
  1. Die Person wählt „Teilnahme zurückziehen“ und bestätigt.
     - a) Das Treffen hat schon begonnen: Zurückziehen ist nicht möglich.
  2. Das System entfernt nur diese Person; ein Platz wird frei.
  3. Der Organisator erhält einen Hinweis (Use Case 6.2).
- **Ergebnis:** Das Treffen steht nicht mehr unter ihren „Meine Treffen“.

### Use Case 5.3: Eigene Treffen überblicken

- **Ziel:** Wissen, was man organisiert und wo man zugesagt hat.
- **Akteure:** Sportinteressierte, Organisator
- **Stories:** F-24, F-54, F-56, F-83 · **Stand:** umgesetzt
- **Ablauf im Entwurf:** [design-18](../diagramme/design-18-meine-treffen.md)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Meine Treffen“.
  2. Das System zeigt organisierte Treffen mit „Ich organisiere“ und zugesagte mit „Angemeldet“, abgesagte mit „Abgesagt“.
     - a) Keine Treffen: „Noch keine Treffen“ mit Link zur Übersicht.
  3. Vergangene Treffen stehen unter „Vergangen“ und lassen sich mit „Nochmal organisieren“ als Vorlage nutzen.
  4. Das Profil zeigt die Anzahl der Treffen, bei denen sie dabei ist und die sie organisiert.
- **Ergebnis:** Die Person hat den Überblick über ihre Treffen.

## Epic 6: Benachrichtigungen

### Use Case 6.1: Über Änderung oder Absage informiert werden

- **Ziel:** Nicht umsonst losgehen.
- **Akteure:** Teilnehmende, Organisator
- **Stories:** F-26, F-29 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-26](../diagramme/design-26-hinweis-aenderung-absage.md)
- **Vorbedingung:** Die Person nimmt an einem Treffen teil.
- **Schritte:**
  1. Der Organisator ändert Zeit oder Ort oder sagt ab (Use Case 4.2 oder 4.3).
  2. Das System erzeugt für jede teilnehmende Person einen Hinweis, zum Beispiel „Treffen A: Beginn jetzt 19:00 Uhr“ mit Link.
     - a) Absage weniger als 24 Stunden vor Beginn: zusätzlich genau eine E-Mail „Abgesagt: <Titel>“.
  3. Beim nächsten Öffnen zeigt das Glockensymbol die Zahl neuer Hinweise.
  4. Die Person öffnet den Hinweis; er bleibt in der Liste, aber ohne Neu-Markierung.
- **Ergebnis:** Alle Teilnehmenden kennen die Änderung; Personen ohne Teilnahme erhalten nichts.

### Use Case 6.2: Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren

- **Ziel:** Wissen, ob das eigene Treffen angenommen wird, und rechtzeitig reagieren.
- **Akteure:** Organisator, Zeitsteuerung
- **Stories:** F-27, F-28 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-27](../diagramme/design-27-hinweis-organisator.md)
- **Vorbedingung:** Der Organisator hat ein kommendes Treffen.
- **Schritte:**
  1. Eine Person tritt bei oder zieht zurück (Use Case 5.1 oder 5.2).
  2. Das System erzeugt einen Hinweis, zum Beispiel „Tom ist dabei – 4 von 8“ oder „Tom hat abgesagt – 3 von 8“.
  3. Zwei Stunden vor Beginn prüft die Zeitsteuerung die Mindestzahl.
     - a) Mindestzahl erreicht: kein Hinweis.
  4. Fehlt die Mindestzahl, erhält der Organisator „Mindestzahl noch nicht erreicht (3 von 4)“.
- **Ergebnis:** Der Organisator kann rechtzeitig absagen oder weiter werben.

## Epic 7: Hallen finden und anfragen

Im Pilot sind alle Hallen gekennzeichnete Testdaten („(Testdaten)“ im Namen).

### Use Case 7.1: Passende Halle finden

- **Ziel:** Eine Halle finden, die zu Sportart und Zeit der Gruppe passt, und die Kosten vorher kennen.
- **Akteure:** Gruppenverantwortliche, Gast
- **Stories:** F-37, F-38, F-39, F-49, F-62 · **Stand:** teilweise (Mindestbuchung und „Preis auf Anfrage“ fehlen; Filter F-38, Schritte 2 und 3, geplant)
- **Ablauf im Entwurf:** [design-29](../diagramme/design-29-halle-finden.md)
- **Vorbedingung:** keine; Stöbern geht ohne Konto.
- **Schritte:**
  1. Die Person öffnet „Hallen“; das System zeigt Hallen auf Karte und Liste mit Name, Adresse und hervorgehobenem Richtpreis.
     - a) Keine Halle eingetragen: „Noch keine Hallen eingetragen“.
     - b) Kartenkacheln laden nicht: „Karte nicht verfügbar“, die Liste bleibt bedienbar.
  2. Sie wählt Sportart, Datum und Uhrzeit.
  3. Das System zeigt nur Hallen, die die Sportart anbieten, zu der Zeit geöffnet sind und keine bestätigte
     Anfrage zur gleichen Zeit haben; dabei steht „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“.
     - a) Keine Halle passt: „Keine passende Halle gefunden“ mit „Filter zurücksetzen“.
  4. Sie wählt eine Halle in der Liste oder auf der Karte; die Zeile klappt auf und zeigt sofort den Kalender der nächsten
     7 Tage (F-49), darunter „bis … Personen“ und „Betrieben von …“ (F-37, Fassung 2 vom 07.12.2026); Ausstattung, Richtpreis und Mindestbuchung zeigt die
     Hallenseite (F-39), erreichbar über „Halle anfragen“.
     - b) Eine andere Halle ist offen: der Klick schließt sie; die gewählte öffnet sich beim nächsten Klick.
     - c) Klick außerhalb der Liste oder Escape: Zeile und Kalender schließen sich.
     - a) Kein Preis hinterlegt: „Preis auf Anfrage“; eine Anfrage bleibt möglich.
- **Ergebnis:** Die Person kennt eine passende Halle mit Kosten und kann sie anfragen (Use Case 7.2).

### Use Case 7.2: Halle anfragen

- **Ziel:** Für die Gruppe eine Halle anfragen und wissen, dass die Anfrage noch nicht verbindlich ist.
- **Akteure:** Gruppenverantwortliche; beteiligt: Hallenbetreiber
- **Stories:** F-33, F-34, F-39, F-75 · **Stand:** teilweise (F-39)
- **Ablauf im Entwurf:** [design-30](../diagramme/design-30-halle-anfragen.md)
- **Vorbedingung:** Eine Halle ist gewählt (Use Case 7.1).
- **Schritte:**
  1. Die Person wählt „Halle anfragen“. Die Hallenseite zeigt dabei Ausstattung und Hallenregeln unter „Auf einen Blick“ und in einem Kartenausschnitt „Lage der Halle“, wo die Halle liegt (F-39 Fassung 2, 08.12.2026).
     - a) Nicht angemeldet: Use Case 1.2, danach zurück zum Formular.
  2. Sie gibt Datum, Beginn, Ende und Gruppengröße ein; Name und Kontakt der verantwortlichen Person kommen fest aus ihrem Konto (F-33 Fassung 2, 08.12.2026; die Sportart wird nicht mehr abgefragt).
     - a) Ende vor Beginn: „Das Ende muss nach dem Beginn liegen“, nichts wird gespeichert.
  3. Das System zeigt den Richtpreis für die gewählte Dauer, zum Beispiel „Richtpreis 50 € – endgültiger Preis laut
     Angebot des Betreibers“, und die Stornobedingungen; für die Hallenregeln verweist der Kasten auf „Auf einen Blick“ (F-39).
  4. Sie bestätigt „Hallenregeln und Stornobedingungen gelesen“ und sendet ab.
     - a) Häkchen fehlt: Es wird nicht gesendet.
  5. Das System speichert die Anfrage mit „Angefragt – noch keine verbindliche Buchung“ und dem Preis zum Zeitpunkt des Absendens.
- **Ergebnis:** Die Anfrage steht unter „Meine Anfragen“. Der Betreiber sieht nur Name und Kontakt der verantwortlichen
  Person, Gruppengröße, Zeit und, falls angegeben, die Sportart, keine Daten weiterer Personen.

### Use Case 7.3: Anfrage verfolgen und stornieren

- **Ziel:** Wissen, woran man ist, und keine Halle blockieren, die man nicht mehr braucht.
- **Akteure:** Gruppenverantwortliche
- **Stories:** F-40, F-41 · **Stand:** teilweise (Hinweis F-41, Schritt 2, geplant)
- **Ablauf im Entwurf:** [design-31](../diagramme/design-31-anfrage-verfolgen.md)
- **Vorbedingung:** Die Person ist angemeldet.
- **Schritte:**
  1. Die Person öffnet „Meine Anfragen“; das System zeigt jede Anfrage mit Status „Angefragt“, „Bestätigt“,
     „Abgelehnt“ oder „Storniert“.
     - a) Keine Anfragen: „Noch keine Anfragen“ mit Link zu „Hallen“.
  2. Entscheidet der Betreiber, erhält sie einen Hinweis, zum Beispiel „Halle Demo Nord: Anfrage für Fr, 12.12.,
     18:00–20:00 bestätigt“.
  3. Bei einer offenen oder bestätigten Anfrage wählt sie „Stornieren“ und bestätigt den Dialog „Anfrage stornieren?“, der auf
     die Stornobedingungen der Halle hinweist.
     - a) Der Termin hat schon begonnen: Stornieren ist nicht mehr möglich.
  4. Das System setzt den Status auf „Storniert“; die Zeit ist wieder frei.
- **Ergebnis:** Die Gruppe kennt den Stand; stornierte Anfragen erscheinen beim Betreiber nicht mehr als offen.
  Andere Personen können die Anfragen nicht lesen.

## Epic 8: Bereich für Hallenbetreiber

### Use Case 8.1: Halle pflegen

- **Ziel:** Gruppen sehen vor der Anfrage richtige Angaben.
- **Akteure:** Hallenbetreiber
- **Stories:** F-42, F-43, F-61, F-77 · **Stand:** teilweise (Mindestdauer fehlt; Bild-Upload nie mit dem echten Speicher ausgeführt)
- **Ablauf im Entwurf:** [design-32](../diagramme/design-32-halle-pflegen.md)
- **Vorbedingung:** Ein Konto mit Betreiberrolle ist angemeldet; die Rolle vergibt nur das Team.
- **Schritte:**
  1. Der Betreiber öffnet den „Betreiberbereich“ und wählt seine Halle.
     - a) Konto ohne Betreiberrolle: „Kein Zugriff“.
  2. Er ändert Adresse, Sportarten, Ausstattung (feste Auswahl und eigene Punkte, F-43 seit 08.12.2026), Bilder, Richtpreis, Stornobedingungen oder Öffnungszeiten und speichert; Bedingungen wie „keine Straßenschuhe“ stehen in den Hallenregeln.
     - a) Name oder Adresse fehlt: Meldung am Feld, nichts wird gespeichert.
     - b) Preis unter 0 € oder über 500 €: „Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.“
     - c) Ende eines Zeitfensters vor dem Beginn: „Ein Zeitfenster muss nach seinem Beginn enden.“
  3. Das System speichert die Angaben.
- **Ergebnis:** Die Hallendetails zeigen die neuen Angaben. Offene Anfragen behalten ihren Preis vom Absenden.
  Betreiber anderer Hallen können nichts ändern.

### Use Case 8.2: Anfrage entscheiden

- **Ziel:** Nur selbst bestätigte Termine sind verbindlich; eine Hallenzeit wird nie doppelt vergeben.
- **Akteure:** Hallenbetreiber; beteiligt: Gruppenverantwortliche
- **Stories:** F-35, F-41, F-42, F-49, F-55 · **Stand:** teilweise (Leerzustand in F-55 ungeprüft; Hinweis F-41 geplant)
- **Ablauf im Entwurf:** [design-33](../diagramme/design-33-anfrage-entscheiden.md)
- **Vorbedingung:** Der Betreiber ist angemeldet; es gibt eine offene Anfrage für seine Halle.
- **Schritte:**
  1. Der Betreiber öffnet den „Betreiberbereich“; das System zeigt die offenen Anfragen seiner Hallen mit Zeit, Sportart,
     Gruppengröße sowie Name und Kontakt der verantwortlichen Person.
  2. Er öffnet eine Anfrage.
     - a) Die Anfrage wurde inzwischen storniert: Sie steht als „Storniert“ da, ohne Schaltflächen zum Entscheiden.
  3. Er wählt „Bestätigen“ oder „Ablehnen“.
     - a) Die Zeit überschneidet sich mit einer bestätigten Anfrage: Beim Bestätigen erscheint „In dieser Zeit ist die Halle
       bereits bestätigt vergeben.“, die Anfrage bleibt „Angefragt“.
     - b) Zwei sich überschneidende Anfragen werden gleichzeitig bestätigt: Genau eine wird bestätigt, die andere bleibt „Angefragt“.
  4. Das System speichert die Entscheidung; die Gruppenverantwortliche erhält einen Hinweis (Use Case 7.3).
- **Ergebnis:** Die Anfrage ist „Bestätigt“ oder „Abgelehnt“.

## Epic 9: Vertrauen, Recht und Bedienbarkeit

### Use Case 9.1: SportMate kennenlernen

- **Ziel:** Beim ersten Besuch verstehen, was SportMate ist, und den passenden Einstieg finden.
- **Akteure:** Gast
- **Stories:** F-31, F-32, F-44, F-45 · **Stand:** teilweise (F-45: Text noch nicht von einem Menschen geprüft)
- **Ablauf im Entwurf:** [design-19](../diagramme/design-19-start-demo.md)
- **Vorbedingung:** keine
- **Schritte:**
  1. Der Gast öffnet die Startseite; sie zeigt, was SportMate ist, die Schritte „Sportart wählen → Treffen finden → Bin dabei“
     und eine Kartenvorschau mit echten kommenden Treffen.
     - a) Keine kommenden Treffen oder Ladefehler: ein erklärender Text statt Markierungen; beide Einstiege bleiben sichtbar.
     - b) Ohne Server-Konfiguration: Die App läuft im Demo-Modus mit dauerhaftem Hinweis „Demo-Modus“.
  2. Er wählt eine Sportart und landet in „Entdecken“ mit dieser Sportart vorgewählt.
     - a) Er wählt „Treffen erstellen“: als Gast zuerst die Anmeldung (Use Case 1.2).
  3. In der Fußzeile findet er Impressum und Datenschutzerklärung, lesbar ohne Anmeldung.
- **Ergebnis:** Der Gast weiß, was SportMate bietet und wer dahintersteht, und ist im passenden Bereich.

### Use Case 9.2: Mit Fehlern und Wartezeiten umgehen

- **Ziel:** Nie ratlos vor einer leeren oder technischen Seite stehen.
- **Akteure:** Gast, Sportinteressierte
- **Stories:** F-46, F-47, F-48 · **Stand:** geplant
- **Ablauf im Entwurf:** [design-34](../diagramme/design-34-fehler-und-laden.md)
- **Vorbedingung:** keine
- **Schritte:**
  1. Die Person öffnet eine Seite mit Liste, zum Beispiel „Entdecken“, „Meine Treffen“, „Hallen“ oder „Meine Anfragen“.
  2. Während des Ladens zeigt das System eine einheitliche Ladeanzeige, die auch ein Screenreader ansagt.
     - a) Die Daten kommen nicht: „Das hat nicht geklappt“ mit „Erneut versuchen“.
     - b) Es gibt keine Einträge: ein Leerzustand mit Text und nächstem Schritt.
  3. Die Person öffnet einen falschen Link.
     - a) Seite unbekannt: „Seite nicht gefunden“ mit „Zur Startseite“ und „Treffen entdecken“.
     - b) Unerwarteter Fehler: „Etwas ist schiefgelaufen“ mit „Erneut versuchen“, ohne technische Fehlermeldung.
  4. Alle Schritte gelingen auch nur mit der Tastatur, mit sichtbarem Fokus.
- **Ergebnis:** Die Person weiß in jeder Lage, was passiert und wie es weitergeht.

## Zuordnung Use Case → Stories

| Use Case | Stories | Stand |
| --- | --- | --- |
| 1.1 Registrieren | F-01, F-45 | teilweise |
| 1.2 Anmelden, abmelden und zurück zum Treffen | F-01, F-02 | umgesetzt |
| 1.3 Passwort zurücksetzen | F-36 | geplant |
| 1.4 Profil pflegen | F-03 | umgesetzt |
| 1.5 Konto löschen | F-04 | geplant |
| 2.1 Treffen in der Liste finden und filtern | F-05, F-06, F-07, F-09 | umgesetzt |
| 2.2 Treffen auf der Karte finden | F-08 | umgesetzt |
| 2.3 Treffen in der Nähe eines Ortes suchen | F-10, F-11 | geplant |
| 3.1 Treffendetails ansehen und entscheiden | F-12, F-13, F-14, F-20, F-25 | teilweise |
| 3.2 Treffen teilen und Route öffnen | F-15, F-16 | teilweise |
| 4.1 Treffen erstellen | F-17, F-25, F-51, F-52, F-53, F-57, F-59 | teilweise |
| 4.2 Treffen bearbeiten | F-19, F-26 | geplant |
| 4.3 Treffen absagen | F-18, F-26, F-29 | teilweise |
| 4.4 Teilnehmende verwalten | F-20, F-21 | teilweise |
| 5.1 Einem Treffen beitreten | F-22, F-25, F-27, F-53 | teilweise |
| 5.2 Teilnahme zurückziehen | F-23, F-27 | teilweise |
| 5.3 Eigene Treffen überblicken | F-24, F-54, F-56, F-83 | umgesetzt |
| 6.1 Über Änderung oder Absage informiert werden | F-26, F-29 | geplant |
| 6.2 Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren | F-27, F-28 | geplant |
| 7.1 Passende Halle finden | F-37, F-38, F-39, F-49, F-62 | teilweise |
| 7.2 Halle anfragen | F-33, F-34, F-39, F-75 | teilweise |
| 7.3 Anfrage verfolgen und stornieren | F-40, F-41 | teilweise |
| 8.1 Halle pflegen | F-42, F-43, F-61, F-77 | teilweise |
| 8.2 Anfrage entscheiden | F-35, F-41, F-42, F-49, F-55 | teilweise |
| 9.1 SportMate kennenlernen | F-31, F-32, F-44, F-45 | teilweise |
| 9.2 Mit Fehlern und Wartezeiten umgehen | F-46, F-47, F-48 | geplant |

Stories ohne eigenen Use Case: F-30 (Nachricht an die Gruppe, Won't), F-50 (Erweiterung von 4.1), F-58 und F-60 (Anzeige in 2.1 und 3.1), F-63 (melden und blockieren, Erweiterung von 4.4) sowie
die Bezahl-Demo F-64 bis F-67, F-70 bis F-74, F-76 und F-78 bis F-82, die nicht zum Produktumfang zählt.
