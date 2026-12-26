// Verantwortliche Personen und Kontakt für Impressum und Datenschutzerklärung; Anschrift und E-Mail nur, wenn gesetzt (F-44, F-45).
import { missingContactText, type LegalContact } from '@/lib/legal/contact';
import { ExternalLink } from './external-link';
import styles from './legal.module.css';

/**
 * Kontakt-E-Mail als Link.
 * Eingaben: E-Mail-Adresse, nicht leer. Rückgabe: Link.
 * Feature: F-44, F-45
 */
export function ContactEmail({ email }: { email: string }) {
  return <a href={`mailto:${email}`}>{email}</a>;
}

/**
 * Link zur öffentlichen Projektseite auf GitHub.
 * Eingaben: Adresse der Projektseite. Rückgabe: Link in neuem Tab.
 * Feature: F-44 AK2, F-45 AK2
 */
export function ProjectLink({ url }: { url: string }) {
  return <ExternalLink href={url}>SportMate auf GitHub</ExternalLink>;
}

function ContactLines({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => (
    <span key={line} className={styles.line}>
      {line}
    </span>
  ));
}

/**
 * Liste mit Personen, Kontakt und, wenn gesetzt, Anschrift und E-Mail.
 * Eingaben: Angaben des Teams. Rückgabe: Beschreibungsliste; fehlen die Personen, steht dort ein Platzhalter.
 * Feature: F-44 AK2, AK4
 */
export function LegalContactDetails({ contact }: { contact: LegalContact }) {
  const { responsiblePersons, addressLines, email, projectUrl } = contact;
  return (
    <dl className={styles.facts}>
      <dt>Verantwortliche Personen</dt>
      <dd>{responsiblePersons.length > 0 ? <ContactLines lines={responsiblePersons} /> : <span className={styles.missing}>{missingContactText}</span>}</dd>
      {addressLines.length > 0 && (
        <>
          <dt>Anschrift</dt>
          <dd>
            <ContactLines lines={addressLines} />
          </dd>
        </>
      )}
      {email && (
        <>
          <dt>E-Mail</dt>
          <dd>
            <ContactEmail email={email} />
          </dd>
        </>
      )}
      <dt>Kontakt</dt>
      <dd>
        <ProjectLink url={projectUrl} />
      </dd>
    </dl>
  );
}
