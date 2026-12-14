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

Es gibt keine fest eingebauten Buchungen mehr. Du legst alles selbst an, so wie echte Nutzer es tun.
Zwischen den Schritten **nicht mit F5 neu laden**. Anmelden und Abmelden geht über das **Profil**.

1. Als **Tom** anmelden, „Hallen“ öffnen und bei **„Sporthalle Hallenbetreiber (Testdaten)“** eine Anfrage stellen.
   Bei „Meine Anfragen“ steht sie als „Angefragt“.
2. Abmelden, als **Hallenbetreiber** anmelden, `/betreiber` öffnen, die Anfrage **bestätigen** und im Feld
   **„Endpreis (€)“** einen Betrag eintragen, z. B. `60`.
3. Abmelden, wieder als **Tom** anmelden, „Meine Anfragen“. Dort steht „Bestätigt“ und der Knopf **„Jetzt bezahlen“**.
4. Auf „Jetzt bezahlen“ klicken, dann wählen: **Allein zahlen** (voller Betrag oder Anzahlung) oder **Mit Freunden**
   (Häkchen bei Alex, Kim usw.; jede gewählte Person sieht danach bei „Meine Anfragen“ eine Einladung mit „Jetzt bezahlen“).
5. Auf den Hauptknopf klicken, z. B. „Halle bezahlen: 60 € (Testmodus)“. Du kommst zur Stripe-Seite.
6. Mit der **Testkarte** bezahlen:
   - Kartennummer: `4242 4242 4242 4242`
   - Ablaufdatum: ein beliebiges Datum in der Zukunft (z. B. `12/34`)
   - Prüfnummer (CVC): `123`; Name und E-Mail: beliebig
7. Zurück in SportMate steht **„Bezahlt“** mit Name, Betrag und Uhrzeit. Ein zweiter Zahlknopf erscheint nicht.
8. Der Hallenbetreiber sieht unter `/betreiber` beim Zahlungsstand, wer wie viel und wann bezahlt hat.
9. Im Stripe-Dashboard (Testmodus) unter **Zahlungen** steht die Zahlung.

Deine Anfragen und Zahlungen bleiben im Browser erhalten, auch nach Neuladen und nach der Rückkehr von Stripe.
Hallen, Personen und Beispieltreffen springen beim Neuladen auf den Anfangszustand zurück.
Zum Neustart im Profil auf **„Demo zurücksetzen“** klicken. Das löscht Anfragen und Zahlungen, nicht deine Anmeldung.

**Weitere Testkarten:** `4000 0000 0000 0002` wird abgelehnt; `4000 0025 0000 3155` verlangt eine zusätzliche Bestätigung.

## Weitere Dinge zum Ausprobieren

- **Anzahlung:** Bei „Allein zahlen“ die Zahlungsart „Anzahlung“ wählen, z. B. 20 %. Der Rest bleibt „vor Ort“.
- **Mit Freunden:** Haben alle bezahlt, steht bei allen „Komplett bezahlt“, und du siehst „x von y bezahlt“.
- **Abbrechen:** Auf der Stripe-Seite „Zurück“. Die App zeigt „Zahlung abgebrochen – es wurde nichts abgebucht.“
- **Doppelte Anfrage:** Dieselbe Anfrage (gleiche Halle, gleiche Zeit) kannst du nicht zweimal stellen.
- **Halle löschen:** Als Hallenbetreiber eine Halle löschen. Offene Anfragen werden storniert, und Zahlen ist dann gesperrt.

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
