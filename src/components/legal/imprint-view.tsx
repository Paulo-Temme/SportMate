// Impressum: Projekt, Hochschule, Lehrveranstaltung und verantwortliche Personen mit Kontakt (F-44).
import { legalContact, type LegalContact } from '@/lib/legal/contact';
import { LegalContactDetails } from './legal-contact-details';
import { LegalSection } from './legal-section';
import styles from './legal.module.css';

/**
 * Inhalt von „/impressum“.
 * Eingaben: optional Kontaktangaben (Standard: `legalContact`). Rückgabe: Seiteninhalt; fehlende Personen als Platzhalter.
 * Feature: F-44 AK2, AK4
 */
export function ImprintView({ contact = legalContact }: { contact?: LegalContact }) {
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>Impressum</h1>
      <LegalSection title="Projekt">
        <dl className={styles.facts}>
          <dt>Name</dt>
          <dd>SportMate</dd>
          <dt>Hochschule</dt>
          <dd>Hochschule Flensburg</dd>
          <dt>Lehrveranstaltung</dt>
          <dd>Software-Projekt, WS 2026/27</dd>
        </dl>
        <p>SportMate ist ein studentisches Projekt und nicht kommerziell.</p>
      </LegalSection>
      <LegalSection title="Verantwortlich und Kontakt">
        <LegalContactDetails contact={contact} />
      </LegalSection>
    </article>
  );
}
