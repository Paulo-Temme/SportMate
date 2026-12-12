// Meldungen zum Bezahlen. Einzige Stelle für diese Texte (F-64).

export const paymentMessages = {
  notVenueOperator: 'Nur der Betreiber dieser Halle sieht den Zahlungsstand.',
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
  invalidPercent: 'Bitte eine Anzahlung zwischen 1 und 99 % angeben.',
  depositBelowMinimum: 'Die Anzahlung liegt unter 0,50 € und lässt sich nicht online bezahlen.',
  planLocked: 'Die Zahlungsart lässt sich nach der ersten Zahlung nicht mehr ändern.',
  planNotRequester: 'Nur die organisierende Person legt die Zahlungsart fest.',
  shareAlreadyPaid: 'Dein Anteil ist bereits bezahlt.',
  noShare: 'Für dich ist kein Anteil an dieser Halle eingetragen.',
  bookingCancelledNothingDue: 'Buchung storniert – nichts zu zahlen',
  nothingDue: 'Nichts zu zahlen',
  amountTooLarge: 'Dieser Betrag ist zu groß.',
  shareInvalid: 'Bitte für jede Person einen Betrag von 0 € oder mehr angeben.',
  euroInputInvalid: 'Bitte einen Betrag in Euro mit höchstens zwei Nachkommastellen angeben.',
  splitNotConfirmed: 'Aufteilen ist erst nach der Bestätigung durch den Betreiber möglich.',
  splitNotRequester: 'Nur die organisierende Person teilt die Kosten auf.',
  splitNoEvent: 'Koppel zuerst ein Treffen an diese Buchung, dann kannst du die Kosten aufteilen.',
  splitLocked: 'Die Aufteilung lässt sich nach der ersten Zahlung nicht mehr ändern.',
  splitSeveralEvents: 'An diese Buchung sind mehrere Treffen gekoppelt. Aufteilen geht nur bei genau einem Treffen.',
  eventCancelled: 'Das Treffen ist abgesagt.',
  splitDrift: 'Die Teilnehmerliste hat sich seit der Aufteilung geändert.',
  chooseFriend: 'Wähle mindestens eine Person.',
  participantsLoadFailed: 'Die Teilnehmenden konnten nicht geladen werden. Bitte versuche es erneut.',
} as const;

/** Meldungen mit Namen oder Beträgen im Text. */
export const paymentMessageBuilders = {
  sumMismatch: (sumLabel: string, targetLabel: string, differenceLabel: string, isMissing: boolean): string =>
    `Die Anteile ergeben ${sumLabel}, die Buchung kostet ${targetLabel}. ${isMissing ? `Es fehlen ${differenceLabel}.` : `Es sind ${differenceLabel} zu viel.`}`,
  shareBelowMinimum: (name: string): string => `Der Anteil von ${name} liegt unter 0,50 € und lässt sich nicht online bezahlen.`,
  friendDuplicate: (name: string): string => `${name} ist mehrfach gewählt.`,
  friendIsOrganizer: (name: string): string => `${name} organisiert die Buchung und zahlt ohnehin mit.`,
  friendUnknown: (userId: string): string => `Die Person „${userId}“ ist nicht bekannt.`,
  notParticipant: (name: string): string => `${name} nimmt nicht an diesem Treffen teil.`,
} as const;
