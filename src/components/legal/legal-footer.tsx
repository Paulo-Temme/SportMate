// Schmale Fußzeile der App-Seiten mit Impressum und Datenschutz; steht im Seitenrahmen und am Ende des Blatts über der Karte (F-44, F-45).
import Link from 'next/link';
import styles from './legal.module.css';

/**
 * Links zu Impressum und Datenschutzerklärung.
 * Rückgabe: `<footer>` mit Navigation „Rechtliches“.
 * Feature: F-44, F-45
 */
export function LegalFooter() {
  return (
    <footer>
      <nav aria-label="Rechtliches" className={styles.footerLinks}>
        <Link href="/impressum">Impressum</Link>
        <Link href="/datenschutz">Datenschutz</Link>
      </nav>
    </footer>
  );
}
