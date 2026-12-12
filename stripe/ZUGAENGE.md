# Stripe testen – Schritt für Schritt (Zugänge)

Diese Datei erklärt, wie du die Stripe-Zahlung in SportMate ausprobierst. Es fließt **kein echtes Geld**: Wir benutzen
nur den **Testmodus** von Stripe. Die App lehnt Live-Schlüssel (`sk_live_…`) ausdrücklich ab.

**Wichtig:** Trage hier keine echten Schlüssel ein und schicke sie niemandem (auch nicht im Chat). Diese Datei ist nur
eine Anleitung. Der Schlüssel kommt in die Datei `.env.local` (siehe Schritt 3). Diese Datei wird nie hochgeladen.

## Kurz erklärt

| Begriff | Bedeutung |
| --- | --- |
| Testmodus | Stripe tut so, als würde bezahlt. Es wird nichts abgebucht. |
| Geheimer Schlüssel (`sk_test_…`) | Das „Passwort“, mit dem SportMate bei Stripe eine Zahlung anlegen darf. Nur auf dem Server, nie im Browser. |
| Checkout | Die fertige Bezahlseite von Stripe. Dorthin schickt die App dich zum Bezahlen. |
| Dashboard | Deine Übersicht bei Stripe. Dort siehst du alle Testzahlungen und kannst sie erstatten (das ist der „Admin“). |

## Schritt 1: Stripe-Konto anlegen (einmalig, ca. 5 Minuten)

1. Öffne <https://dashboard.stripe.com/register> und lege ein kostenloses Konto an (E-Mail und Passwort reichen).
2. Wenn Stripe Firmendaten oder eine Bankverbindung verlangt: **überspringen** („Später“ oder „Überspringen“).
   Das brauchst du nur, um echtes Geld zu empfangen, nicht zum Testen.
3. Stelle oben im Dashboard auf **Testmodus** (oder „Sandbox“). Dort steht meist ein orangefarbenes Zeichen „Testmodus“.

## Schritt 2: Geheimen Testschlüssel kopieren

1. Im Dashboard (Testmodus): **Entwickler → API-Schlüssel** (englisch: *Developers → API keys*).
2. Beim **Geheimen Schlüssel** (*Secret key*) auf „Schlüssel erstellen“ bzw. „Anzeigen“ klicken und kopieren.
   Er beginnt mit `sk_test_`. Du brauchst **nur diesen einen** Schlüssel (nicht den mit `pk_test_`).
3. Stripe zeigt den Schlüssel nur einmal ganz an. Wenn du ihn verlierst, erstelle einfach einen neuen.

## Schritt 3: Schlüssel in `.env.local` eintragen

1. Lege im Projektordner (dort, wo auch `package.json` liegt) eine Datei mit dem Namen `.env.local` an.
2. Schreibe genau diese eine Zeile hinein und ersetze den Teil hinter dem Gleichheitszeichen durch deinen Schlüssel:

```
STRIPE_SECRET_KEY=sk_test_HIER_DEIN_SCHLUESSEL
```

3. Speichern. Trage **keine** Supabase-Werte ein. Ohne Supabase läuft SportMate im Demo-Modus, und genau dort ist
   die Stripe-Zahlung gebaut.

## Schritt 4: App starten

```bash
npm install     # nur beim ersten Mal
npm run dev
```

Öffne <http://localhost:3000>. Läuft schon ein anderer Entwicklungsserver (Port 3000 belegt), beende ihn zuerst.
Tipp: In Chrome die Handyansicht einschalten (Entwicklertools, Geräte-Symbol).

## Schritt 5: Bezahlen ausprobieren

Die Demo-Buchung ist schon bestätigt, du musst nichts vorher anlegen.

1. Oben im Profil als **Lea** anmelden (Anmeldeseite: Demo-Person „Lea“ wählen).
2. Unten **Meine Anfragen** öffnen. Du siehst eine bestätigte Hallenbuchung mit dem Endpreis 50 €.
3. Du siehst den Knopf **„Halle bezahlen: 50 € (Testmodus)“**. Darauf klicken.
4. Auf der Stripe-Seite bezahlst du mit der **Testkarte**:
   - Kartennummer: `4242 4242 4242 4242`
   - Ablaufdatum: ein beliebiges Datum in der Zukunft (z. B. `12/34`)
   - Prüfnummer (CVC): `123`
   - Name und E-Mail: beliebig
5. Danach landest du wieder in SportMate und siehst **„Bezahlt: 50 €“**.
6. Im Stripe-Dashboard (Testmodus) unter **Zahlungen** steht die Zahlung über 50,00 €.

Weitere Testkarten von Stripe: `4000 0000 0000 0002` wird abgelehnt (zum Testen einer fehlgeschlagenen Zahlung).

## Weitere Dinge zum Ausprobieren

- **Anzahlung:** In „Meine Anfragen“ bei der Zahlungsart „Anzahlung“ wählen und z. B. 20 % eingeben. Der Rest bleibt
  „vor Ort“.
- **Endpreis festlegen (als Betreiberin):** Als **Nora** anmelden, unter „Betreiber“ eine neue Anfrage bestätigen.
  Es erscheint ein Feld „Endpreis (€)“, vorbelegt mit dem Richtpreis.
- **Kosten aufteilen:** Als **Lea** in „Meine Anfragen“ auf „Kosten aufteilen“. Das feste Demo-Treffen
  „Badminton in der Halle (Testdaten)“ hat Lea und Tom. Danach kann Tom seinen Anteil bezahlen
  (Anmelden als Tom, „Meine Treffen“).
- **Abbrechen:** Auf der Stripe-Seite „Zurück“ wählen: Die App zeigt „Zahlung abgebrochen – es wurde nichts abgebucht.“

**Hinweis zum Demo-Modus:** Beim Neuladen springen Treffen und Anfragen auf den Ausgangszustand zurück. Zahlungen und
Anteile bleiben im Browser (localStorage) erhalten, damit die Rückkehr von Stripe funktioniert. Willst du neu anfangen:
Browserdaten für `localhost` löschen.

## Wenn etwas nicht klappt

| Problem | Ursache und Lösung |
| --- | --- |
| Es gibt keinen Knopf „Halle bezahlen“ | Schlüssel fehlt oder beginnt nicht mit `sk_test_`. `.env.local` prüfen, `npm run dev` neu starten. |
| Der Knopf fehlt trotz Schlüssel | Du bist nicht als Lea angemeldet, oder die App läuft mit Supabase-Werten (dann ist Bezahlen aus). |
| „Die Zahlung konnte nicht gestartet werden“ | Der Schlüssel ist ungültig oder abgelaufen. Im Dashboard einen neuen erstellen. |
| Stripe lehnt die Sitzung ab | Selten: Die App fordert nur Kartenzahlung an. Fehlermeldung an das Team geben. |
| Nach der Zahlung steht „Zahlung nicht gefunden“ | Seite neu laden oder zuerst bei „Meine Anfragen“ nachsehen. Browserdaten nicht zwischendurch löschen. |

## Sicherheit

- Der geheime Schlüssel steht nur in `.env.local` (nicht im Code, nicht auf GitHub).
- Schlüssel verloren oder versehentlich geteilt? Im Dashboard unter API-Schlüssel widerrufen und neu erstellen.
- Für echte Zahlungen (Live-Modus) ist diese Demo **nicht** freigegeben. Das Team müsste vorher über die Vision
  („Bezahlung“ ist dort ein Nicht-Ziel) und die Architekturentscheidung ADR-0015 entscheiden.
