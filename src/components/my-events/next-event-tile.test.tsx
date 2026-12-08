// @vitest-environment jsdom
// Komponententests der Kachel "Nächstes Treffen" über den Reitern (F-54).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { buildViewerEvent, componentTestNow } from '@/components/test-support/sample-viewer-event';
import { NextEventTile } from './next-event-tile';

afterEach(cleanup);

describe('NextEventTile', () => {
  it('F-54 AK10: zeigt Überschrift, Titel als Link, Zeit, Ort und Countdown', () => {
    render(<NextEventTile event={buildViewerEvent({ isViewerParticipant: true })} now={componentTestNow} />);
    const tile = screen.getByRole('region', { name: 'Nächstes Treffen' });
    expect(within(tile).getByRole('link', { name: 'Volleyball am Abend' }).getAttribute('href')).toBe('/treffen/t-volleyball-1');
    expect(within(tile).getByText('Do, 26.11. | 18:00 Uhr')).toBeTruthy();
    expect(within(tile).getByText('Sporthalle Sandberg')).toBeTruthy();
    expect(within(tile).getByText('morgen')).toBeTruthy();
  });

  it('F-54 AK10: nutzt den Treffpunkt, wenn kein Ortsname angegeben ist', () => {
    render(<NextEventTile event={buildViewerEvent({ locationName: '' })} now={componentTestNow} />);
    expect(screen.getByText('Sporthalle Sandberg, Eingang Nord')).toBeTruthy();
  });
});
