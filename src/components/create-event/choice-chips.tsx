'use client';
// Auswahl als Chips (Radiogruppe) für Sportart, Niveau und Altersgruppe im Erstellen-Assistenten (F-17, F-58, F-57).
import { useId, type ReactNode } from 'react';
import styles from './create-wizard.module.css';

type ChoiceChipsProps<T extends string> = {
  legend: string;
  name: string;
  options: ReadonlyArray<{ value: T; label: string; icon?: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  error?: string;
  hint?: string;
};

/**
 * Radiogruppe mit Chip-Optik; per Pfeiltasten bedienbar wie native Radios.
 * Eingaben: Legende, Name, Optionen, Wert, Callback, Fehlermeldung, optionaler Hinweis (beide per `aria-describedby` verknüpft).
 * Rückgabe: `<fieldset>`, bei Fehler mit `aria-invalid` (Ziel für den Fokus, F-57 AK8). Fehlerfälle: keine.
 * Feature: F-17, F-58, F-57
 */
export function ChoiceChips<T extends string>({ legend, name, options, value, onChange, error, hint }: ChoiceChipsProps<T>) {
  const id = useId();
  const hintId = `${id}-hinweis`;
  const errorId = `${id}-fehler`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={styles.fieldset} aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
      <legend className={styles.label}>{legend}</legend>
      <div className={styles.chips}>
        {options.map((option) => (
          <label key={option.value || 'leer'} className={styles.chip}>
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>
              {option.icon}
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
