// @vitest-environment jsdom
// Komponententests der Assistenten-Schritte: Fehlermeldungen erscheinen direkt am Feld und sind verknüpft (F-17),
// Altersgruppe als Empfehlung mit verknüpftem Hinweis (F-58), Hinweis am Treffpunkt und verknüpfte Gruppenfehler (F-57), kein Kostenfeld (F-13).
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocationPicker } from '@/components/map/location-picker';
import { createEmptyDraft, findStepErrors } from './event-draft';
import { StepBasics } from './step-basics';
import { StepDetails } from './step-details';

afterEach(cleanup);

const now = new Date('2026-11-25T10:00:00');

describe('Erstellen-Assistent, Validierung am Feld', () => {
  it('F-17 AK2: fehlender Treffpunkt markiert das Feld und verknüpft die Meldung', () => {
    const draft = createEmptyDraft(now);
    const errors = findStepErrors({ ...draft, title: 'Volleyball am Abend' }, 3, now);
    render(<StepDetails draft={draft} errors={errors} onChange={vi.fn()} />);
    const field = screen.getByLabelText('Treffpunkt');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    const message = document.getElementById(field.getAttribute('aria-describedby') ?? '');
    expect(message?.textContent).toMatch(/Bitte den Treffpunkt/);
  });

  it('F-13 AK1 (geändert, Issue #41): Schritt 3 hat kein Feld „Kosten pro Person“', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={vi.fn()} />);
    expect(screen.getByLabelText('Treffpunkt')).toBeTruthy();
    expect(screen.queryByLabelText(/Kosten/)).toBeNull();
    expect(screen.queryByText(/Kosten pro Person|kostenlos/i)).toBeNull();
  });

  it('F-17 AK4: Kapazität 51 zeigt die Grenze am Feld "Plätze insgesamt"', () => {
    const draft = { ...createEmptyDraft(now), title: 'Volleyball am Abend', meetingPoint: 'Halle Sandberg', capacity: '51' };
    render(<StepDetails draft={draft} errors={findStepErrors(draft, 3, now)} onChange={vi.fn()} />);
    expect(screen.getByLabelText('Plätze insgesamt').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText(/zwischen 2 und 50/)).toBeTruthy();
  });

  it('F-17 AK1: Eingaben in Schritt 1 melden Sportart und Titel', () => {
    const onChange = vi.fn();
    render(<StepBasics draft={createEmptyDraft(now)} errors={{}} onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Volleyball' }));
    fireEvent.change(screen.getByLabelText('Titel'), { target: { value: 'Volleyball am Abend' } });
    expect(onChange).toHaveBeenCalledWith({ sport: 'Volleyball' });
    expect(onChange).toHaveBeenCalledWith({ title: 'Volleyball am Abend' });
  });
});

function StatefulBasics() {
  const [draft, setDraft] = useState(createEmptyDraft(now));
  return <StepBasics draft={draft} errors={{}} onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))} />;
}

describe('Erstellen-Assistent, Schritt 1: eigene Sportart (F-51)', () => {
  it('F-51 AK1 (REV-04): ein getippter Name bleibt erhalten, wenn kurz eine feste Sportart gewählt wird', () => {
    render(<StatefulBasics />);
    fireEvent.click(screen.getByRole('radio', { name: 'Andere Sportart' }));
    fireEvent.change(screen.getByLabelText('Deine Sportart'), { target: { value: 'Padel' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Volleyball' }));
    expect(screen.queryByLabelText('Deine Sportart')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Andere Sportart' }));
    expect((screen.getByLabelText('Deine Sportart') as HTMLInputElement).value).toBe('Padel');
  });

  it('F-51 AK3 (REV-05): das Feld „Deine Sportart“ nennt „2–30 Zeichen“ in einem verknüpften Hinweis', () => {
    render(<StatefulBasics />);
    fireEvent.click(screen.getByRole('radio', { name: 'Andere Sportart' }));
    const field = screen.getByLabelText('Deine Sportart');
    const hint = document.getElementById(field.getAttribute('aria-describedby') ?? '');
    expect(hint?.textContent).toContain('2–30 Zeichen');
  });
});

describe('Erstellen-Assistent, Schritt 3: Altersgruppe als Empfehlung (F-58)', () => {
  it('F-58 AK4: die Radiogruppe heißt „Altersgruppe (Empfehlung)“ statt „Alter“', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={vi.fn()} />);
    expect(screen.getByRole('group', { name: 'Altersgruppe (Empfehlung)' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Alter' })).toBeNull();
  });

  it('F-58 AK4: die Optionen bleiben „Offen für alle“, „unter 20“, „20–25“, „26–30“, „31–40“, „über 40“', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={vi.fn()} />);
    const group = screen.getByRole('group', { name: 'Altersgruppe (Empfehlung)' });
    const labels = within(group)
      .getAllByRole('radio')
      .map((radio) => radio.closest('label')?.textContent);
    expect(labels).toEqual(['Offen für alle', 'unter 20', '20–25', '26–30', '31–40', 'über 40']);
  });

  it('F-58 AK4 (Q1): der Hinweis „Nur eine Empfehlung – teilnehmen können alle.“ ist per aria-describedby verknüpft', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={vi.fn()} />);
    const group = screen.getByRole('group', { name: 'Altersgruppe (Empfehlung)' });
    const describedBy = group.getAttribute('aria-describedby') ?? '';
    expect(describedBy).not.toBe('');
    const hintTexts = describedBy.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(hintTexts).toContain('Nur eine Empfehlung – teilnehmen können alle.');
  });

  it('F-58 AK4: die Wahl „20–25“ meldet weiter die Altersgruppe „20–25“', () => {
    const onChange = vi.fn();
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Altersgruppe (Empfehlung)' });
    fireEvent.click(within(group).getByRole('radio', { name: '20–25' }));
    expect(onChange).toHaveBeenCalledWith({ ageGroup: '20–25' });
  });
});

function describedTexts(element: HTMLElement): Array<string | null | undefined> {
  return (element.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent);
}

describe('Erstellen-Assistent, Treffpunkt und Gruppenfehler (F-57)', () => {
  it('F-57 AK6: das Feld heißt „Treffpunkt“ und hat den verknüpften Hinweis „Wo genau trefft ihr euch? …“', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{}} onChange={vi.fn()} />);
    const field = screen.getByLabelText('Treffpunkt');
    expect(describedTexts(field)).toContain('Wo genau trefft ihr euch? z. B. „Eingang Nord, am Netz 2“');
  });

  it('F-57 AK6: Treffpunkt mit 4 Zeichen bleibt ein Fehler mit unveränderter Meldung', () => {
    const draft = { ...createEmptyDraft(now), title: 'Volleyball am Abend', meetingPoint: 'Hall' };
    render(<StepDetails draft={draft} errors={findStepErrors(draft, 3, now)} onChange={vi.fn()} />);
    const field = screen.getByLabelText('Treffpunkt');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(describedTexts(field)).toContain('Bitte den Treffpunkt mit 5–200 Zeichen beschreiben.');
  });

  it('F-57 AK8: ein Fehler am Niveau ist mit der Gruppe „Niveau“ verknüpft und steht als role="alert"', () => {
    render(<StepDetails draft={createEmptyDraft(now)} errors={{ level: 'Bitte ein Niveau wählen.' }} onChange={vi.fn()} />);
    const group = screen.getByRole('group', { name: 'Niveau' });
    expect(describedTexts(group)).toContain('Bitte ein Niveau wählen.');
    expect(within(group).getByRole('alert').textContent).toBe('Bitte ein Niveau wählen.');
  });

  it('F-57 AK8: ein Fehler am Kartenpunkt ist mit „Treffpunkt auf der Karte“ verknüpft und steht als role="alert"', () => {
    render(<LocationPicker value={{ latitude: 54.7856, longitude: 9.4366 }} onChange={vi.fn()} error="Bitte einen Treffpunkt auf der Karte wählen." />);
    const group = screen.getByRole('group', { name: 'Treffpunkt auf der Karte' });
    expect(describedTexts(group)).toContain('Bitte einen Treffpunkt auf der Karte wählen.');
    expect(within(group).getByRole('alert').textContent).toBe('Bitte einen Treffpunkt auf der Karte wählen.');
  });
});
