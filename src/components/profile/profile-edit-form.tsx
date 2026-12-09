'use client';
// Formular „Profil bearbeiten“: Anzeigename, Über mich, Ort, Altersgruppe, Sportarten mit Niveau (F-03 AK2, AK6).
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { FormField } from '@/components/create-event/form-field';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { SportIcon } from '@/components/event/sport-icon';
import { useProfile } from '@/hooks/use-profile';
import { sports, type Sport } from '@/lib/events/event-model';
import { describeActionFailure } from '@/lib/events/failure-message';
import { ProfileError } from '@/lib/profile/profile-error';
import {
  ageGroups,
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

function SportChoice({ sport, input, onChange }: { sport: Sport; input: ProfileInput; onChange: (next: ProfileInput['sports']) => void }) {
  const selected = input.sports.find((entry) => entry.sport === sport);
  const toggle = (checked: boolean) =>
    onChange(checked ? [...input.sports, { sport, level: 'Anfänger' }] : input.sports.filter((entry) => entry.sport !== sport));
  const setLevel = (level: SkillLevel) => onChange(input.sports.map((entry) => (entry.sport === sport ? { ...entry, level } : entry)));
  return (
    <div className={styles.sportRow} data-selected={Boolean(selected)}>
      <label className={styles.sportToggle}>
        <input type="checkbox" checked={Boolean(selected)} onChange={(event) => toggle(event.target.checked)} />
        <SportIcon sport={sport} size={18} />
        {sport}
      </label>
      {selected && (
        <select className={styles.levelSelect} aria-label={`Niveau ${sport}`} value={selected.level} onChange={(event) => setLevel(event.target.value as SkillLevel)}>
          {skillLevels.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

/**
 * Formular mit den Werten des gespeicherten Profils. Prüft vor dem Speichern, zeigt Fehler am Feld und nach Erfolg
 * „Profil gespeichert“; danach geht es zurück zum Profil.
 * Eingaben: gespeichertes Profil. Rückgabe: Formular. Fehler: erscheinen am Feld oder als Meldung.
 * Feature: F-03 AK2, AK6
 */
export function ProfileEditForm({ profile }: { profile: UserProfile }) {
  const { profiles, refreshUser } = useAppServices();
  const showToast = useToast();
  const router = useRouter();
  const [input, setInput] = useState<ProfileInput>(() => toInput(profile));
  const [errors, setErrors] = useState<ProfileInputErrors>({});
  const [saving, setSaving] = useState(false);
  const edit = (patch: Partial<ProfileInput>) => setInput((current) => ({ ...current, ...patch }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const problems = validateProfileInput(input);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    setSaving(true);
    try {
      await profiles.updateOwnProfile(input);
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
            <SportChoice key={sport} sport={sport} input={input} onChange={(next) => edit({ sports: next })} />
          ))}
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
