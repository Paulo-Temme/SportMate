// Grenzwerte für Beträge in Cent (Stripe-Demo, F-71).

/** Technische Grenze gegen Überlauf. Eine fachliche Obergrenze für den Endpreis gibt es nicht (F-71). */
export const paymentLimits = {
  maxSafeCents: Number.MAX_SAFE_INTEGER,
} as const;
