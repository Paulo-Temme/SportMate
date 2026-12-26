'use client';
// Rahmen für Inhaltsseiten ohne Karte: Abstand zu Demo-Hinweis, Tab-Leiste und linker Leiste, sanftes Einblenden, Fußzeile (F-05, F-44, F-45).
import { motion, useReducedMotion } from 'motion/react';
import { Suspense, type ReactNode } from 'react';
import { LegalFooter } from '@/components/legal/legal-footer';
import styles from './page-frame.module.css';

/**
 * Inhaltsbereich einer Seite.
 * Eingaben: Inhalt, optional schmale Breite, optional `wide` für breiteren Inhalt (setzt `data-wide`). Rückgabe: `<main>` und Fußzeile mit Impressum und Datenschutz.
 * Feature: F-05, F-39, F-44, F-45
 */
export function PageFrame({ children, narrow = false, wide = false }: { children: ReactNode; narrow?: boolean; wide?: boolean }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={styles.page}>
      <motion.main
        className={styles.frame}
        data-narrow={narrow}
        data-wide={wide}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Inhalte hängen von Browserdaten und der aktuellen Uhrzeit ab; sie werden darum erst im Browser gerendert. */}
        <Suspense fallback={null}>{children}</Suspense>
      </motion.main>
      <LegalFooter />
    </div>
  );
}
