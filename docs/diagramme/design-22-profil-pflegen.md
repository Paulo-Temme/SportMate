# Design-22: Sequenz Profil pflegen (Use Case 1.4)

- Art: Sequenzdiagramm (Story F-03; Status laut Backlog „teilweise“)
- Zweck: Was speichert SportMate im Profil, und was sehen andere davon?
- Notation: Sequenzdiagramm mit den echten Bausteinen; es ersetzt seit dem 26.12.2026 das Systemsequenzdiagramm.
- Quellen: `src/components/profile/profile-edit-form.tsx`, `src/lib/profile/profile-model.ts`, `src/lib/profile/profile-input-check.ts`, `src/lib/data/supabase-profile-repository.ts`, `src/lib/data/local-profile-repository.ts`, `supabase/migrations/0009_profile_details.sql`
- Verwendet in: design 5, requirements 6 (Use Case 1.4)
- Stand: e549c0d · 2026-12-26

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant UI as ProfileEditForm (/profil/bearbeiten)
  participant K as Kernlogik profile-model
  participant R as ProfileRepository
  participant DB as Postgres Tabelle profiles
  actor A as andere Person
  P->>UI: „Profil bearbeiten“ öffnen
  UI->>R: getProfile(eigene Kennung)
  R-->>UI: UserProfile
  P->>UI: Name, Kurztext, Gegend, Altersgruppe, Sportarten mit Niveau
  UI->>K: validateProfileInput(input)
  alt Angaben ungültig
    K-->>UI: Meldung je Feld
    UI-->>P: Meldung am Feld, nichts gespeichert
  else gültig
    UI->>R: updateOwnProfile(input)
    R->>K: requireValidProfileInput(input)
    R->>DB: update eigene Zeile (Supabase-Modus, RLS)
    alt Fehler
      R-->>UI: ProfileError oder Error
      UI-->>P: Fehlermeldung als Toast
    else gespeichert
      R-->>UI: UserProfile
      UI-->>P: Toast „Profil gespeichert“, zurück zu /profil
    end
  end
  A->>R: Profilseite /profil/[id] lädt getProfile(Kennung)
  R-->>A: öffentliche Angaben, keine E-Mail
```

**Legende / Lesehilfe:** Das Profil ist freiwillig; ein leeres Profil hindert niemanden am Beitreten. Name und Angaben sind öffentlich, die E-Mail nicht. In Supabase schützt die Regel `profiles_update_own` die Zeile; Spaltenrechte erlauben nur die Profilfelder. Die Oberfläche im Supabase-Modus ist nicht geprüft.
