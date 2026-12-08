// @vitest-environment jsdom
// Komponententest des Erstell-Assistenten: Die Überschneidungsmeldung erscheint beim Absenden als Fehler (F-53 AK4).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventError } from '@/lib/events/event-error';
import { CreateWizard } from './create-wizard';

const createEvent = vi.fn();

// Nur Datenzugriff und Navigation werden ersetzt; der Assistent selbst läuft echt.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    events: { createEvent },
    notifyDataChanged: () => {},
    authReady: true,
    user: { id: 'lea', displayName: 'Lea', email: null },
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {}, replace: () => {} }) }));

afterEach(() => {
  cleanup();
  createEvent.mockReset();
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
});
