'use client';
// Schritt 2 des Assistenten: gebuchte Halle oder Ort per Karte mit fester Nadel, kurzer Ortsname, Datum, Beginn und Ende (F-17, F-50, F-57).
import { useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAppServices } from '@/components/app/app-services';
import { LocationPicker } from '@/components/map/location-picker';
import { shiftEndTime } from '@/lib/events/end-time';
import type { GeoPoint } from '@/lib/events/event-model';
import { BookingChoice } from './booking-choice';
import type { DraftErrors, EventDraft } from './event-draft';
import { FormField } from './form-field';
import { PlaceSearchFields } from './place-search-fields';
import styles from './create-wizard.module.css';

type StepProps = {
  draft: EventDraft;
  errors: DraftErrors;
  onChange: (patch: Partial<EventDraft>) => void;
  /** Platz außerhalb des Assistenten-Formulars für die Ortssuche (ein Formular darf in keinem anderen stehen). */
  searchSlot: HTMLElement | null;
};

/**
 * Ortswahl und Termin. Die Ortssuche (eigenes Formular) wird per Portal in `searchSlot` über dem Assistenten-Formular
 * gezeigt; der gefundene Punkt wird zum Entwurfspunkt, die Karte springt dorthin, PLZ und Stadt merkt sich der Entwurf (BUG-09). Ändert sich der Beginn, wandert das Ende mit (F-57).
 * Eingaben: Entwurf, Fehler, Änderungs-Callback, Platz für die Ortssuche. Rückgabe: Formularabschnitt mit großer Karte.
 * Feature: F-17, F-52, F-57
 */
export function StepPlaceTime({ draft, errors, onChange, searchSlot }: StepProps) {
  const { placeSearch } = useAppServices();
  const moveTo = useCallback((point: GeoPoint) => onChange(point), [onChange]);
  const keepAddress = useCallback((placeAddress: string) => onChange({ placeAddress }), [onChange]);
  return (
    <div className={styles.placeStep}>
      {searchSlot && createPortal(<PlaceSearchFields placeSearch={placeSearch} onPlaceFound={moveTo} onAddressFound={keepAddress} />, searchSlot)}
      <BookingChoice bookingId={draft.bookingId} onChange={onChange} />
      <LocationPicker key={draft.bookingId ?? 'ohne-halle'} value={{ latitude: draft.latitude, longitude: draft.longitude }} onChange={moveTo} error={errors.latitude ?? errors.longitude} />
      <div className={styles.stepBody}>
        <FormField label="Ort (kurz)" error={errors.locationName} hint="Erscheint in der Liste, z. B. „Volkspark“. Optional.">
          {(field) => <input {...field} className={styles.input} value={draft.locationName} onChange={(event) => onChange({ locationName: event.target.value })} />}
        </FormField>
        <FormField label="Datum" error={errors.startsAt}>
          {(field) => <input {...field} type="date" className={styles.input} value={draft.date} onChange={(event) => onChange({ date: event.target.value })} />}
        </FormField>
        <div className={styles.row}>
          <FormField label="Beginn">
            {(field) => <input {...field} type="time" className={styles.input} value={draft.startTime} onChange={(event) => onChange({ startTime: event.target.value, endTime: shiftEndTime(draft.startTime, draft.endTime, event.target.value) })} />}
          </FormField>
          <FormField label="Ende" error={errors.endsAt}>
            {(field) => <input {...field} type="time" className={styles.input} value={draft.endTime} onChange={(event) => onChange({ endTime: event.target.value })} />}
          </FormField>
        </div>
      </div>
    </div>
  );
}
