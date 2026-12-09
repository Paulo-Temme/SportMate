'use client';
// Formular zum Anlegen und Bearbeiten einer Halle: Name, Adresse, Bilder (F-61), Kartenpunkt, Sportarten, Ausstattung, Kapazität, Richtpreis, Regeln, Zeitfenster (F-43).
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState, type ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import wizardStyles from '@/components/create-event/create-wizard.module.css';
import { FormField } from '@/components/create-event/form-field';
import { SportIcon } from '@/components/event/sport-icon';
import { LocationPicker } from '@/components/map/location-picker';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import { sports, type GeoPoint, type Sport } from '@/lib/events/event-model';
import { emptyPendingImages, orderPendingForUpload, type PendingImages } from '@/lib/venues/pending-venue-images';
import { VenueError, type VenueField } from '@/lib/venues/venue-error';
import type { Venue } from '@/lib/venues/venue-model';
import { findVenueInputError } from '@/lib/venues/venue-validation';
import { EquipmentChoice } from './equipment-choice';
import { OpeningHoursEditor } from './opening-hours-editor';
import { imageSectionId, VenueImageManager } from './venue-image-manager';
import { VenueImagePicker } from './venue-image-picker';
import { buildVenueInput, createEmptyVenueDraft, toVenueDraft, type VenueDraft } from './venue-draft';
import formStyles from './venue-form.module.css';
import styles from './venues.module.css';

type FieldErrors = Partial<Record<VenueField, string>>;

function toFieldErrors(error: VenueError | null): FieldErrors {
  return error?.field ? { [error.field]: error.message } : {};
}

function SportChoice({ value, error, onChange }: { value: Sport[]; error?: string; onChange: (sports: Sport[]) => void }) {
  const toggle = (sport: Sport) => onChange(value.includes(sport) ? value.filter((entry) => entry !== sport) : [...value, sport]);
  return (
    <fieldset className={wizardStyles.fieldset}>
      <legend className={wizardStyles.label}>Sportarten</legend>
      <div className={wizardStyles.chips}>
        {sports.map((sport) => (
          <label key={sport} className={wizardStyles.chip}>
            <input type="checkbox" checked={value.includes(sport)} onChange={() => toggle(sport)} aria-invalid={Boolean(error)} />
            <span>
              <SportIcon sport={sport} size={16} />
              {sport}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className={wizardStyles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

type VenueFieldsProps = { draft: VenueDraft; errors: FieldErrors; images: ReactNode; onChange: (patch: Partial<VenueDraft>) => void };

function VenueFields({ draft, errors, images, onChange }: VenueFieldsProps) {
  const moveTo = useCallback((point: GeoPoint) => onChange(point), [onChange]);
  const text = (field: 'name' | 'address', label: string, hint?: string) => (
    <FormField label={label} error={errors[field]} hint={hint}>
      {(props) => <input {...props} className={wizardStyles.input} value={draft[field]} onChange={(event) => onChange({ [field]: event.target.value })} />}
    </FormField>
  );
  return (
    <>
      {text('name', 'Name der Halle', 'z. B. „Sporthalle Nord“')}
      {text('address', 'Adresse', 'Straße, Hausnummer, Ort')}
      {images}
      <div className={formStyles.map}>
        <LocationPicker value={{ latitude: draft.latitude, longitude: draft.longitude }} onChange={moveTo} error={errors.latitude} />
      </div>
      <SportChoice value={draft.sports} error={errors.sports} onChange={(chosen) => onChange({ sports: chosen })} />
      <EquipmentChoice value={draft.equipment} error={errors.equipment} onChange={(equipment) => onChange({ equipment })} />
      <div className={wizardStyles.row}>
        <FormField label="Kapazität (Personen)" error={errors.capacity}>
          {(props) => <input {...props} inputMode="numeric" className={wizardStyles.input} value={draft.capacity} onChange={(event) => onChange({ capacity: event.target.value })} />}
        </FormField>
        <FormField label="Richtpreis pro Stunde (€)" error={errors.pricePerHourCents}>
          {(props) => <input {...props} inputMode="decimal" className={wizardStyles.input} value={draft.price} onChange={(event) => onChange({ price: event.target.value })} />}
        </FormField>
      </div>
      <FormField label="Stornobedingungen" error={errors.cancellationTerms} hint="Werden vor jeder Anfrage gezeigt.">
        {(props) => <textarea {...props} rows={3} className={wizardStyles.textarea} value={draft.cancellationTerms} onChange={(event) => onChange({ cancellationTerms: event.target.value })} />}
      </FormField>
      <FormField label="Hallenregeln" error={errors.houseRules} hint="Bedingungen gehören hierher, z. B. „Nur Hallenschuhe mit heller Sohle, keine Straßenschuhe.“">
        {(props) => <textarea {...props} rows={3} className={wizardStyles.textarea} value={draft.houseRules} onChange={(event) => onChange({ houseRules: event.target.value })} />}
      </FormField>
      <OpeningHoursEditor slots={draft.slots} error={errors.openingHours} onChange={(slots) => onChange({ slots })} />
    </>
  );
}

// Lädt die vorgemerkten Bilder einer neuen Halle nacheinander hoch (Titelbild zuerst). Rückgabe: Meldungen „Dateiname: Grund“.
async function uploadPendingImages(upload: (file: File) => Promise<unknown>, pending: PendingImages<File>): Promise<string[]> {
  const failures: string[] = [];
  for (const file of orderPendingForUpload(pending)) {
    try {
      await upload(file);
    } catch (error) {
      failures.push(`${file.name}: ${describeActionFailure(error)}`);
    }
  }
  return failures;
}

function VenueEditor({ initial, venue }: { initial: VenueDraft; venue?: Venue }) {
  const { venues, venueImages, notifyDataChanged } = useAppServices();
  const router = useRouter();
  const showToast = useToast();
  const [draft, setDraft] = useState(initial);
  const [pending, setPending] = useState(emptyPendingImages<File>);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const update = useCallback((patch: Partial<VenueDraft>) => setDraft((current) => ({ ...current, ...patch })), []);

  const save = async () => {
    const input = buildVenueInput(draft);
    const invalid = findVenueInputError(input);
    setErrors(toFieldErrors(invalid));
    if (invalid) return;
    setBusy(true);
    try {
      const saved = await venues.saveVenue(input, venue?.id);
      const failures = venue ? [] : await uploadPendingImages((file) => venueImages.uploadImage(saved.id, file), pending);
      notifyDataChanged();
      if (failures.length === 0) {
        showToast('Halle gespeichert');
        router.push('/betreiber');
        return;
      }
      showToast(`Halle gespeichert. Nicht hochgeladen: ${failures.join('; ')}`, 'error');
      router.push(`/betreiber/halle?id=${encodeURIComponent(saved.id)}#${imageSectionId}`);
    } catch (error) {
      if (error instanceof VenueError && error.field) setErrors(toFieldErrors(error));
      else showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const images = venue ? <VenueImageManager venue={venue} /> : <VenueImagePicker value={pending} onChange={setPending} />;
  return (
    <form
      className={formStyles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <VenueFields draft={draft} errors={errors} images={images} onChange={update} />
      <div className={wizardStyles.actions}>
        <button type="submit" className={wizardStyles.primary} disabled={busy}>
          Halle speichern
        </button>
      </div>
    </form>
  );
}

function EditExisting({ venueId }: { venueId: string }) {
  const state = useVenueQuery((repository) => repository.getVenue(venueId), `halle:${venueId}`);
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Halle wird geladen" />;
  if (state.status === 'error') return <p role="alert">Die Halle konnte nicht geladen werden. Bitte versuche es erneut.</p>;
  const venue: Venue | null = state.value;
  if (!venue || !venue.isViewerOperator) return <p className={styles.empty}>Diese Halle gibt es nicht oder sie gehört dir nicht.</p>;
  return <VenueEditor initial={toVenueDraft(venue)} venue={venue} />;
}

/**
 * Seite `/betreiber/halle`: neue Halle, mit `?id=` eine eigene Halle bearbeiten.
 * Rückgabe: Überschrift und Formular.
 * Feature: F-43
 */
export function VenueFormPage() {
  const venueId = useSearchParams().get('id');
  return (
    <div className={styles.view}>
      <h1 className={styles.title}>{venueId ? 'Halle bearbeiten' : 'Halle anlegen'}</h1>
      {venueId ? <EditExisting venueId={venueId} /> : <VenueEditor initial={createEmptyVenueDraft()} />}
    </div>
  );
}
