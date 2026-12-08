'use client';
// Schritt 1 des Assistenten: Sportart (feste Auswahl oder eigene Sportart, F-51) und Titel (F-17).
import { useEffect, useRef, useState } from 'react';
import { SportIcon } from '@/components/event/sport-icon';
import { customSportLimits, sports } from '@/lib/events/event-model';
import { eventLimits } from '@/lib/events/event-validation';
import { isFixedSport } from '@/lib/events/sport-name';
import { ChoiceChips } from './choice-chips';
import type { DraftErrors, EventDraft } from './event-draft';
import { FormField } from './form-field';
import styles from './create-wizard.module.css';

type StepProps = { draft: EventDraft; errors: DraftErrors; onChange: (patch: Partial<EventDraft>) => void };

const otherSportLabel = 'Andere Sportart';

// Auswahl: die 6 festen Sportarten, danach „Andere Sportart“ mit neutralem Symbol (F-51).
const sportOptions = [
  ...sports.map((sport) => ({ value: sport, label: sport, icon: <SportIcon sport={sport} size={16} /> })),
  { value: otherSportLabel, label: otherSportLabel, icon: <SportIcon sport={otherSportLabel} size={16} /> },
];

/**
 * Felder für Sportart (feste Auswahl oder eigene Sportart) und Titel.
 * Bei „Andere Sportart“ ist keine feste Sportart gewählt; das Feld „Deine Sportart“ erscheint mit Fokus und meldet Fehler am Feld.
 * Eingaben: Entwurf, Fehler, Änderungs-Callback. Rückgabe: Formularabschnitt.
 * Feature: F-17, F-51
 */
export function StepBasics({ draft, errors, onChange }: StepProps) {
  const [customChosen, setCustomChosen] = useState(() => !isFixedSport(draft.sport));
  // Merkt den getippten eigenen Namen beim Wechsel zu einer festen Sportart und zurück (F-51, REV-04).
  const [customName, setCustomName] = useState(() => (isFixedSport(draft.sport) ? '' : draft.sport));
  const customField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (customChosen) customField.current?.focus();
  }, [customChosen]);
  return (
    <div className={styles.stepBody}>
      <ChoiceChips
        legend="Sportart"
        name="sportart"
        options={sportOptions}
        value={customChosen ? otherSportLabel : draft.sport}
        onChange={(value) => {
          setCustomChosen(value === otherSportLabel);
          onChange({ sport: value === otherSportLabel ? customName : value });
        }}
        error={customChosen ? undefined : errors.sport}
      />
      {customChosen && (
        <FormField label="Deine Sportart" error={errors.sport} hint={`${customSportLimits.min}–${customSportLimits.max} Zeichen, z. B. „Padel“`}>
          {(field) => (
            <input
              {...field}
              ref={customField}
              className={styles.input}
              value={draft.sport}
              maxLength={customSportLimits.max + 10}
              onChange={(event) => {
                setCustomName(event.target.value);
                onChange({ sport: event.target.value });
              }}
            />
          )}
        </FormField>
      )}
      <FormField label="Titel" error={errors.title} hint={`Kurz und konkret, z. B. „Volleyball am Abend“ (${eventLimits.titleMin}–${eventLimits.titleMax} Zeichen)`}>
        {(field) => (
          <input
            {...field}
            className={styles.input}
            value={draft.title}
            maxLength={eventLimits.titleMax + 20}
            onChange={(event) => onChange({ title: event.target.value })}
          />
        )}
      </FormField>
    </div>
  );
}
