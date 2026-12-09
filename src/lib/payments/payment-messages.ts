// Meldungen zum Bezahlen. Einzige Stelle für diese Texte (F-64).

export const paymentMessages = {
  notConfirmed: 'Bezahlen ist erst nach der Bestätigung durch den Betreiber möglich.',
  notRequester: 'Nur die anfragende Person kann diese Buchung bezahlen.',
  alreadyPaid: 'Diese Buchung ist bereits bezahlt.',
  free: 'Kostenlos – nichts zu bezahlen.',
  belowMinimum: 'Beträge unter 0,50 € lassen sich nicht online bezahlen.',
  aboveMaximum: 'Beträge über 999.999,99 € lassen sich nicht online bezahlen.',
  invalidAmount: 'Dieser Betrag ist ungültig.',
  invalidRequest: 'Die Zahlungsangaben sind ungültig.',
  unavailable: 'Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen.',
  sessionNotFound: 'Zahlung nicht gefunden.',
  foreignSession: 'Diese Zahlung gehört zu einem anderen Konto.',
  notCompleted: 'Die Zahlung ist noch nicht abgeschlossen.',
  amountMismatch: 'Der gezahlte Betrag passt nicht zu deinem Anteil.',
} as const;
