'use client';
// Auswahl der Ausstattung im Hallenformular: feste Auswahl als Kontrollkästchen plus eigene Punkte als Chips (F-43 AK9, AK10).
import { X } from 'lucide-react';
import { useState } from 'react';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { venueEquipmentOptions } from '@/lib/venues/venue-model';
import { addCustomEquipment, listCustomEquipment, toggleEquipmentOption } from './venue-draft';
import formStyles from './venue-form.module.css';

type EquipmentChoiceProps = { value: string[]; error?: string; onChange: (equipment: string[]) => void };

function CustomEquipmentInput({ onAdd }: { onAdd: (text: string) => void }) {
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
  return (
    <fieldset className={wizardStyles.fieldset} data-invalid={Boolean(error)}>
      <legend className={wizardStyles.label}>Ausstattung</legend>
      <div className={wizardStyles.chips}>
        {venueEquipmentOptions.map((option) => (
          <label key={option} className={wizardStyles.chip}>
            <input type="checkbox" checked={value.includes(option)} onChange={() => onChange(toggleEquipmentOption(value, option))} aria-invalid={Boolean(error)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <CustomEquipmentInput onAdd={(text) => onChange(addCustomEquipment(value, text))} />
      {custom.length > 0 && (
        <ul className={formStyles.customItems}>
          {custom.map((item, index) => (
            <li key={`${item}-${index}`} className={formStyles.customItem}>
              <span>{item}</span>
              <button type="button" className={formStyles.removeSlot} aria-label={`${item} entfernen`} onClick={() => onChange(value.filter((entry) => entry !== item))}>
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p className={wizardStyles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
