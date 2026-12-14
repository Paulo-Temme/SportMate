// Fachlicher Fehler beim Bezahlen mit deutscher Meldung (F-64).

/**
 * Wird vom `CheckoutClient` geworfen, wenn eine Route eine Fehlermeldung liefert oder nicht erreichbar ist.
 * Eingaben: deutsche Meldung. Feature: F-64
 */
export class PaymentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PaymentError';
  }
}
