'use client';
// Formular „Profil bearbeiten“: Anzeigename, Über mich, Ort, Altersgruppe, feste und eigene Sportarten mit Niveau (F-03 AK2, AK6, AK13).
import { ArrowLeft, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { FormField } from '@/components/create-event/form-field';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { SportIcon } from '@/components/event/sport-icon';
import { useProfile } from '@/hooks/use-profile';
import { customSportLimits, sports, type Sport } from '@/lib/events/event-model';
import { describeActionFailure } from '@/lib/events/failure-message';
import { isFixedSport, normalizeSport } from '@/lib/events/sport-name';
import { ProfileError } from '@/lib/profile/profile-error';
import {
  ageGroups,
  findCustomSportError,
  isAgeGroup,
  profileLimits,
  skillLevels,
  validateProfileInput,
  type ProfileInput,
  type ProfileInputErrors,
  type SkillLevel,
  type UserProfile,
} from '@/lib/profile/profile-model';
import styles from './profile-page.module.css';
import viewStyles from './profile-view.module.css';

function toInput(profile: UserProfile): ProfileInput {
  return { displayName: profile.displayName, bio: profile.bio, homeArea: profile.homeArea, ageGroup: profile.ageGroup, sports: profile.sports };
}

type SportSkills = ProfileInput['sports'];
type SkillEditorProps = { skills: SportSkills; onChange: (next: SportSkills) => void };

function LevelSelect({ sport, skills, onChange }: SkillEditorProps & { sport: string }) {
  const level = skills.find((entry) => entry.sport === sport)?.level;
  const setLevel = (next: SkillLevel) => onChange(skills.map((entry) => (entry.sport === sport ? { ...entry, level: next } : entry)));
  return (
    <select className={styles.levelSelect} aria-label={`Niveau ${sport}`} value={level} onChange={(event) => setLevel(event.target.value as SkillLevel)}>
      {skillLevels.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function SportChoice({ sport, skills, onChange }: SkillEditorProps & { sport: Sport }) {
  const selected = skills.some((entry) => entry.sport === sport);
  const toggle = (checked: boolean) => onChange(checked ? [...skills, { sport, level: 'Anfänger' }] : skills.filter((entry) => entry.sport !== sport));
  return (
    <div className={styles.sportRow} data-selected={selected}>
      <label className={styles.sportToggle}>
        <input
          type="checkbox"
          checked={selected}
          disabled={!selected && skills.length >= profileLimits.sports}
          onChange={(event) => toggle(event.target.checked)}
        />
        <SportIcon sport={sport} size={18} />
        {sport}
      </label>
      {selected && <LevelSelect sport={sport} skills={skills} onChange={onChange} />}
    </div>
  );
}

type CustomSportsProps = SkillEditorProps & { name: string; error: string | null; onNameChange: (name: string) => void; onAdd: () => void };

/** Eigene Sportarten: hinzugefügte mit Niveau und „Entfernen“, darunter Feld und Knopf „Hinzufügen“ (F-03 AK13). */
function CustomSports({ skills, onChange, name, error, onNameChange, onAdd }: CustomSportsProps) {
  const field = useRef<HTMLInputElement>(null);
  const full = skills.length >= profileLimits.sports;
  const remove = (sport: string) => {
    onChange(skills.filter((entry) => entry.sport !== sport));
    field.current?.focus();
  };
  const addOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    onAdd();
  };
  return (
    <>
      {skills
        .filter((entry) => !isFixedSport(entry.sport))
        .map(({ sport }) => (
          <div key={sport} className={styles.sportRow} data-selected="true">
            <span className={styles.sportName}>
              <SportIcon sport={sport} size={18} />
              {sport}
            </span>
            <span className={styles.sportControls}>
              <LevelSelect sport={sport} skills={skills} onChange={onChange} />
              <button type="button" className={styles.removeSport} aria-label={`${sport} entfernen`} onClick={() => remove(sport)}>
                <X size={18} aria-hidden="true" />
              </button>
            </span>
          </div>
        ))}
      <div className={styles.customField}>
        <FormField label="Eigene Sportart" error={error ?? undefined} hint={`${customSportLimits.min}–${customSportLimits.max} Zeichen, z. B. „Padel“`}>
          {(attributes) => (
            <div className={styles.addSport}>
              <input
                {...attributes}
                ref={field}
                className={wizardStyles.input}
                maxLength={customSportLimits.max + 10}
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                onKeyDown={addOnEnter}
              />
              <button type="button" className={styles.quietButton} onClick={onAdd}>
                <Plus size={18} aria-hidden="true" />
                Hinzufügen
              </button>
            </div>
          )}
        </FormField>
      </div>
      <p className={styles.sportCount} aria-live="polite">
        {skills.length} von {profileLimits.sports} Sportarten gewählt{full && ' – entferne eine, um eine andere zu wählen.'}
      </p>
    </>
  );
}

/**
 * Formular mit den Werten des gespeicherten Profils. Prüft vor dem Speichern, zeigt Fehler am Feld und nach Erfolg
 * „Profil gespeichert“; danach geht es zurück zum Profil.
 * Eingaben: gespeichertes Profil. Rückgabe: Formular. Fehler: erscheinen am Feld oder als Meldung.
 * Ein getippter, noch nicht hinzugefügter Sportname wird beim Speichern übernommen oder als Fehler gemeldet.
 * Feature: F-03 AK2, AK6, AK13
 */
export function ProfileEditForm({ profile }: { profile: UserProfile }) {
  const { profiles, refreshUser } = useAppServices();
  const showToast = useToast();
  const router = useRouter();
  const [input, setInput] = useState<ProfileInput>(() => toInput(profile));
  const [errors, setErrors] = useState<ProfileInputErrors>({});
  const [saving, setSaving] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);
  const edit = (patch: Partial<ProfileInput>) => setInput((current) => ({ ...current, ...patch }));

  const editSports = (next: SportSkills) => {
    edit({ sports: next });
    setCustomError(null);
  };

  // Übernimmt den getippten Namen in die Liste; `null`, wenn er nicht passt (die Meldung steht dann am Feld).
  const takeCustomSport = (): ProfileInput | null => {
    const problem = findCustomSportError(customName, input.sports);
    setCustomError(problem);
    if (problem) return null;
    const next: ProfileInput = { ...input, sports: [...input.sports, { sport: normalizeSport(customName), level: 'Anfänger' }] };
    setInput(next);
    setCustomName('');
    return next;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const complete = customName.trim() === '' ? input : takeCustomSport();
    if (!complete) return;
    const problems = validateProfileInput(complete);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    setSaving(true);
    try {
      await profiles.updateOwnProfile(complete);
      await refreshUser();
      showToast('Profil gespeichert');
      router.push('/profil');
    } catch (error) {
      if (error instanceof ProfileError) setErrors(error.fieldErrors);
      showToast(describeActionFailure(error), 'error');
      setSaving(false);
    }
  };

  return (
    <form className={styles.form} noValidate onSubmit={submit} aria-labelledby="profil-bearbeiten">
      <Link href="/profil" className={styles.back}>
        <ArrowLeft size={18} aria-hidden="true" />
        Zurück zum Profil
      </Link>
      <h1 id="profil-bearbeiten" className={viewStyles.title}>
        Profil bearbeiten
      </h1>
      <FormField label="Anzeigename" error={errors.displayName} hint="2–40 Zeichen, für alle sichtbar">
        {(field) => <input {...field} className={wizardStyles.input} maxLength={60} autoComplete="nickname" value={input.displayName} onChange={(event) => edit({ displayName: event.target.value })} />}
      </FormField>
      <FormField label="Über mich (optional)" error={errors.bio} hint="Was spielst du gern, wann hast du Zeit?">
        {(field) => (
          <textarea {...field} className={`${wizardStyles.input} ${styles.textarea}`} maxLength={profileLimits.bio + 50} value={input.bio} onChange={(event) => edit({ bio: event.target.value })} />
        )}
      </FormField>
      <p className={styles.counter} aria-live="polite">
        {input.bio.trim().length} / {profileLimits.bio}
      </p>
      <FormField label="Ort oder Stadtteil (optional)" error={errors.homeArea} hint="z. B. Flensburg-Mürwik">
        {(field) => <input {...field} className={wizardStyles.input} maxLength={profileLimits.homeArea + 20} autoComplete="address-level2" value={input.homeArea} onChange={(event) => edit({ homeArea: event.target.value })} />}
      </FormField>
      <FormField label="Altersgruppe (optional)" error={errors.ageGroup}>
        {(field) => (
          <select {...field} className={wizardStyles.input} value={input.ageGroup ?? ''} onChange={(event) => edit({ ageGroup: isAgeGroup(event.target.value) ? event.target.value : null })}>
            <option value="">keine Angabe</option>
            {ageGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <fieldset className={styles.section}>
        <legend className={styles.sectionTitle}>Sportarten und Niveau (optional)</legend>
        <div className={styles.sportGrid}>
          {sports.map((sport) => (
            <SportChoice key={sport} sport={sport} skills={input.sports} onChange={editSports} />
          ))}
          <CustomSports
            skills={input.sports}
            onChange={editSports}
            name={customName}
            error={customError}
            onNameChange={(name) => {
              setCustomName(name);
              setCustomError(null);
            }}
            onAdd={takeCustomSport}
          />
        </div>
        {errors.sports && (
          <p className={styles.groupError} role="alert">
            {errors.sports}
          </p>
        )}
      </fieldset>
      <div className={styles.formActions}>
        <button type="submit" className={styles.saveButton} aria-disabled={saving}>
          {saving ? 'Speichert …' : 'Speichern'}
        </button>
        <Link href="/profil" className={styles.quietButton}>
          Abbrechen
        </Link>
      </div>
    </form>
  );
}

/**
 * Lädt das eigene Profil und zeigt das Formular; Gäste sehen einen Hinweis zur Anmeldung.
 * Rückgabe: Formular, Skelett oder Hinweis.
 * Feature: F-03 AK6
 */
export function ProfileEditRoute() {
  const { user, authReady } = useAppServices();
  const state = useProfile(user?.id ?? null);
  if (authReady && !user) {
    return (
      <div className={viewStyles.view}>
        <h1 className={viewStyles.title}>Profil bearbeiten</h1>
        <p className={viewStyles.lead}>Bitte zuerst anmelden.</p>
        <Link href="/anmelden" className={viewStyles.primary}>
          Anmelden
        </Link>
      </div>
    );
  }
  if (state.status === 'loading') return <div className={viewStyles.skeleton} aria-busy="true" aria-label="Profil wird geladen" />;
  if (state.status !== 'ready') return <p className={styles.message}>Das Profil konnte nicht geladen werden. Bitte später erneut versuchen.</p>;
  return <ProfileEditForm key={state.profile.id} profile={state.profile} />;
}
