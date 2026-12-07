// Fachlicher Fehler des Buchungspilots mit deutscher Meldung und betroffenem Feld; Meldungen zu Zugriff und Rechten (F-33 bis F-38).
import type { BookingRequestInput, VenueInput } from './venue-model';

/** Feld einer Halle oder Anfrage, an dem ein Fehler angezeigt wird. */
export type VenueField = keyof VenueInput | keyof BookingRequestInput;

/**
 * Wird geworfen, wenn eine Regel des Buchungspilots verletzt ist.
 * Eingaben: deutsche Meldung, optional das Feld. Feature: F-33, F-36
 */
export class VenueError extends Error {
  readonly field?: VenueField;

  constructor(message: string, field?: VenueField) {
    super(message);
    this.name = 'VenueError';
    this.field = field;
  }
}

/** Meldungen zu Anmeldung, Rolle und Eigentum. Einzige Stelle für diese Texte (auch für die Übersetzung von Datenbankcodes). */
export const venueAccessMessages = {
  authRequired: 'Bitte zuerst anmelden.',
  operatorRoleRequired: 'Bitte zuerst im Profil die Rolle Betreiber wählen.',
  venueNotFound: 'Diese Halle gibt es nicht.',
  notVenueOperator: 'Nur der Betreiber dieser Halle darf sie bearbeiten.',
} as const;
