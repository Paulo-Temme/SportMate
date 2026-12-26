// Impressum (F-44).
import { legalContact, type LegalContact } from '@/lib/legal/contact';

export function ImprintView({ contact = legalContact }: { contact?: LegalContact }) {
  return contact ? null : null;
}
