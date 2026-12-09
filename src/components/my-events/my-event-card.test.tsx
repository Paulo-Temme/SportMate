// @vitest-environment jsdom
// Komponententests der Karte unter "Meine Treffen": Schilder, Termin, Details, Plätze, Ort und Aktion, ohne Preis (F-54, F-13).
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildViewerEvent, componentTestNow } from '@/components/test-support/sample-viewer-event';
import type { SportEvent } from '@/lib/events/event-model';
import { MyEventCard } from './my-event-card';

afterEach(cleanup);

function renderCard(overrides: Partial<SportEvent> = {}, now = componentTestNow) {
  const handlers = { onLeave: vi.fn(), onCancel: vi.fn() };
  render(<MyEventCard event={buildViewerEvent({ isViewerParticipant: true, participantCount: 3, capacity: 8, ...overrides })} now={now} busy={false} {...handlers} />);
  return { handlers, card: screen.getByTestId('my-event') };
}

describe('MyEventCard', () => {
  it('F-54 AK9: ist ein article mit data-testid "my-event" und Link zur Detailseite', () => {
    const { card } = renderCard();
    expect(card.tagName).toBe('ARTICLE');
    expect(within(card).getByRole('link', { name: 'Volleyball am Abend' }).getAttribute('href')).toBe('/treffen/t-volleyball-1');
  });

  it('F-54 AK9: Reihenfolge für Screenreader ist Zeit, Titel, Details', () => {
    const { card } = renderCard();
    const time = within(card).getByText('Do, 26.11. | 18:00 Uhr');
    const title = within(card).getByRole('heading', { name: 'Volleyball am Abend' });
    const details = within(card).getByText('Anfänger · 120 min');
    expect(time.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(title.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('F-54 AK9 / F-13 AK2 (geändert, Issue #41): zeigt Plätze "3/8", organisierende Person, Ort mit Treffpunkt, aber keinen Preis', () => {
    const { card } = renderCard({ costCents: 500 });
    expect(within(card).getByText('3/8')).toBeTruthy();
    expect(within(card).getByText('Max')).toBeTruthy();
    expect(within(card).getByText('Sporthalle Sandberg')).toBeTruthy();
    expect(within(card).getByText('Sporthalle Sandberg, Eingang Nord')).toBeTruthy();
    expect(within(card).queryByText(/€|Kostenlos|Preis offen/)).toBeNull();
  });

  it('F-54 AK9: Plätze erscheinen als drei Kreise und "+5"', () => {
    const { card } = renderCard();
    const dots = within(card).getByRole('img', { name: '3 von 8 Plätzen belegt' });
    expect(dots.querySelectorAll('[data-dot="filled"]')).toHaveLength(3);
    expect(within(dots).getByText('+5')).toBeTruthy();
  });

  it('F-54 AK9: Teilnahme zeigt "Angemeldet" und "Zurückziehen" ruft den Bestätigungsdialog auf', () => {
    const { card, handlers } = renderCard();
    expect(within(card).getByText('Angemeldet')).toBeTruthy();
    fireEvent.click(within(card).getByRole('button', { name: /Zurückziehen/ }));
    expect(handlers.onLeave).toHaveBeenCalledTimes(1);
    expect(handlers.onCancel).not.toHaveBeenCalled();
  });

  it('F-54 AK9: eigenes Treffen zeigt "Ich organisiere" und "Absagen", aber keine Angabe "Organisiert von"', () => {
    const { card, handlers } = renderCard({ isViewerOrganizer: true });
    expect(within(card).getByText('Ich organisiere')).toBeTruthy();
    expect(within(card).queryByText('Organisiert von')).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: /Absagen/ }));
    expect(handlers.onCancel).toHaveBeenCalledTimes(1);
  });

  it('F-54 AK9: gekoppelte Hallenbuchung zeigt "Halle gebucht"', () => {
    const { card } = renderCard({ bookingId: 'b-1' });
    expect(within(card).getByText('Halle gebucht')).toBeTruthy();
  });

  it('F-54 AK9: abgesagte Treffen sind blasser und haben keinen Button', () => {
    const { card } = renderCard({ status: 'cancelled' });
    expect(within(card).getByText('Abgesagt')).toBeTruthy();
    expect(card.getAttribute('data-muted')).toBe('true');
    expect(within(card).queryByRole('button')).toBeNull();
  });

  it('F-54 AK9: begonnene Treffen sind blasser und haben keinen Button', () => {
    const { card } = renderCard({}, new Date('2026-11-26T17:30:00.000Z'));
    expect(card.getAttribute('data-muted')).toBe('true');
    expect(within(card).queryByRole('button')).toBeNull();
  });

  it('F-54 AK9: kommende Treffen sind nicht blass', () => {
    const { card } = renderCard();
    expect(card.getAttribute('data-muted')).toBe('false');
  });
});

describe('MyEventCard, vergangene Treffen', () => {
  const afterEnd = new Date('2026-11-27T10:00:00.000Z');

  it('F-56 AK5: vergangene Treffen tragen den Link "Nochmal organisieren" zum vorausgefüllten Formular', () => {
    const { card } = renderCard({ isViewerOrganizer: true }, afterEnd);
    const again = within(card).getByRole('link', { name: /Nochmal organisieren/ });
    expect(again.getAttribute('href')).toBe('/erstellen?vorlage=t-volleyball-1');
  });

  it('F-56 AK5: auch bei Teilnahme an einem vergangenen Treffen gibt es "Nochmal organisieren"', () => {
    const { card } = renderCard({}, afterEnd);
    expect(within(card).getByRole('link', { name: /Nochmal organisieren/ })).toBeTruthy();
  });

  it('F-56 AK5: kommende und laufende Treffen haben keinen Link "Nochmal organisieren"', () => {
    const { card } = renderCard();
    expect(within(card).queryByRole('link', { name: /Nochmal organisieren/ })).toBeNull();
    cleanup();
    const running = renderCard({}, new Date('2026-11-26T17:30:00.000Z'));
    expect(within(running.card).queryByRole('link', { name: /Nochmal organisieren/ })).toBeNull();
  });
});
