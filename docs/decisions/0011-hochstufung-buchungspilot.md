# ADR-0011: Hochstufung des Sportstätten-Buchungspilots (E-8) inklusive Betreiberseite

Status: angenommen (Teamentscheidung 07.12.2026; Dokument bestätigt: Renat Schentler, 26.12.2026) · Datum: 2026-12-07 · Rolle: architect (im Auftrag des Orchestrators)

> Hinweis (07.12.2026): Die Story-IDs in dieser Notiz sind die des Pilots vor dem ID-Abgleich. Zuordnung alt → neu siehe
> [ADR-0013](0013-id-abgleich-hallenpilot.md) (u. a. F-36 → F-42/F-43, F-37 → F-49, F-38 → F-50, F-35 AK5 → F-40 AK2).

## Kontext
Bis P5 war E-8 bewusst klein gehalten: F-33/F-34 Could, F-35 (Betreiber bestätigt) Won't. Gründe aus dem Backlog:
- Kein realer Betreiber hat eine Kooperation zugesagt; die einzige echte Betreiberin (INT-03) will keinen zweiten Kalender
  pflegen und höchstens einen Test mit wenigen Anfragen machen (FB-28). H-3b ist nicht bestätigt.
- Nur 1 von 4 befragten Studierenden nennt Platzsuche/Buchung als Hauptproblem (FB-07).
- Die ausführlichere Betreibersicht SIM-05 ist eine KI-Simulation und zählt nicht als Feedback.
- Für Bestätigen/Ablehnen per E-Mail-Link ohne Konto (DR-5.3.1) gibt es keinen E-Mail-Dienst und keine sicheren Aktionslinks.

Am 07.12.2026 hat das Team („ganzer Pilot + Extras“) entschieden, den Piloten vollständig umzusetzen: Hallenanfrage,
Preis/Storno vorab, Betreiberentscheidung ohne Doppelbestätigung, dazu Halle anlegen (F-36), Belegungskalender (F-37) und
Kopplung an Treffen (F-38). Ziel ist, in den Nutzertests P6/P7 einen bedienbaren Ablauf zeigen und prüfen zu können.

## Entscheidung
- F-33, F-34 werden Should, F-35 wird Should (vorher Won't), neu F-36 Should, F-37 und F-38 Could.
- Quelle der neuen bzw. hochgestuften Stories: „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“.
  Es gibt **keine** neue Nutzerevidenz; die Hochstufung ist eine Produktentscheidung des Teams, kein Ergebnis aus Feedback.
- Die Betreiberentscheidung läuft **in der App mit Konto** (Rolle „Betreiber“ im Profil), nicht per E-Mail-Link.
  DR-5.3.1 bleibt Won't, DR-5.1.3 (Anfrage-E-Mail) bleibt offen.
- Alles Sichtbare an Hallen ist Testdaten („Halle Demo (Testdaten)“); keine reale Halle wird als buchbar dargestellt.
- Prüfung mit echten Personen in P6/P7: (1) Verstehen Gruppenverantwortliche „Angefragt – noch keine verbindliche Buchung“
  und den Richtpreis? (2) Würde eine reale Betreiberin Anfragen in der App bestätigen, statt einen zweiten Kalender zu
  pflegen (FB-28)? Ergebnis entscheidet, ob E-8 bleibt, zurückgestuft oder entfernt wird.

## Alternativen
| Alternative | Vorteil | Warum nicht |
| --- | --- | --- |
| Bei Could/Won't bleiben (Stand P5) | entspricht der Evidenz (FB-07, FB-28) | Team will den Piloten in P6/P7 vorführen und testen können; ohne Betreiberseite ist der Ablauf nicht erlebbar |
| Nur F-33/F-34 (Anfrage ohne Betreiberseite) | kleiner, kein Rechtekonzept für Betreiber | Anfragen blieben für immer „Angefragt“; der Kern (verbindliche Bestätigung, NFR-6) wäre nicht prüfbar |
| Bestätigung per E-Mail-Link ohne Konto (DR-5.3.1) | Betreiber braucht kein Konto | kein E-Mail-Dienst, sichere Einmal-Links wären neue Sicherheitsfläche; widerspricht „keine Secrets/kein service_role“ |

## Konsequenzen
- Positiv: vollständiger, vorführbarer Ablauf Anfrage → Entscheidung → Treffen mit gebuchter Halle, in beiden Datenmodi.
- Negativ: deutlich mehr Umfang (Schema, RLS, neue Rolle) für eine **nicht validierte** Hypothese (H-3b). Risiko, Aufwand in
  eine Funktion zu stecken, die echte Betreiber nicht nutzen (FB-28).
- Neue Schema- und Rechteteile (Migration `0003`) brauchen menschliches Review vor dem Anwenden.
- Ehrlichkeit in Präsentation und Abgabe: E-8 wird als „Pilot auf Annahmebasis“ bezeichnet, nicht als nachgewiesener Bedarf.
- Neu prüfen nach den Nutzertests P6/P7 oder sobald eine reale Betreiberin zu- oder absagt.
