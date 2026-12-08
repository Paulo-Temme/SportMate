// Hallennadel für den Kartenausschnitt: Marker-Pille der Halle, nicht bedienbar, mit zugänglichem Namen (F-39).
import { MarkerPillFace } from '@/components/map/marker-pill';
import pillStyles from '@/components/map/marker-pill.module.css';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPriceShort } from '@/lib/venues/venue-presentation';

/**
 * Zeichnet die Hallennadel (`data-testid="map-venue"`, `data-venue-id`), ohne Button und ohne Tastaturfokus.
 * Eingaben: die Halle. Rückgabe: Element mit `aria-label="Halle <Name>"`, Pille mit Gebäude-Icon und Kurzpreis.
 * Fehlerfälle: keine. Feature: F-39
 */
export function VenueLocationPin({ venue }: { venue: Venue }) {
  return (
    <div
      className={pillStyles.marker}
      data-kind="venue"
      data-state="selected"
      data-testid="map-venue"
      data-venue-id={venue.id}
      role="img"
      aria-label={`Halle ${venue.name}`}
    >
      <MarkerPillFace sport={venue.sports[0] ?? 'Volleyball'} timeLabel={describeHourlyPriceShort(venue.pricePerHourCents)} venue />
    </div>
  );
}
