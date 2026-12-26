// Verantwortliche Personen und Kontakt für Impressum und Datenschutzerklärung; einzige Stelle, an der das Team sie einträgt (F-44, F-45).

/** Angaben zu den Verantwortlichen. Anschrift und E-Mail dürfen leer sein: Dann werden sie bewusst nicht genannt. */
export type LegalContact = {
  /** Namen der verantwortlichen Personen, so wie das Team sie nennen will. */
  responsiblePersons: readonly string[];
  /** Anschrift, je Eintrag eine Zeile; leer = bewusst nicht genannt. */
  addressLines: readonly string[];
  /** Kontakt-E-Mail; leer = bewusst nicht genannt. */
  email: string;
  /** Öffentliche Projektseite als Kontaktweg. */
  projectUrl: string;
};

/** Teamentscheidung vom 26.12.2026: nur Vornamen, bewusst ohne Anschrift und E-Mail; Kontakt über GitHub. */
export const legalContact: LegalContact = {
  responsiblePersons: ['Niklas', 'Renat', 'Julien', 'Paulo'],
  addressLines: [],
  email: '',
  projectUrl: 'https://github.com/Paulo-Temme/SportMate',
};

/** Sichtbarer Platzhalter, wenn keine verantwortlichen Personen eingetragen sind. */
export const missingContactText = 'Angabe folgt vom Team';
