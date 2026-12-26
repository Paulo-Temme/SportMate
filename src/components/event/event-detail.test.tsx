// @vitest-environment jsdom
// Komponententests der Detailansicht: Angaben auf einen Blick (F-12 AK1), keine Kosten (F-13 AK2), Beschreibung als reiner Text (F-13 AK4).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SportEvent } from '@/lib/events/event-model';
import { createSampleEvents } from '../../../tests/fixtures/sample-events';
import { EventDetail } from './event-detail';

const shown = vi.hoisted(() => ({ event: null as unknown }));
vi.mock('@/hooks/use-event-detail', () => ({ useEventDetail: () => ({ status: 'ready', event: shown.event, participants: [] }) }));
vi.mock('@/hooks/use-event-list', () => ({ useEventList: () => ({ status: 'ready', events: [] }) }));
vi.mock('@/hooks/use-participation', () => ({ useParticipation: () => ({ pendingId: null, join: vi.fn(), leave: vi.fn(), cancel: vi.fn() }) }));
vi.mock('./detail-action', () => ({ DetailAction: () => null }));

const volleyball: SportEvent = {
  ...createSampleEvents()[0],
  title: 'Volleyball am Abend',
  sport: 'Volleyball',
  meetingPoint: 'Sporthalle Sandberg, Eingang Nord',
  level: 'Anfänger',
  capacity: 12,
  participantCount: 7,
  startsAt: '2026-11-26T17:00:00.000Z',
  endsAt: '2026-11-26T19:00:00.000Z',
};

function openDetail(changes: Partial<SportEvent> = {}) {
  shown.event = { ...volleyball, ...changes };
  const { container } = render(<EventDetail eventId="volleyball" now={new Date('2026-11-20T12:00:00.000Z')} />);
  return { container, detail: within(screen.getByTestId('event-detail')) };
}

afterEach(cleanup);

describe('F-12 / F-13: Detailansicht', () => {
  it('F-12 AK1: zeigt Sportart, „Do, 26.11., 18:00–20:00 Uhr · 2 Std.“, Treffpunkt, „Niveau: Anfänger“ und „5 von 12 Plätzen frei“', () => {
    const { detail } = openDetail();
    expect(detail.getByText('Volleyball')).toBeTruthy();
    expect(detail.getByText('Do, 26.11., 18:00–20:00 Uhr · 2 Std.')).toBeTruthy();
    expect(detail.getByText('Sporthalle Sandberg, Eingang Nord')).toBeTruthy();
    expect(detail.getByText('Niveau: Anfänger')).toBeTruthy();
    expect(detail.getByText('5 von 12 Plätzen frei')).toBeTruthy();
  });

  it('F-13 AK2 (geändert, Issue #41): auch mit gespeicherten Kosten von 3,50 € zeigen die Details keinen Betrag', () => {
    const { container } = openDetail({ costCents: 350 });
    expect(container.textContent).not.toMatch(/€|pro Person|Kostenlos/);
  });

  it('F-13 AK4: eine Beschreibung mit <b> steht wörtlich als reiner Text unter „Was erwartet dich?“', () => {
    const { container, detail } = openDetail({ description: 'Lockeres Spiel, <b>Neue</b> sind willkommen' });
    expect(detail.getByRole('heading', { name: 'Was erwartet dich?' })).toBeTruthy();
    expect(detail.getByText('Lockeres Spiel, <b>Neue</b> sind willkommen')).toBeTruthy();
    expect(container.querySelector('b')).toBeNull();
  });
});
