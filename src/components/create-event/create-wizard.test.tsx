// @vitest-environment jsdom
// Komponententest des Erstell-Assistenten: Die Überschneidungsmeldung erscheint beim Absenden als Fehler (F-53 AK4);
// Ende folgt dem Beginn, Fokus und Scrollen zum fehlerhaften Feld, neuer Schritt beginnt oben (F-57).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EventError } from '@/lib/events/event-error';
import { validInput } from '../../../tests/fixtures/sample-events';
import { CreateWizard } from './create-wizard';

const createEvent = vi.fn();
const getEvent = vi.fn();
const showToast = vi.fn();

// Nur Datenzugriff und Navigation werden ersetzt; der Assistent selbst läuft echt.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    events: { createEvent, getEvent },
    notifyDataChanged: () => {},
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => showToast }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {}, replace: () => {} }) }));

afterEach(() => {
  cleanup();
  createEvent.mockReset();
  getEvent.mockReset();
  showToast.mockReset();
});

describe('Erstellen-Assistent, Überschneidung beim Absenden', () => {
  it('F-53 AK4: die Meldung zur Überschneidung steht beim Absenden als role="alert", der Assistent bleibt offen', async () => {
    const message = 'Zur selben Zeit bist du schon bei „Fußball am Campus – Anfänger willkommen“ dabei.';
    createEvent.mockRejectedValue(new EventError(message));
    render(<CreateWizard />);
    fireEvent.click(screen.getByRole('radio', { name: 'Volleyball' }));
    fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'Volleyball am Abend' } });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Details' });
    fireEvent.change(await screen.findByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(message);
    expect(createEvent).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Details' })).toBeTruthy();
  });

  it('F-53 AK4 (REV-06): die Überschneidungsmeldung kommt nur als role="alert", nicht zusätzlich als Toast', async () => {
    const message = 'Zur selben Zeit bist du schon bei „Fußball am Campus – Anfänger willkommen“ dabei.';
    createEvent.mockRejectedValue(new EventError(message));
    render(<CreateWizard />);
    fireEvent.click(screen.getByRole('radio', { name: 'Volleyball' }));
    fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'Volleyball am Abend' } });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Details' });
    fireEvent.change(await screen.findByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    expect((await screen.findByRole('alert')).textContent).toBe(message);
    expect(showToast).not.toHaveBeenCalledWith(message, expect.anything());
    expect(showToast).not.toHaveBeenCalled();
  });

  it('F-53 AK4 (REV-06): ein Fehler ohne EventError (Netz) zeigt weiter nur den Toast und keinen role="alert"', async () => {
    createEvent.mockRejectedValue(new Error('offline'));
    render(<CreateWizard />);
    fireEvent.click(screen.getByRole('radio', { name: 'Volleyball' }));
    fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'Volleyball am Abend' } });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByRole('heading', { level: 1, name: 'Details' });
    fireEvent.change(await screen.findByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    await vi.waitFor(() => expect(showToast).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

const scrollIntoView = vi.fn();
let scrollY = 0;

beforeEach(() => {
  scrollIntoView.mockReset();
  scrollY = 0;
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView });
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => scrollY });
  Object.defineProperty(window, 'scrollTo', {
    configurable: true,
    value: (first?: ScrollToOptions | number, second?: number) => {
      scrollY = typeof first === 'number' ? (second ?? scrollY) : (first?.top ?? scrollY);
    },
  });
});

async function goToStep2() {
  fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'Volleyball am Abend' } });
  fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
  await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
  await screen.findByLabelText('Beginn');
}

async function goToStep3() {
  await goToStep2();
  fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
  await screen.findByRole('heading', { level: 1, name: 'Details' });
  await screen.findByLabelText('Treffpunkt');
}

function timeValue(label: string): string {
  return (screen.getByLabelText(label) as HTMLInputElement).value;
}

describe('Erstellen-Assistent, Ende folgt dem Beginn (F-57)', () => {
  it('F-57 AK2: Ende 21:00, danach Beginn 19:00 ergibt Ende 22:00; das Ende ändert den Beginn nicht', async () => {
    render(<CreateWizard />);
    await goToStep2();
    expect(timeValue('Beginn')).toBe('18:00');
    expect(timeValue('Ende')).toBe('20:00');
    fireEvent.change(screen.getByLabelText('Ende'), { target: { value: '21:00' } });
    expect(timeValue('Beginn')).toBe('18:00');
    fireEvent.change(screen.getByLabelText('Beginn'), { target: { value: '19:00' } });
    expect(timeValue('Ende')).toBe('22:00');
  });

  it('F-57 AK5: Zeiten aus einer Vorlage gelten unverschoben, erst eine Änderung am Beginn verschiebt das Ende', async () => {
    getEvent.mockResolvedValue({
      ...validInput,
      startsAt: new Date(2026, 10, 20, 18, 0).toISOString(),
      endsAt: new Date(2026, 10, 20, 20, 0).toISOString(),
    });
    render(<CreateWizard templateId="vorlage-1" />);
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    await screen.findByLabelText('Beginn');
    expect(timeValue('Beginn')).toBe('18:00');
    expect(timeValue('Ende')).toBe('20:00');
    fireEvent.change(screen.getByLabelText('Beginn'), { target: { value: '19:00' } });
    expect(timeValue('Ende')).toBe('21:00');
  });
});

describe('Erstellen-Assistent, sichtbare Fehler (F-57)', () => {
  it('F-57 AK7: Titel „V“ in Schritt 1 – Schritt bleibt offen, Feld wird gescrollt und fokussiert', async () => {
    render(<CreateWizard />);
    fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'V' } });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    const field = screen.getByLabelText('Titel');
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeTruthy();
  });

  it('F-57 AK7: Ende 17:00 in Schritt 2 – Feld „Ende“ wird gescrollt und fokussiert', async () => {
    render(<CreateWizard />);
    await goToStep2();
    fireEvent.change(screen.getByLabelText('Ende'), { target: { value: '17:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    const field = screen.getByLabelText('Ende');
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeTruthy();
  });

  it('F-57 AK7: kein Treffpunkt in Schritt 3 – nichts gespeichert, Feld „Treffpunkt“ gescrollt und fokussiert', async () => {
    render(<CreateWizard />);
    await goToStep3();
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    const field = screen.getByLabelText('Treffpunkt');
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalled();
    expect(createEvent).not.toHaveBeenCalled();
  });

  it('F-57 AK7: Fachfehler mit Feld beim Veröffentlichen öffnet Schritt 2 und fokussiert das Feld', async () => {
    createEvent.mockRejectedValue(new EventError('Der Beginn darf nicht in der Vergangenheit liegen.', 'startsAt'));
    render(<CreateWizard />);
    await goToStep3();
    fireEvent.change(screen.getByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    const field = await screen.findByLabelText('Datum');
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('F-57 AK8: Fehler am Niveau fokussiert die gewählte Option „Alle Niveaus“', async () => {
    createEvent.mockRejectedValue(new EventError('Bitte ein Niveau wählen.', 'level'));
    render(<CreateWizard />);
    await goToStep3();
    fireEvent.change(screen.getByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    const option = screen.getByRole('radio', { name: 'Alle Niveaus' });
    await vi.waitFor(() => expect(document.activeElement).toBe(option));
  });

  it('F-57 AK8: Fehler am Kartenpunkt öffnet Schritt 2 und fokussiert die Gruppe „Treffpunkt auf der Karte“', async () => {
    createEvent.mockRejectedValue(new EventError('Bitte einen Treffpunkt auf der Karte wählen.', 'latitude'));
    render(<CreateWizard />);
    await goToStep3();
    fireEvent.change(screen.getByLabelText('Treffpunkt'), { target: { value: 'Halle Sandberg, Eingang Nord' } });
    fireEvent.click(screen.getByRole('button', { name: 'Veröffentlichen' }));
    await screen.findByRole('heading', { level: 1, name: 'Wo und wann?' });
    const group = await screen.findByRole('group', { name: 'Treffpunkt auf der Karte' });
    await vi.waitFor(() => expect(document.activeElement).toBe(group));
  });
});

describe('Erstellen-Assistent, neuer Schritt beginnt oben (F-57)', () => {
  it('F-57 AK9: „Weiter“ ohne Fehler aus dem gescrollten Schritt 2 – Scrollposition 0, Fokus auf „Details“', async () => {
    render(<CreateWizard />);
    await goToStep2();
    scrollY = 600;
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }));
    const heading = await screen.findByRole('heading', { level: 1, name: 'Details' });
    await vi.waitFor(() => expect(document.activeElement).toBe(heading));
    expect(window.scrollY).toBe(0);
  });

  it('F-57 AK9: „Zurück“ aus dem gescrollten Schritt 2 – Scrollposition 0, Fokus auf „Was wird gespielt?“', async () => {
    render(<CreateWizard />);
    await goToStep2();
    scrollY = 600;
    fireEvent.click(screen.getByRole('button', { name: 'Zurück zum vorigen Schritt' }));
    const heading = await screen.findByRole('heading', { level: 1, name: 'Was wird gespielt?' });
    await vi.waitFor(() => expect(document.activeElement).toBe(heading));
    expect(window.scrollY).toBe(0);
  });
});
