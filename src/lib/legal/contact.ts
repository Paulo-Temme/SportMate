// Verantwortliche Personen und Kontakt für Impressum und Datenschutzerklärung; einzige Stelle, an der das Team sie einträgt (F-44, F-45).

/** Angaben zu den Verantwortlichen. Leere Werte bedeuten: vom Team noch nicht freigegeben. */
export type LegalContact = {
  /** Vor- und Nachnamen der verantwortlichen Personen. */
  responsiblePersons: readonly string[];
  /** Ladungsfähige Anschrift, je Eintrag eine Zeile. */
  addressLines: readonly string[];
  email: string;
  /** Öffentliche Projektseite als Kontaktweg. */
  projectUrl: string;
};

/** Vom Team auszufüllen. Solange ein Wert leer ist, zeigen die Seiten `missingContactText`. */
export const legalContact: LegalContact = {
  responsiblePersons: [],
  addressLines: [],
  email: '',
  projectUrl: 'https://github.com/Paulo-Temme/SportMate',
};

/** Sichtbarer Platzhalter für Angaben, die das Team noch nicht eingetragen hat. */
export const missingContactText = 'Angabe folgt vom Team';
