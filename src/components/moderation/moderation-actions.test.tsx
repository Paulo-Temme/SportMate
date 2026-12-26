// @vitest-environment jsdom
// Komponententests: Melden und Blockieren auf dem öffentlichen Profil, Liste blockierter Personen (F-63 AK1–AK3, AK5, AK8).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BannedNotice, BlockedUsersSection } from './blocked-users-section';
import { ModerationActions } from './moderation-actions';

const blockUser = vi.fn(async () => {});
const unblockUser = vi.fn(async () => {});
const reportUser = vi.fn(async () => {});
const listBlockedUsers = vi.fn(async () => [] as Array<{ userId: string; displayName: string; blockedAt: string }>);
const isOwnAccountBanned = vi.fn(async () => false);
const showToast = vi.fn();
let signedIn = true;

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    moderation: { blockUser, unblockUser, reportUser, listBlockedUsers, isOwnAccountBanned },
    user: signedIn ? { id: 'alex', displayName: 'Alex', email: null } : null,
    dataVersion: 0,
    notifyDataChanged: () => {},
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => showToast }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  signedIn = true;
  listBlockedUsers.mockResolvedValue([]);
});

describe('ModerationActions', () => {
  it('F-63 AK1/AK2: „Blockieren“ fragt nach und blockiert nach Bestätigung', async () => {
    render(<ModerationActions userId="kim" displayName="Kim" />);
    fireEvent.click(screen.getByRole('button', { name: 'Blockieren' }));
    expect(await screen.findByRole('alertdialog', { name: 'Kim blockieren?' })).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Blockieren' }).at(-1) as HTMLElement);
    await waitFor(() => expect(blockUser).toHaveBeenCalledWith('kim'));
    expect(showToast).toHaveBeenCalledWith('Person blockiert');
  });

  it('F-63 AK5: Melden ohne Grund zeigt „Bitte einen Grund wählen.“, mit Grund wird gemeldet', async () => {
    render(<ModerationActions userId="kim" displayName="Kim" />);
    fireEvent.click(screen.getByRole('button', { name: 'Melden' }));
    const dialog = await screen.findByRole('dialog', { name: 'Kim melden' });
    fireEvent.click(dialog.querySelector('button[type="submit"]') as HTMLElement);
    expect((await screen.findByRole('alert')).textContent).toBe('Bitte einen Grund wählen.');
    expect(reportUser).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: 'Nicht erschienen' }));
    fireEvent.change(screen.getByLabelText('Was ist passiert? (optional)'), { target: { value: 'Zweimal nicht da' } });
    fireEvent.click(dialog.querySelector('button[type="submit"]') as HTMLElement);
    await waitFor(() => expect(reportUser).toHaveBeenCalledWith('kim', { reason: 'no_show', details: 'Zweimal nicht da' }));
    expect(showToast).toHaveBeenCalledWith('Danke, deine Meldung ist eingegangen.');
  });

  it('F-63 AK3: ist die Person blockiert, steht dort „Freigeben“', async () => {
    listBlockedUsers.mockResolvedValue([{ userId: 'kim', displayName: 'Kim', blockedAt: '2026-12-09T10:00:00Z' }]);
    render(<ModerationActions userId="kim" displayName="Kim" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Freigeben' }));
    await waitFor(() => expect(unblockUser).toHaveBeenCalledWith('kim'));
  });

  it('F-63: Gäste sehen keine Knöpfe', () => {
    signedIn = false;
    const { container } = render(<ModerationActions userId="kim" displayName="Kim" />);
    expect(container.textContent).toBe('');
  });
});

describe('BlockedUsersSection und BannedNotice', () => {
  it('F-63 AK3: zeigt blockierte Personen mit Link und „Freigeben“', async () => {
    listBlockedUsers.mockResolvedValue([{ userId: 'kim', displayName: 'Kim', blockedAt: '2026-12-09T10:00:00Z' }]);
    render(<BlockedUsersSection />);
    expect((await screen.findByRole('link', { name: 'Kim' })).getAttribute('href')).toBe('/profil/kim');
    fireEvent.click(screen.getByRole('button', { name: 'Freigeben' }));
    await waitFor(() => expect(unblockUser).toHaveBeenCalledWith('kim'));
  });

  it('F-63 AK8: gesperrtes Konto sieht den Hinweis', async () => {
    isOwnAccountBanned.mockResolvedValueOnce(true);
    render(<BannedNotice />);
    expect((await screen.findByRole('status')).textContent).toContain('Dein Konto ist wegen mehrerer Meldungen gesperrt.');
  });
});
