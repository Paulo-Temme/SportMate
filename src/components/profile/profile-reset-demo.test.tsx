// @vitest-environment jsdom
// Komponententest F-81 AK6: „Demo zurücksetzen“ im Profil mit Rückfrage; im Supabase-Modus gibt es den Knopf nicht.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileView } from './profile-view';

const services = vi.hoisted(() => ({ mode: 'local' as 'local' | 'supabase', showToast: vi.fn(), notifyDataChanged: vi.fn() }));
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    auth: { signOut: vi.fn() },
    user: { id: 'tom', displayName: 'Tom', email: null },
    authReady: true,
    mode: services.mode,
    notifyDataChanged: services.notifyDataChanged,
    dataVersion: 0,
    profiles: { getProfile: vi.fn().mockResolvedValue(null) },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => services.showToast }));
vi.mock('@/hooks/use-profile', () => ({ useProfile: () => ({ status: 'missing' }) }));
vi.mock('@/components/moderation/blocked-users-section', () => ({ BannedNotice: () => null, BlockedUsersSection: () => null }));
vi.mock('./profile-summary', () => ({ ProfileStats: () => null }));
vi.mock('@/components/venues/operator-role-section', () => ({ OperatorRoleSection: () => null }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

const demoKeys = ['sportmate.booking-requests.v1', 'sportmate.payments', 'sportmate.payment-plans', 'sportmate.payment-shares', 'sportmate.checkout-intents'];

beforeEach(() => {
  for (const key of [...demoKeys, 'sportmate.accounts.v1']) window.localStorage.setItem(key, '[]');
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  services.mode = 'local';
  services.showToast.mockReset();
  services.notifyDataChanged.mockReset();
});

function openDialog() {
  render(<ProfileView />);
  fireEvent.click(screen.getByRole('button', { name: 'Demo zurücksetzen' }));
  return screen.getByRole('dialog', { name: 'Anfragen und Zahlungen wirklich löschen?' });
}

describe('F-81 AK6: Demo zurücksetzen', () => {
  it('F-81 AK6: Bestätigen löscht Anfragen und Zahlungen, lädt die Ansichten neu und zeigt den Toast', async () => {
    const dialog = openDialog();
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Löschen' }));
    await waitFor(() => expect(services.showToast).toHaveBeenCalledWith('Demo zurückgesetzt'));
    for (const key of demoKeys) expect(window.localStorage.getItem(key), key).toBeNull();
    expect(window.localStorage.getItem('sportmate.accounts.v1')).toBe('[]');
    expect(services.notifyDataChanged).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('F-81 AK6: Abbrechen und Escape schließen den Dialog, ohne etwas zu löschen', () => {
    const dialog = openDialog();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    openDialog();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.localStorage.getItem('sportmate.booking-requests.v1')).toBe('[]');
    expect(services.showToast).not.toHaveBeenCalled();
  });

  it('F-81 AK6: im Supabase-Modus gibt es den Knopf nicht', () => {
    services.mode = 'supabase';
    render(<ProfileView />);
    expect(screen.queryByRole('button', { name: 'Demo zurücksetzen' })).toBeNull();
  });
});
