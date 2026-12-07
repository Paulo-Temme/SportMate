'use client';
// Auswahl „Gebuchte Halle verwenden“ in Schritt 2: eigene bestätigte Buchungen übernehmen Ort und Zeit (F-38).
import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useVenueQuery } from '@/hooks/use-venue-query';
import type { VenueRepository } from '@/lib/data/venue-repository';
import { buildEventLocationFromBooking, describeBookingOption, selectLinkableBookings } from '@/lib/venues/booking-link';
import type { BookingRequest, Venue } from '@/lib/venues/venue-model';
import { toBookingDraftPatch, type EventDraft } from './event-draft';
import styles from './create-wizard.module.css';

type Options = { bookings: BookingRequest[]; venues: Venue[] };

async function loadOptions(repository: VenueRepository): Promise<Options> {
  const [requests, venues] = await Promise.all([repository.listMyRequests(), repository.listVenues()]);
  return { bookings: requests, venues };
}

/**
 * Zeigt eigene, bestätigte, noch nicht begonnene Buchungen als Radiogruppe; ohne solche Buchungen nichts.
 * Eingaben: gewählte Buchung, Änderungs-Callback des Entwurfs. Rückgabe: `<fieldset>` oder nichts.
 * Feature: F-38
 */
export function BookingChoice({ bookingId, onChange }: { bookingId?: string; onChange: (patch: Partial<EventDraft>) => void }) {
  const [now] = useState(() => new Date());
  const state = useVenueQuery(loadOptions, 'buchungen-fuer-treffen');
  if (state.status !== 'ready') return null;
  const linkable = selectLinkableBookings(state.value.bookings, now);
  if (linkable.length === 0) return null;

  const choose = (booking: BookingRequest) => {
    const venue = state.value.venues.find((candidate) => candidate.id === booking.venueId);
    if (venue) onChange(toBookingDraftPatch(buildEventLocationFromBooking(booking, venue)));
  };

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.label}>Gebuchte Halle verwenden</legend>
      <div className={styles.chips}>
        <label className={styles.chip}>
          <input type="radio" name="hallenbuchung" checked={!bookingId} onChange={() => onChange({ bookingId: undefined })} />
          <span>Ohne Halle</span>
        </label>
        {linkable.map((booking) => (
          <label key={booking.id} className={styles.chip}>
            <input type="radio" name="hallenbuchung" checked={bookingId === booking.id} onChange={() => choose(booking)} />
            <span>
              <Building2 size={16} aria-hidden="true" />
              {describeBookingOption(booking)}
            </span>
          </label>
        ))}
      </div>
      {bookingId && <p className={styles.hint}>Ort und Zeit aus der Buchung übernommen. Das Treffen zeigt „Halle gebucht“.</p>}
    </fieldset>
  );
}
