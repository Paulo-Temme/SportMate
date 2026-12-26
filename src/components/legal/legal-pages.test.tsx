// @vitest-environment jsdom
// Komponententests zu Impressum, Datenschutzerklärung und den Links dorthin (F-44, F-45).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PageFrame } from '@/components/app/page-frame';
import { LandingFooter } from '@/components/landing/landing-footer';
import type { LegalContact } from '@/lib/legal/contact';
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
const emptyContact: LegalContact = { responsiblePersons: [], addressLines: [], email: '', projectUrl: 'https://example.org/projekt' };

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

  it('F-44 AK4: leere Angaben zeigen dreimal „Angabe folgt vom Team“ und keinen E-Mail-Link', () => {
    render(<ImprintView contact={emptyContact} />);
    expect(screen.getAllByText('Angabe folgt vom Team')).toHaveLength(3);
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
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
  });

  it('F-45 AK2: ohne freigegebene Angaben steht der Platzhalter statt einer Adresse', () => {
    render(<PrivacyView contact={emptyContact} />);
    expect(screen.getAllByText('Angabe folgt vom Team').length).toBeGreaterThanOrEqual(3);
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
