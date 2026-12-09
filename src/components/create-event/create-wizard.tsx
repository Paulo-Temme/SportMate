'use client';
// Erstellen-Assistent in drei Schritten mit Fortschritt, Prüfung je Schritt, Fokus auf Fehler oder Schrittanfang und Erfolgsanimation; Gäste gehen zur Anmeldung (F-17, F-02, F-57).
import { ArrowLeft, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { EventError } from '@/lib/events/event-error';
import { describeActionFailure } from '@/lib/events/failure-message';
import { buildEventInput, createDraftFromEvent, createEmptyDraft, findStepErrors, stepOfField, toDraftErrors, type DraftErrors, type EventDraft, type WizardStep } from './event-draft';
import { StepBasics } from './step-basics';
import { StepDetails } from './step-details';
import { StepPlaceTime } from './step-place-time';
import styles from './create-wizard.module.css';

const stepTitles: Record<WizardStep, string> = { 1: 'Was wird gespielt?', 2: 'Wo und wann?', 3: 'Details' };

function Progress({ step }: { step: WizardStep }) {
  return (
    <div className={styles.progress}>
      <p className={styles.progressLabel}>
        Schritt <span className="tabular">{step}</span> von 3
      </p>
      <div className={styles.progressTrack} role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} aria-label="Fortschritt">
        {[1, 2, 3].map((segment) => (
          <span key={segment} className={styles.progressSegment} data-done={segment <= step} />
        ))}
      </div>
    </div>
  );
}

function SuccessOverlay() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div className={styles.success} initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status">
      <motion.span
        className={styles.successBadge}
        initial={reduceMotion ? false : { scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      >
        <Check size={36} strokeWidth={2.5} aria-hidden="true" />
      </motion.span>
      <p className={styles.successText}>Treffen veröffentlicht</p>
    </motion.div>
  );
}

/** Wohin der Fokus nach dem nächsten Rendern des Schritts geht: zum ersten fehlerhaften Feld oder zur Überschrift (F-57 AK7–AK9). */
type FocusRequest = { target: 'error' | 'heading'; serial: number } | null;

// Bei einer Auswahlgruppe geht der Fokus auf die gewählte, sonst auf die erste Option (F-57 AK8).
function findFocusTarget(invalid: HTMLElement): HTMLElement {
  if (invalid.tagName !== 'FIELDSET') return invalid;
  return invalid.querySelector<HTMLElement>('input:checked') ?? invalid.querySelector<HTMLElement>('input') ?? invalid;
}

function applyFocus(target: 'error' | 'heading', form: HTMLFormElement | null, heading: HTMLHeadingElement | null, reduceMotion: boolean) {
  const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
  if (target === 'heading') {
    window.scrollTo({ top: 0, behavior });
    heading?.focus();
    return;
  }
  const invalid = form?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error="true"]');
  if (!invalid) return;
  invalid.scrollIntoView({ block: 'center', behavior });
  findFocusTarget(invalid).focus({ preventScroll: true });
}

type StepFocusProps = { request: FocusRequest; formRef: RefObject<HTMLFormElement | null>; headingRef: RefObject<HTMLHeadingElement | null> };

// Liegt im Schrittrahmen: so läuft der Fokus erst, wenn der neue Schritt nach der Übergangsanimation im DOM steht.
function StepFocus({ request, formRef, headingRef }: StepFocusProps) {
  const reduceMotion = Boolean(useReducedMotion());
  useEffect(() => {
    if (request) applyFocus(request.target, formRef.current, headingRef.current, reduceMotion);
  }, [request, formRef, headingRef, reduceMotion]);
  return null;
}

function useGuestRedirect() {
  const { user, authReady } = useAppServices();
  const router = useRouter();
  useEffect(() => {
    if (authReady && !user) router.replace('/anmelden?weiter=%2Ferstellen');
  }, [authReady, user, router]);
  return authReady && Boolean(user);
}

function useTemplate(templateId: string | undefined, apply: (draft: EventDraft, title: string) => void) {
  const { events } = useAppServices();
  useEffect(() => {
    if (!templateId) return;
    let active = true;
    // Unbekannte oder nicht lesbare Vorlage: der Assistent bleibt leer wie ohne Vorlage (F-56).
    events
      .getEvent(templateId)
      .then((template) => active && template && apply(createDraftFromEvent(template, new Date()), template.title))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [events, templateId, apply]);
}

/**
 * Assistent zum Erstellen eines Treffens. Nach Erfolg kurze Bestätigung, dann Weiterleitung zum Treffen.
 * Mit `templateId` („Nochmal organisieren“, F-56) ist der Entwurf aus dem alten Treffen ausgefüllt und der Assistent beginnt bei „Wo und wann?“.
 * Eingaben: optional Kennung des Treffens, das als Vorlage dient.
 * Rückgabe: Assistent; für Gäste nichts (Weiterleitung zur Anmeldung).
 * Die Ortssuche in Schritt 2 ist ein eigenes Formular und liegt deshalb in einem Platz neben dem Assistenten-Formular.
 * Fehler am Feld: die Seite scrollt zum Feld und setzt den Fokus hinein; ein neuer Schritt beginnt oben mit Fokus auf der Überschrift (F-57).
 * Feature: F-17, F-53, F-52, F-56, F-57
 */
export function CreateWizard({ templateId }: { templateId?: string } = {}) {
  const { events, notifyDataChanged } = useAppServices();
  const router = useRouter();
  const showToast = useToast();
  const reduceMotion = useReducedMotion();
  const signedIn = useGuestRedirect();
  const [step, setStep] = useState<WizardStep>(1);
  const [draft, setDraft] = useState<EventDraft>(() => createEmptyDraft(new Date()));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [searchSlot, setSearchSlot] = useState<HTMLElement | null>(null);
  const [templateTitle, setTemplateTitle] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<FocusRequest>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const requestFocus = useCallback((target: 'error' | 'heading') => setFocusRequest((current) => ({ target, serial: (current?.serial ?? 0) + 1 })), []);
  const goToStep = useCallback(
    (target: WizardStep) => {
      setStep(target);
      requestFocus('heading');
    },
    [requestFocus],
  );
  const applyTemplate = useCallback((templateDraft: EventDraft, title: string) => {
    setDraft(templateDraft);
    setTemplateTitle(title);
    setStep(2);
  }, []);
  useTemplate(templateId, applyTemplate);

  const update = useCallback((patch: Partial<EventDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setFormError(null);
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => delete next[key as keyof DraftErrors]);
      return next;
    });
  }, []);

  // Next.js hält verlassene Seiten versteckt am Leben (Activity); beim Verstecken startet der Assistent neu.
  useLayoutEffect(
    () => () => {
      if (!published) return;
      setStep(1);
      setDraft(createEmptyDraft(new Date()));
      setErrors({});
      setFormError(null);
      setPublished(false);
    },
    [published],
  );

  if (!signedIn) return <div className={styles.placeholder} aria-busy="true" aria-label="Anmeldung wird geprüft" />;

  const publish = async () => {
    setBusy(true);
    setFormError(null);
    try {
      const created = await events.createEvent(buildEventInput(draft));
      setPublished(true);
      notifyDataChanged();
      window.setTimeout(() => router.push(`/treffen/${encodeURIComponent(created.id)}`), reduceMotion ? 200 : 900);
    } catch (error) {
      if (error instanceof EventError && error.field) {
        setStep(stepOfField(error.field));
        setErrors(toDraftErrors(error));
        requestFocus('error');
      } else {
        // Fachfehler ohne Feld stehen nur als Alert im Formular (sonst läse ein Screenreader sie doppelt); Netzfehler als Toast.
        if (error instanceof EventError) setFormError(error.message);
        else showToast(describeActionFailure(error), 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    const stepErrors = findStepErrors(draft, step);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) {
      requestFocus('error');
      return;
    }
    if (step < 3) goToStep((step + 1) as WizardStep);
    else void publish();
  };

  const stepProps = { draft, errors, onChange: update };
  return (
    <div className={styles.wizard} data-step={step}>
      <header className={styles.header}>
        {step > 1 ? (
          <button type="button" className={styles.back} onClick={() => goToStep((step - 1) as WizardStep)} aria-label="Zurück zum vorigen Schritt">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
        ) : (
          <span className={styles.backSpacer} />
        )}
        <Progress step={step} />
      </header>
      <h1 key={step} ref={headingRef} className={styles.title} tabIndex={-1}>
        {stepTitles[step]}
      </h1>
      {templateTitle && (
        <p className={styles.templateHint}>
          Vorlage: „{templateTitle}“. Wähle ein neues Datum.
        </p>
      )}
      {step === 2 && <div ref={setSearchSlot} />}
      <form
        ref={formRef}
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          next();
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className={styles.stepFrame}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <StepFocus request={focusRequest} formRef={formRef} headingRef={headingRef} />
            {step === 1 && <StepBasics {...stepProps} />}
            {step === 2 && <StepPlaceTime {...stepProps} searchSlot={searchSlot} />}
            {step === 3 && <StepDetails {...stepProps} />}
          </motion.div>
        </AnimatePresence>
        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}
        <div className={styles.actions}>
          <button type="submit" className={styles.primary} disabled={busy || published}>
            {step < 3 ? 'Weiter' : 'Veröffentlichen'}
          </button>
        </div>
      </form>
      <AnimatePresence>{published && <SuccessOverlay />}</AnimatePresence>
    </div>
  );
}
