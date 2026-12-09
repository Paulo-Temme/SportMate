# F-03: Profil mit Anzeigename, Sportarten, Niveau, Altersgruppe – erweitert und öffentliches Profil

Epic: E-1 Konto und Profil · Priorität: mittel · Größe: M
Art: ändern · Issue: #61
Status: freigegeben am 09.12.2026 von nife1060 (Auftrag im Chat: „Nutzer Profile ausbessern, erweitern und ansprechender gestalten“; menschliche Bestätigung der AK-Details offen)

## Änderung oder Entfernung
- Anlass: Wunsch des Teams vom 09.12.2026.
- Bisherige AKs → neue AKs: AK1–AK4 bleiben unverändert; AK5–AK11 kommen dazu.
- Gestaltung (Fassung 2, 09.12.2026): Kopf als dunkle Kachel wie „Nächstes Treffen“ mit Spielfeldlinien, Avatar in Akzentfarbe, Kennzahlen zählen hoch, Sportarten als Kacheln mit Niveau-Balken.
- Wegfallende Tests: keine.
- Geänderter Code: `src/components/profile/*` (Profilansicht neu gestaltet), `ParticipantEntry` bekommt `userId`, Teilnehmerliste verlinkt Namen.
- Betroffene Doku und Diagramme: `docs/backlog.md` (F-03), ER-Diagramm (`profiles`) beim nächsten `/sync`.

## Story
Als Sportinteressierte möchte ich einen Anzeigenamen, eine kurze Beschreibung, meinen Ort, meine Sportarten mit Niveau und meine Altersgruppe angeben, damit andere sehen, wer ich bin, ohne private Daten preiszugeben.

## Herkunft
Quelle: DR-1.2.1–3, SM-R02, FB-38, FB-35 (kein Pflicht-Langprofil); Wunsch des Teams vom 09.12.2026 (Annahme).
Stakeholder: Teilnehmende, Organisatorinnen.
Begründung: Vor einer Zusage wollen Menschen wissen, mit wem sie spielen; Organisatoren wollen Teilnehmende einschätzen.

## Szenario
Lea öffnet „Profil“, tippt „Profil bearbeiten“, wählt Volleyball (Fortgeschritten) und Laufen (Anfänger), Altersgruppe „20–25“, Ort „Flensburg-Mürwik“ und schreibt „Suche Leute für Beachvolleyball am Abend“. Tom ist im selben Treffen, tippt in der Teilnehmerliste auf „Lea“ und sieht ihr öffentliches Profil ohne E-Mail.

## Akzeptanzkriterien (funktional)
- AK1 (Unit): Gegeben eine angemeldete Person. Wenn sie Anzeigename `Lea`, Sportart Volleyball mit Niveau „Anfänger“ und Altersgruppe „20–25“ speichert, dann zeigt ihr Profil genau diese Werte.
- AK2 (Unit): Gegeben das Profilformular. Wenn der Anzeigename `L` lautet, dann wird nicht gespeichert und „2–40 Zeichen“ erscheint.
- AK3 (Unit): Gegeben ein gespeichertes Profil. Wenn eine andere Person es ansieht, dann sieht sie Anzeigename, Sportarten mit Niveau und Altersgruppe, aber weder E-Mail noch Geburtsdatum.
- AK4 (Unit): Gegeben eine neu registrierte Person ohne Profilangaben. Wenn sie einem Treffen beitreten will, dann ist das ohne Ausfüllen des Profils möglich.
- AK5 (Komponente): Die Profilseite zeigt Initiale, Anzeigename, Ort (falls gesetzt), „Mitglied seit <Monat Jahr>“ und „Über mich“.
- AK6 (Unit + Komponente): „Profil bearbeiten“ speichert Anzeigename (2–40), Über mich (höchstens 200 Zeichen), Ort (höchstens 40), Altersgruppe (unter 20, 20–25, 26–35, 36–50, über 50) und bis zu 6 Sportarten aus der festen Liste mit Niveau (Anfänger, Fortgeschritten, Profi); danach „Profil gespeichert“. Zu lange Texte zeigen „Höchstens 200 Zeichen“ bzw. „Höchstens 40 Zeichen“.
- AK7 (Komponente): Kennzahlen „Treffen dabei“, „organisiert“, „Sportarten“.
- AK8 (Komponente): `/profil/<id>` zeigt das öffentliche Profil; unbekannte Kennung zeigt „Profil nicht gefunden“.
- AK9 (Komponente): Namen in der Teilnehmerliste sind Links zu `/profil/<id>`.
- AK11 (Unit + Komponente, ergänzt 09.12.2026 nach Feedback „wirkt langweilig und leblos“): Das eigene Profil zeigt „Profil zu x % ausgefüllt“ (Sportart, Über mich, Ort, Altersgruppe je 25 %) mit Fortschrittsbalken und Links zu den fehlenden Angaben; bei 100 % entfällt die Anzeige.
- AK10 (Komponente): Leeres Profil zeigt Hinweise statt leerer Flächen (eigenes Profil: „Erzähl kurz, was du gern spielst.“; fremdes: „Noch keine Angaben.“).

## Randbedingungen
- Design nach `docs/design.md` (keine Verläufe, Initialen statt Fotos, ein Akzent).
- Supabase: neue Spalten nur über Migration `0009`; Spaltenrechte nur für die eigene Zeile.

## Nicht enthalten
- Profilfotos, Geburtsdatum, Konto löschen (F-04).

## Entwurf
- Kernlogik: `src/lib/profile/profile-model.ts` (Typen, Listen, `validateProfileInput`, `normalizeProfileInput`, `formatMemberSince`).
- Datenzugriff: `src/lib/data/profile-repository.ts` (Schnittstelle), `local-profile-repository.ts`, `supabase-profile-repository.ts`, `profile-row-mapping.ts`; `DataServices.profiles`.
- Oberfläche: `src/components/profile/*`, Routen `/profil/bearbeiten`, `/profil/[id]`.
- Datenmodell: `profiles.bio`, `profiles.home_area`, `profiles.age_group`, `profiles.sports` (jsonb, Liste aus `{sport, level}`).
