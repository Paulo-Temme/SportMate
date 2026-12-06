# Design-07: Sequenz Registrieren, Anmelden und zurück zum Treffen (Use Case 1.1 und 1.2)

- Art: Sequenzdiagramm
- Zweck: Wie wird ein Gast beim Mitmachen zur Anmeldung geführt und danach zurück zum Treffen?
- Notation: Ein Sequenzdiagramm zeigt den Weg von der Schaltfläche über die Anmeldung bis zum Rücksprung.
- Quellen: `src/hooks/use-participation.ts`, `src/components/auth/auth-form.tsx`, `src/components/auth/return-path.ts`, `src/lib/data/supabase-auth-gateway.ts`, `src/lib/data/local-auth-gateway.ts`, `src/lib/auth/credential-validation.ts`, `src/lib/auth/auth-error.ts`, `src/components/app/app-services.tsx`, `supabase/migrations/0001_initial_schema.sql` (Trigger on_auth_user_created); Stories F-01, F-02
- Verwendet in: design 5, requirements 6 (Use Case 1.1, 1.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor G as Gast
  participant A as DetailAction
  participant U as useParticipation
  participant F as AuthForm
  participant V as credential-validation
  participant W as AuthGateway
  participant SA as Supabase Auth
  participant DB as Postgres
  participant C as AppServicesProvider
  G->>A: „Jetzt teilnehmen“
  A->>U: join(event)
  U->>U: user ist null
  U->>F: router.push(/anmelden?weiter=/treffen/id)
  F->>F: resolveReturnPath(weiter) – nur interne Pfade
  F-->>G: „Melde dich an, um mitzumachen …“
  alt Registrieren
    G->>F: Anzeigename, E-Mail, Passwort
    F->>W: signUp(input)
    W->>V: validateSignUp(input)
    alt Eingabe ungültig
      V-->>F: AuthError(field), z. B. „Mindestens 8 Zeichen.“
      F-->>G: Fehler direkt am Feld, kein Konto
    else gültig
      W->>SA: auth.signUp(email, password, display_name)
      SA->>DB: insert auth.users
      DB->>DB: Trigger on_auth_user_created: insert profiles
      alt E-Mail schon vergeben
        SA-->>W: user ohne identities
        W-->>F: AuthError „Diese E-Mail wird bereits verwendet.“
      else neu
        SA-->>W: Sitzung mit JWT
      end
    end
  else Anmelden
    G->>F: E-Mail, Passwort
    F->>W: signIn(input)
    W->>SA: auth.signInWithPassword
    alt falsch
      SA-->>W: Fehler
      W-->>F: AuthError „E-Mail oder Passwort falsch.“
    else richtig
      SA-->>W: Sitzung mit JWT
    end
  else Demo-Modus
    G->>F: Demo-Person wählen
    F->>W: signInAsDemo(id) (nur LocalAuthGateway)
  end
  W->>DB: select display_name from profiles
  W-->>F: AuthUser
  SA-->>C: onAuthChange(user)
  C->>C: setUser(user), dataVersion + 1 (Listen laden neu)
  F->>F: Toast „Angemeldet als Lea“
  F->>A: router.replace(/treffen/id)
  Note over F,A: F-02 AK3: zurück zu den Details, die Teilnahme wird nicht automatisch ausgelöst
  opt später abmelden
    G->>W: signOut() über ProfileView
    W-->>G: Toast „Abgemeldet“, Person ist wieder Gast
  end
```

**Legende / Lesehilfe:** Ein Gast kann ohne Konto stöbern; erst beim Mitmachen fragt SportMate nach der Anmeldung.
Das Rücksprungziel steht in der Adresse und wird geprüft, damit niemand auf fremde Seiten umgeleitet wird. Passwörter
verwaltet Supabase Auth, das Profil mit Anzeigenamen legt ein Datenbank-Trigger an.
