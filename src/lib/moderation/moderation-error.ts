// Fachlicher Fehler beim Melden und Blockieren mit deutscher Meldung (F-63).

/**
 * Wird geworfen, wenn eine Regel zu Melden oder Blockieren verletzt ist.
 * Eingaben: deutsche Meldung. Feature: F-63
 */
export class ModerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ModerationError';
  }
}
