'use client';
// Liste der buchbaren Zeitfenster im Hallenformular: Wochentag, von, bis; hinzufügen und entfernen (F-36).
import { Plus, X } from 'lucide-react';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { weekdays, type Weekday } from '@/lib/venues/venue-model';
import type { SlotDraft } from './venue-draft';
import styles from './venue-form.module.css';

type OpeningHoursEditorProps = { slots: SlotDraft[]; error?: string; onChange: (slots: SlotDraft[]) => void };

const weekdayNames: Record<Weekday, string> = { 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch', 4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag', 7: 'Sonntag' };

/**
 * Bearbeitet die Zeitfenster. Jede Zeile hat beschriftete Felder („Wochentag 1“, „Von 1“, „Bis 1“).
 * Eingaben: Zeitfenster, Fehlermeldung, Änderungs-Callback. Rückgabe: `<fieldset>`.
 * Feature: F-36
 */
export function OpeningHoursEditor({ slots, error, onChange }: OpeningHoursEditorProps) {
  const update = (index: number, patch: Partial<SlotDraft>) => onChange(slots.map((slot, current) => (current === index ? { ...slot, ...patch } : slot)));
  const errorId = error ? 'zeitfenster-fehler' : undefined;
  return (
    <fieldset className={wizardStyles.fieldset} aria-describedby={errorId}>
      <legend className={wizardStyles.label}>Buchbare Zeitfenster (Öffnungszeiten)</legend>
      <ul className={styles.slots}>
        {slots.map((slot, index) => {
          const number = index + 1;
          return (
            <li key={index} className={styles.slot}>
              <select
                aria-label={`Wochentag ${number}`}
                className={wizardStyles.input}
                value={slot.weekday}
                aria-invalid={Boolean(error)}
                onChange={(event) => update(index, { weekday: event.target.value })}
              >
                {weekdays.map((weekday) => (
                  <option key={weekday} value={String(weekday)}>
                    {weekdayNames[weekday]}
                  </option>
                ))}
              </select>
              <input
                type="time"
                aria-label={`Von ${number}`}
                className={wizardStyles.input}
                value={slot.opensAt}
                aria-invalid={Boolean(error)}
                onChange={(event) => update(index, { opensAt: event.target.value })}
              />
              <input
                type="time"
                aria-label={`Bis ${number}`}
                className={wizardStyles.input}
                value={slot.closesAt}
                aria-invalid={Boolean(error)}
                onChange={(event) => update(index, { closesAt: event.target.value })}
              />
              <button
                type="button"
                className={styles.removeSlot}
                aria-label={`Zeitfenster ${number} entfernen`}
                onClick={() => onChange(slots.filter((_, current) => current !== index))}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className={styles.addSlot} onClick={() => onChange([...slots, { weekday: '1', opensAt: '17:00', closesAt: '22:00' }])}>
        <Plus size={16} aria-hidden="true" />
        Zeitfenster hinzufügen
      </button>
      {error && (
        <p id={errorId} className={wizardStyles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
