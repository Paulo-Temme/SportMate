// Datenschutzerklärung (F-45).
import { legalContact, type LegalContact } from '@/lib/legal/contact';

export function PrivacyView({ contact = legalContact }: { contact?: LegalContact }) {
  return contact ? null : null;
}
