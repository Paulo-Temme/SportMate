// @vitest-environment jsdom
// Komponententests der Treffen-Karte in der Liste: Plätze, Altersangabe, keine Kosten, Teilnahme-Button, Stadt (F-05, F-12, F-13, F-22, F-60).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildViewerEvent, componentTestNow } from '@/components/test-support/sample-viewer-event';
import { EventCard } from './event-card';

afterEach(cleanup);

function renderCard(overrides = {}, handlers = { onSelect: vi.fn(), onJoin: vi.fn() }) {
  render(<EventCard event={buildViewerEvent(overrides)} now={componentTestNow} selected={false} {...handlers} />);
  return handlers;
}

describe('EventCard', () => {
  it('F-05 AK2: zeigt die freien Plätze als "5 von 10 Plätzen frei"', () => {
    renderCard();
    expect(screen.getByText('5 von 10 Plätzen frei')).toBeTruthy();
  });

  // Erwarteter Text geändert durch F-58 (FB-63): vorher „Alter: 20–25 Jahre“; Nachtrag 08.12.2026: Kurzform in der Liste.
  it('F-12 AK2 (geändert durch F-58): beschriftet die Altersangabe in der Liste als Empfehlung in Kurzform', () => {
    renderCard();
    expect(screen.getByText('Empfohlen: 20–25')).toBeTruthy();
  });

  it('F-58 AK3: Karte mit Altersgruppe „20–25“ zeigt „Empfohlen: 20–25“, weder „Empfohlen: 20–25 Jahre“ noch „Alter: 20–25 Jahre“', () => {
    renderCard({ ageGroup: '20–25' });
    expect(screen.getByText('Empfohlen: 20–25')).toBeTruthy();
    expect(screen.queryByText(/Empfohlen: 20–25 Jahre/)).toBeNull();
    expect(screen.queryByText(/Alter: 20–25 Jahre/)).toBeNull();
  });

  it('F-12 AK2 (FB-45): ohne Altersgrenze steht "Alter: offen für alle"', () => {
    renderCard({ ageGroup: '' });
    expect(screen.getByText('Alter: offen für alle')).toBeTruthy();
    expect(screen.queryByText(/Altersgruppe/)).toBeNull();
  });

  it('F-13 AK2 (geändert, Issue #41): zeigt weder Kosten noch „Kostenlos“, auch wenn alte Daten Kosten tragen', () => {
    renderCard({ costCents: 350 });
    const facts = screen.getByText('Empfohlen: 20–25').closest('p');
    expect(facts?.querySelectorAll('span').length).toBe(2);
    expect(screen.queryByText(/Kostenlos/)).toBeNull();
    expect(screen.queryByText(/€/)).toBeNull();
  });

  it('F-60 AK1: zeigt in der Ortszeile nur die Stadt des Treffpunkts, nicht die volle Adresse', () => {
    renderCard({ meetingPoint: 'Teststraße 1, 24937 Flensburg' });
    const metaRow = screen.getByText('Sporthalle Sandberg').closest('p');
    expect(metaRow?.textContent).toContain('Flensburg');
    expect(screen.getByText('Flensburg')).toBeTruthy();
    expect(screen.queryByText(/Teststraße 1/)).toBeNull();
    expect(screen.queryByText(/24937/)).toBeNull();
  });

  it('F-60 AK2: ohne bekannte Stadt entfällt die Angabe ohne Platzhalter', () => {
    renderCard({ meetingPoint: 'Sporthalle Sandberg, Eingang Nord' });
    const metaRow = screen.getByText('Sporthalle Sandberg').closest('p');
    expect(metaRow?.querySelectorAll('span').length).toBe(2);
    expect(metaRow?.textContent).not.toMatch(/Stadt|unbekannt|offen|–/);
  });

  it('F-22 AK5: trägt bei freien Plätzen einen sichtbaren Button "Jetzt teilnehmen"', () => {
    const handlers = renderCard();
    fireEvent.click(screen.getByRole('button', { name: /Jetzt teilnehmen/ }));
    expect(handlers.onJoin).toHaveBeenCalledTimes(1);
    expect(handlers.onSelect).not.toHaveBeenCalled();
  });

  it('F-22 AK2: ausgebuchtes Treffen zeigt "Ausgebucht" ohne Beitrittsmöglichkeit', () => {
    const handlers = renderCard({ participantCount: 10 });
    const button = screen.getByRole('button', { name: /Ausgebucht/ });
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(handlers.onJoin).not.toHaveBeenCalled();
  });

  it('F-22 AK1: wer schon teilnimmt, sieht "Dabei" statt des Buttons', () => {
    renderCard({ isViewerParticipant: true, participantCount: 6 });
    expect(screen.getByText('Dabei')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Jetzt teilnehmen/ })).toBeNull();
  });

  it('F-08 AK2: Klick auf die Karte wählt das Treffen aus', () => {
    const handlers = renderCard();
    fireEvent.click(screen.getByRole('link', { name: /Volleyball am Abend/ }));
    expect(handlers.onSelect).toHaveBeenCalledWith('t-volleyball-1');
  });
});
