// Verantwortliche Personen, Anschrift und E-Mail für Impressum und Datenschutzerklärung; leere Angaben als sichtbarer Platzhalter (F-44, F-45).
import { missingContactText, type LegalContact } from '@/lib/legal/contact';
import styles from './legal.module.css';

/**
 * Kontakt-E-Mail als Link oder der Platzhalter, solange sie fehlt.
 * Eingaben: E-Mail-Adresse, eventuell leer. Rückgabe: Link oder hervorgehobener Text.
 * Feature: F-44, F-45
 */
export function ContactEmail({ email }: { email: string }) {
  return email ? <a href={`mailto:${email}`}>{email}</a> : <span className={styles.missing}>{missingContactText}</span>;
}

function ContactLines({ lines }: { lines: readonly string[] }) {
  if (lines.length === 0) return <span className={styles.missing}>{missingContactText}</span>;
  return lines.map((line) => (
    <span key={line} className={styles.line}>
      {line}
    </span>
  ));
}

/**
 * Liste mit Personen, Anschrift und E-Mail.
 * Eingaben: Angaben des Teams. Rückgabe: Beschreibungsliste.
 * Feature: F-44 AK2, AK4
 */
export function LegalContactDetails({ contact }: { contact: LegalContact }) {
  return (
    <dl className={styles.facts}>
      <dt>Verantwortliche Personen</dt>
      <dd>
        <ContactLines lines={contact.responsiblePersons} />
      </dd>
      <dt>Anschrift</dt>
      <dd>
        <ContactLines lines={contact.addressLines} />
      </dd>
      <dt>E-Mail</dt>
      <dd>
        <ContactEmail email={contact.email} />
      </dd>
    </dl>
  );
}
