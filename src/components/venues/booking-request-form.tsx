'use client';
// Formular „Halle anfragen“: Termin, Personen, verantwortliche Person und Kontakt (aus dem Konto, nur Anzeige), Regeln mit Häkchen (Regeltext steht in „Auf einen Blick“), Richtpreis (F-33, F-34, F-39).
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { FormField } from '@/components/create-event/form-field';
import { describeActionFailure } from '@/lib/events/failure-message';
import type { AuthUser } from '@/lib/auth/auth-user';
import { toBerlinIso } from '@/lib/venues/berlin-clock';
import { calculateGuidePriceCents, describeGuidePrice } from '@/lib/venues/booking-price';
import { findBookingInputError } from '@/lib/venues/booking-validation';
import { resolveResponsiblePerson } from '@/lib/venues/responsible-person';
import { VenueError, type VenueField } from '@/lib/venues/venue-error';
import type { Venue } from '@/lib/venues/venue-model';
import { buildBookingInput, createBookingDraft, type BookingDraft } from './booking-draft';
import formStyles from './venue-form.module.css';
import styles from './venues.module.css';

type FieldErrors = Partial<Record<VenueField, string>>;

/** Kasten über „Anfrage senden“: Stornobedingungen und Verweis auf die Hallenregeln in „Auf einen Blick“ (F-34, F-39 AK8). */
function TermsBox({ venue }: { venue: Venue }) {
  return (
    <div className={formStyles.terms}>
      <div>
        <p className={formStyles.termsTitle}>Stornobedingungen</p>
        <p className={styles.prose}>{venue.cancellationTerms}</p>
      </div>
      <p className={styles.meta}>Die Hallenregeln stehen oben unter „Auf einen Blick“.</p>
    </div>
  );
}

function RulesCheckbox({ checked, error, onChange }: { checked: boolean; error?: string; onChange: (checked: boolean) => void }) {
  return (
    <div>
      <label className={formStyles.checkbox} data-invalid={Boolean(error)}>
        <input
          type="checkbox"
          checked={checked}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'regeln-fehler' : undefined}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>Hallenregeln und Stornobedingungen gelesen</span>
      </label>
      {error && (
        <p id="regeln-fehler" className={wizardStyles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function GuidePrice({ venue, draft }: { venue: Venue; draft: BookingDraft }) {
  const reduceMotion = useReducedMotion();
  const startsAt = toBerlinIso(draft.date, draft.startTime);
  const endsAt = toBerlinIso(draft.date, draft.endTime);
  const text = describeGuidePrice(calculateGuidePriceCents(venue.pricePerHourCents, startsAt, endsAt));
  return (
    <motion.p key={text} className={formStyles.price} initial={reduceMotion ? false : { opacity: 0.4 }} animate={{ opacity: 1 }} aria-live="polite">
      {text}
    </motion.p>
  );
}

function AccountValue({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.accountValue}>
      <dt>{label}</dt> <dd>{value}</dd>
    </div>
  );
}

function RequestFields({ user, errors, onChange, draft }: { user: AuthUser; draft: BookingDraft; errors: FieldErrors; onChange: (patch: Partial<BookingDraft>) => void }) {
  const field = (key: 'date' | 'startTime' | 'endTime' | 'groupSize', label: string, error?: string, type = 'text'): ReactNode => (
    <FormField label={label} error={error}>
      {(props) => <input {...props} type={type} className={wizardStyles.input} value={draft[key]} onChange={(event) => onChange({ [key]: event.target.value })} />}
    </FormField>
  );
  const person = resolveResponsiblePerson(user);
  return (
    <>
      {field('date', 'Datum', errors.startsAt, 'date')}
      <div className={wizardStyles.row}>
        {field('startTime', 'Beginn', undefined, 'time')}
        {field('endTime', 'Ende', errors.endsAt, 'time')}
      </div>
      {field('groupSize', 'Personen', errors.groupSize)}
      <dl className={styles.accountValues}>
        <AccountValue label="Verantwortliche Person" value={person.responsibleName} />
        <AccountValue label="Kontakt" value={person.contact} />
      </dl>
      <p className={styles.meta}>Kommt aus deinem Konto. Der Betreiber dieser Halle sieht deinen Namen und deine E-Mail-Adresse.</p>
    </>
  );
}

function SignedInForm({ venue, user }: { venue: Venue; user: AuthUser }) {
  const { venues, notifyDataChanged } = useAppServices();
  const router = useRouter();
  const showToast = useToast();
  const [draft, setDraft] = useState(() => createBookingDraft(new Date()));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const accountError = errors.responsibleName ?? errors.contact;
  const update = (patch: Partial<BookingDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const send = async () => {
    const input = buildBookingInput(draft, venue, user);
    const invalid = findBookingInputError(input, venue, new Date());
    setErrors(invalid?.field ? { [invalid.field]: invalid.message } : {});
    if (invalid) return;
    setBusy(true);
    try {
      await venues.requestBooking(input);
      notifyDataChanged();
      showToast('Anfrage gesendet');
      router.push('/meine-anfragen');
    } catch (error) {
      if (error instanceof VenueError && error.field) setErrors({ [error.field]: error.message });
      else showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className={formStyles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <RequestFields user={user} draft={draft} errors={errors} onChange={update} />
      <TermsBox venue={venue} />
      <RulesCheckbox checked={draft.rulesAccepted} error={errors.rulesAccepted} onChange={(rulesAccepted) => update({ rulesAccepted })} />
      {accountError && (
        <p className={wizardStyles.error} role="alert">
          {accountError}
        </p>
      )}
      <GuidePrice venue={venue} draft={draft} />
      <button type="submit" className={wizardStyles.primary} disabled={busy}>
        Anfrage senden
      </button>
    </form>
  );
}

/**
 * Abschnitt „Halle anfragen“ auf der Hallen-Seite. Gäste sehen den Weg zur Anmeldung, aber Regeln und Bedingungen.
 * Eingaben: Halle. Rückgabe: Abschnitt mit Formular.
 * Feature: F-33, F-34
 */
export function BookingRequestSection({ venue }: { venue: Venue }) {
  const { user, authReady } = useAppServices();
  const returnPath = `/anmelden?weiter=${encodeURIComponent(`/hallen/${venue.id}`)}`;
  return (
    <section className={styles.section} aria-labelledby="anfrage-titel">
      <h2 id="anfrage-titel" className={styles.sectionTitle}>
        Halle anfragen
      </h2>
      <p className={styles.meta}>Eine Anfrage ist noch keine Buchung. Verbindlich wird sie erst, wenn der Betreiber bestätigt.</p>
      {!authReady ? (
        <div className={styles.skeleton} aria-busy="true" />
      ) : user ? (
        <SignedInForm venue={venue} user={user} />
      ) : (
        <>
          <TermsBox venue={venue} />
          <div className={styles.empty}>
            <p>Zum Anfragen bitte anmelden.</p>
            <Link href={returnPath} className={styles.primary}>
              Anmelden
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
