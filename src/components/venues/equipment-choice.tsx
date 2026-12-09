'use client';
// Auswahl der Ausstattung im Hallenformular: feste Auswahl als Kontrollkästchen plus eigene Punkte als Chips (F-43 AK9, AK10).
import { X } from 'lucide-react';
import { useId, useRef, useState, type RefObject } from 'react';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { venueEquipmentOptions } from '@/lib/venues/venue-model';
import { addCustomEquipment, listCustomEquipment, removeCustomEquipment, toggleEquipmentOption } from './venue-draft';
import formStyles from './venue-form.module.css';

type EquipmentChoiceProps = { value: string[]; error?: string; onChange: (equipment: string[]) => void };

type CustomEquipmentInputProps = { onAdd: (text: string) => void; inputRef: RefObject<HTMLInputElement | null>; errorId?: string };

function CustomEquipmentInput({ onAdd, inputRef, errorId }: CustomEquipmentInputProps) {
  const [text, setText] = useState('');
  const add = () => {
    onAdd(text);
    setText('');
  };
  return (
    <div className={formStyles.customRow}>
      <label className={wizardStyles.label} htmlFor="eigene-ausstattung">
        Eigene Ausstattung
      </label>
      <div className={formStyles.customInput}>
        <input
          id="eigene-ausstattung"
          ref={inputRef}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          className={wizardStyles.input}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
        />
        <button type="button" className={formStyles.addSlot} onClick={add}>
          Hinzufügen
        </button>
      </div>
    </div>
  );
}

/**
 * Fieldset „Ausstattung“: sieben Kontrollkästchen, Feld „Eigene Ausstattung“ mit „Hinzufügen“ und die eigenen Punkte zum Entfernen.
 * Eingaben: Ausstattung, Fehlermeldung, Änderungsfunktion. Rückgabe: Gruppe. Feature: F-43
 */
export function EquipmentChoice({ value, error, onChange }: EquipmentChoiceProps) {
  const custom = listCustomEquipment(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const remove = (index: number) => {
    onChange(removeCustomEquipment(value, index));
    inputRef.current?.focus();
  };
  return (
    <fieldset className={`${wizardStyles.fieldset} ${error ? formStyles.fieldsetInvalid : ''}`} aria-describedby={error ? errorId : undefined}>
      <legend className={wizardStyles.label}>Ausstattung</legend>
      <div className={wizardStyles.chips}>
        {venueEquipmentOptions.map((option) => (
          <label key={option} className={wizardStyles.chip}>
            <input type="checkbox" checked={value.includes(option)} onChange={() => onChange(toggleEquipmentOption(value, option))} aria-invalid={Boolean(error)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <CustomEquipmentInput onAdd={(text) => onChange(addCustomEquipment(value, text))} inputRef={inputRef} errorId={error ? errorId : undefined} />
      {custom.length > 0 && (
        <ul className={formStyles.customItems}>
          {custom.map((item, index) => (
            <li key={`${item}-${index}`} className={formStyles.customItem}>
              <span>{item}</span>
              <button type="button" className={formStyles.removeSlot} aria-label={`${item} entfernen`} onClick={() => remove(index)}>
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p id={errorId} className={wizardStyles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
