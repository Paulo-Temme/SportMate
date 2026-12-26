// @vitest-environment jsdom
// Komponententests zu Impressum, Datenschutzerklärung und den Links dorthin (F-44, F-45).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PageFrame } from '@/components/app/page-frame';
import { LandingFooter } from '@/components/landing/landing-footer';
import { legalContact, type LegalContact } from '@/lib/legal/contact';
import { ImprintView } from './imprint-view';
import { PrivacyView } from './privacy-view';

afterEach(cleanup);

// Reine Testwerte, keine echten Personen.
const testContact: LegalContact = {
  responsiblePersons: ['Test Person Eins', 'Test Person Zwei'],
  addressLines: ['Teststraße 1', '00000 Teststadt'],
  email: 'kontakt@example.org',
  projectUrl: 'https://example.org/projekt',
};
const contactWithoutAddress: LegalContact = { ...testContact, addressLines: [], email: '' };
const emptyContact: LegalContact = { responsiblePersons: [], addressLines: [], email: '', projectUrl: 'https://example.org/projekt' };

function expectProjectLink(link: HTMLElement, href: string) {
  expect(link.getAttribute('href')).toBe(href);
  expect(link.getAttribute('target')).toBe('_blank');
  expect(link.getAttribute('rel')).toBe('noreferrer');
}

function pageText(): string {
  return document.body.textContent ?? '';
}

describe('Fußzeile mit Impressum und Datenschutz', () => {
  it('F-44 AK1, F-45 AK1: jede Inhaltsseite hat eine Fußzeile mit beiden Links', () => {
    render(<PageFrame>Inhalt</PageFrame>);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Impressum' }).getAttribute('href')).toBe('/impressum');
    expect(footer.getByRole('link', { name: 'Datenschutz' }).getAttribute('href')).toBe('/datenschutz');
  });

  it('F-44 AK1, F-45 AK1: die Fußzeile der Startseite hat beide Links', () => {
    render(<LandingFooter />);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Impressum' }).getAttribute('href')).toBe('/impressum');
    expect(footer.getByRole('link', { name: 'Datenschutz' }).getAttribute('href')).toBe('/datenschutz');
  });
});

describe('ImprintView', () => {
  it('F-44 AK2: nennt Projekt, Hochschule, Lehrveranstaltung, Personen, Anschrift und E-Mail', () => {
    render(<ImprintView contact={testContact} />);
    expect(screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent)).toEqual(['Impressum']);
    for (const text of ['SportMate', 'Hochschule Flensburg', 'Software-Projekt', 'WS 2026/27', 'Test Person Eins', 'Test Person Zwei', 'Teststraße 1', '00000 Teststadt']) {
      expect(pageText()).toContain(text);
    }
    expect(screen.getByRole('link', { name: 'kontakt@example.org' }).getAttribute('href')).toBe('mailto:kontakt@example.org');
    expect(pageText()).not.toContain('Angabe folgt vom Team');
  });

  it('F-44 AK2: nennt die vom Team freigegebenen Personen und GitHub als Kontakt', () => {
    render(<ImprintView />);
    const persons = screen.getByText('Verantwortliche Personen', { selector: 'dt' }).nextElementSibling;
    expect(Array.from(persons?.children ?? []).map((line) => line.textContent)).toEqual(['Niklas', 'Renat', 'Julien', 'Paulo']);
    expect(screen.getByText('Kontakt', { selector: 'dt' })).toBeTruthy();
    expectProjectLink(screen.getByRole('link', { name: 'SportMate auf GitHub' }), 'https://github.com/Paulo-Temme/SportMate');
  });

  it('F-44 AK4: Anschrift und E-Mail sind bewusst leer und erscheinen weder als Zeile noch als Platzhalter', () => {
    expect(legalContact.addressLines).toEqual([]);
    expect(legalContact.email).toBe('');
    render(<ImprintView />);
    expect(screen.queryByText('Anschrift')).toBeNull();
    expect(screen.queryByText('E-Mail')).toBeNull();
    expect(pageText()).not.toContain('Angabe folgt vom Team');
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('F-44 AK4: nur fehlende Personen zeigen „Angabe folgt vom Team“', () => {
    render(<ImprintView contact={emptyContact} />);
    expect(screen.getAllByText('Angabe folgt vom Team')).toHaveLength(1);
    expect(screen.getByText('Verantwortliche Personen', { selector: 'dt' }).nextElementSibling?.textContent).toBe('Angabe folgt vom Team');
  });
});

describe('PrivacyView', () => {
  it('F-45 AK2: nennt die gespeicherten Daten', () => {
    render(<PrivacyView contact={testContact} />);
    expect(screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent)).toEqual(['Datenschutzerklärung']);
    const stored = within(screen.getByRole('region', { name: 'Welche Daten wir speichern' }));
    for (const term of ['Konto', 'Profil', 'Treffen', 'Teilnahmen', 'Hallenanfragen', 'Hallen und Hallenbilder', 'Blockierungen', 'Meldungen']) {
      expect(stored.getByText(term, { selector: 'dt' })).toBeTruthy();
    }
    expect(pageText()).toMatch(/E-Mail-Adresse/);
    expect(pageText()).toMatch(/Anzeigename/);
    expect(pageText()).toMatch(/drei verschiedene Personen[^.]*gesperrt/);
  });

  it('F-45 AK2: nennt die Dienste mit den Daten, die an sie gehen', () => {
    render(<PrivacyView contact={testContact} />);
    const services = within(screen.getByRole('region', { name: 'Welche Dienste beteiligt sind' }));
    const describeService = (name: string) => services.getByText(name, { selector: 'dt' }).nextElementSibling?.textContent ?? '';
    expect(describeService('Supabase')).toMatch(/Datenbank/);
    expect(describeService('Vercel')).toMatch(/Hosting/);
    expect(describeService('OpenFreeMap')).toMatch(/Karte.*IP-Adresse/);
    expect(describeService('Nominatim')).toMatch(/OpenStreetMap Foundation/);
    expect(describeService('Nominatim')).toMatch(/Postleitzahl.*Ort.*Straße.*IP-Adresse/);
    expect(describeService('Stripe')).toMatch(/Testmodus/);
  });

  it('F-45 AK2: nennt alle Rechte und den heutigen Weg zur Löschung über die Kontaktadresse', () => {
    render(<PrivacyView contact={testContact} />);
    const rights = screen.getByRole('region', { name: 'Deine Rechte' });
    for (const right of ['Auskunft', 'Berichtigung', 'Löschung', 'Einschränkung', 'Widerspruch', 'Datenübertragbarkeit', 'Aufsichtsbehörde']) {
      expect(rights.textContent).toContain(right);
    }
    expect(rights.textContent).toMatch(/noch keinen Knopf „Konto löschen“/);
    expect(within(rights).getByRole('link', { name: 'kontakt@example.org' })).toBeTruthy();
    expect(within(rights).queryByRole('link', { name: 'SportMate auf GitHub' })).toBeNull();
  });

  it('F-45 AK2: ohne E-Mail führt der Kontakt zu GitHub, mit Hinweis auf öffentliche Tickets', () => {
    render(<PrivacyView contact={contactWithoutAddress} />);
    const rights = screen.getByRole('region', { name: 'Deine Rechte' });
    expectProjectLink(within(rights).getByRole('link', { name: 'SportMate auf GitHub' }), 'https://example.org/projekt');
    expect(rights.textContent).toMatch(/Tickets auf GitHub sind öffentlich/);
    expect(rights.textContent).toMatch(/keine persönlichen Daten/);
    expect(pageText()).not.toContain('Angabe folgt vom Team');
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('F-45 AK4: Suchorte werden nicht gespeichert, der gewählte Treffpunkt schon', () => {
    render(<PrivacyView contact={testContact} />);
    const search = screen.getByRole('region', { name: 'Suche nach Orten' }).textContent ?? '';
    expect(search).toMatch(/nur für die aktuelle Suche/);
    expect(search).toMatch(/speichern .*nicht/);
    expect(search).toMatch(/Treffpunkt.*speichern wir/);
  });
});
