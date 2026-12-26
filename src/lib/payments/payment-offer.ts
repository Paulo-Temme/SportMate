// Entscheidet, ob die Oberfläche Bezahlen anbietet (F-64).

/**
 * Bezahlen wird nur im Demo-Modus angeboten und nur, wenn der Server es eingeschaltet meldet.
 * Eingaben: Datenmodus (`local` ist der Demo-Modus) und Status der Stripe-Einstellung. Rückgabe: `true` nur bei `local` und `true`.
 * Fehlerfälle: wirft nie.
 * Feature: F-64 AK3, AK4
 */
export function isPaymentOffered(input: { mode: 'local' | 'supabase'; stripeEnabled: boolean }): boolean {
  return input.mode === 'local' && input.stripeEnabled;
}
