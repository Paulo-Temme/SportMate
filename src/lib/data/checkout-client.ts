// Zugang des Browsers zu den Stripe-Routen des Servers. Hier nur die Statusabfrage; Bezahlen folgt mit F-64.

/**
 * Fragt die eigene Server-Route nach dem Stripe-Status. Der Browser sieht nie einen Schlüssel.
 * Feature: F-71
 */
export class CheckoutClient {
  /**
   * Ob Bezahlen angeboten wird (`GET /api/stripe/status` liefert `{ enabled: true }`).
   * Rückgabe: `true` nur bei eindeutiger Antwort. Fehlerfälle: Netzfehler, Fehlerstatus oder unlesbare Antwort ergeben `false`.
   * Feature: F-71
   */
  async isEnabled(): Promise<boolean> {
    try {
      const response = await fetch('/api/stripe/status');
      if (!response.ok) return false;
      const body: unknown = await response.json();
      return typeof body === 'object' && body !== null && 'enabled' in body && body.enabled === true;
    } catch {
      return false;
    }
  }
}
