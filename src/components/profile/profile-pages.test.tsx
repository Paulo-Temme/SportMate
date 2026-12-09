// @vitest-environment jsdom
// Komponententests der Profilseiten: eigenes Profil (AK5, AK7, AK10), Bearbeiten (AK2, AK6), öffentliches Profil (AK3, AK8) (F-03).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { UserProfile } from '@/lib/profile/profile-model';
import { ProfileEditForm } from './profile-edit-form';
import { ProfileView } from './profile-view';
import { PublicProfileView } from './public-profile-view';

const getProfile = vi.fn();
const updateOwnProfile = vi.fn();
const refreshUser = vi.fn(async () => {});
const showToast = vi.fn();
const push = vi.fn();
let currentUser: { id: string; displayName: string; email: string | null } | null = { id: 'lea', displayName: 'Lea', email: 'lea@example.org' };

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    profiles: { getProfile, updateOwnProfile },
    moderation: { listBlockedUsers: async () => [], isOwnAccountBanned: async () => false },
    auth: { signOut: vi.fn() },
    refreshUser,
    dataVersion: 0,
    authReady: true,
    mode: 'supabase',
    user: currentUser,
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => showToast }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, back: vi.fn() }), useParams: () => ({ id: 'tom' }) }));
vi.mock('@/hooks/use-event-list', () => ({ useEventList: () => ({ status: 'ready', events: [] }) }));
vi.mock('@/components/venues/operator-role-section', () => ({ OperatorRoleSection: () => null }));

const lea: UserProfile = {
  id: 'lea',
  displayName: 'Lea',
  bio: 'Beachvolleyball am Abend',
  homeArea: 'Flensburg-Mürwik',
  ageGroup: '20–25',
  sports: [{ sport: 'Volleyball', level: 'Fortgeschritten' }],
  memberSince: '2026-10-03T08:00:00Z',
};
const emptyTom: UserProfile = { id: 'tom', displayName: 'Tom', bio: '', homeArea: '', ageGroup: null, sports: [], memberSince: '2026-11-02T08:00:00Z' };

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  currentUser = { id: 'lea', displayName: 'Lea', email: 'lea@example.org' };
});

describe('ProfileView (eigenes Profil)', () => {
  it('F-03 AK5: zeigt Initiale, Name, Ort, „Mitglied seit Oktober 2026“ und Über mich', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Lea' })).toBeTruthy();
    expect(screen.getByText('Flensburg-Mürwik')).toBeTruthy();
    expect(screen.getByText('Mitglied seit Oktober 2026')).toBeTruthy();
    expect(screen.getByText('Beachvolleyball am Abend')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Profil bearbeiten' }).getAttribute('href')).toBe('/profil/bearbeiten');
  });

  it('F-03 AK1/AK7: Sportart mit Niveau, Altersgruppe und drei Kennzahlen (zählen hoch)', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    await screen.findByRole('heading', { level: 1, name: 'Lea' });
    expect(screen.getByText('Volleyball')).toBeTruthy();
    expect(screen.getByText('Fortgeschritten')).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByTestId('profile-age-group').textContent).toBe('20–25 Jahre');
    await waitFor(() => expect(screen.getByTestId('count-sports').textContent).toBe('1'));
    expect(screen.getByText('Treffen dabei')).toBeTruthy();
    expect(screen.getByText('organisiert')).toBeTruthy();
  });

  it('F-03 AK10: leeres eigenes Profil zeigt Hinweise statt leerer Flächen', async () => {
    getProfile.mockResolvedValue({ ...emptyTom, id: 'lea', displayName: 'Lea' });
    render(<ProfileView />);
    expect(await screen.findByText('Erzähl kurz, was du gern spielst.')).toBeTruthy();
    expect(screen.getByText('Noch keine Sportart gewählt.')).toBeTruthy();
  });
});

describe('ProfileCompletionCard (eigenes Profil)', () => {
  it('F-03 AK11: Profil ohne Ort und Altersgruppe zeigt „Profil zu 50 % ausgefüllt“ und Links zu den fehlenden Angaben', async () => {
    getProfile.mockResolvedValue({ ...lea, homeArea: '', ageGroup: null });
    render(<ProfileView />);
    expect(await screen.findByRole('heading', { name: 'Profil zu 50 % ausgefüllt' })).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
    expect(screen.getByRole('link', { name: 'Ort' }).getAttribute('href')).toBe('/profil/bearbeiten');
    expect(screen.getByRole('link', { name: 'Altersgruppe' })).toBeTruthy();
  });

  it('F-03 AK11: vollständiges Profil zeigt keine Fortschrittsanzeige', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    await screen.findByRole('heading', { level: 1, name: 'Lea' });
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});

describe('ProfileEditForm', () => {
  it('F-03 AK2: Anzeigename „L“ zeigt „2–40 Zeichen“ und speichert nicht', async () => {
    render(<ProfileEditForm profile={lea} />);
    fireEvent.change(screen.getByLabelText('Anzeigename'), { target: { value: 'L' } });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect((await screen.findByRole('alert')).textContent).toContain('2–40 Zeichen');
    expect(updateOwnProfile).not.toHaveBeenCalled();
  });

  it('F-03 AK6: Über mich mit 201 Zeichen zeigt „Höchstens 200 Zeichen“', async () => {
    render(<ProfileEditForm profile={lea} />);
    fireEvent.change(screen.getByLabelText('Über mich (optional)'), { target: { value: 'a'.repeat(201) } });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Höchstens 200 Zeichen');
  });

  it('F-03 AK6: Sportart wählen, Niveau setzen, speichern zeigt „Profil gespeichert“', async () => {
    updateOwnProfile.mockResolvedValue(lea);
    render(<ProfileEditForm profile={{ ...lea, sports: [] }} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Laufen' }));
    fireEvent.change(screen.getByLabelText('Niveau Laufen'), { target: { value: 'Profi' } });
    fireEvent.change(screen.getByLabelText('Altersgruppe (optional)'), { target: { value: '26–35' } });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(showToast).toHaveBeenCalledWith('Profil gespeichert'));
    expect(updateOwnProfile).toHaveBeenCalledWith(expect.objectContaining({ ageGroup: '26–35', sports: [{ sport: 'Laufen', level: 'Profi' }] }));
    expect(refreshUser).toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith('/profil');
  });
});

describe('PublicProfileView', () => {
  it('F-03 AK3/AK8: zeigt Name, Sportarten und Altersgruppe, aber keine E-Mail', async () => {
    getProfile.mockResolvedValue({ ...lea, id: 'tom', displayName: 'Tom' });
    const { container } = render(<PublicProfileView userId="tom" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Tom' })).toBeTruthy();
    expect(screen.getByText('Volleyball')).toBeTruthy();
    expect(screen.getByText('20–25')).toBeTruthy();
    expect(container.textContent).not.toContain('@');
  });

  it('F-03 AK8: unbekannte Kennung zeigt „Profil nicht gefunden“', async () => {
    getProfile.mockResolvedValue(null);
    render(<PublicProfileView userId="niemand" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Profil nicht gefunden' })).toBeTruthy();
  });

  it('F-03 AK10: fremdes leeres Profil zeigt „Noch keine Angaben.“', async () => {
    getProfile.mockResolvedValue(emptyTom);
    render(<PublicProfileView userId="tom" />);
    expect((await screen.findAllByText('Noch keine Angaben.')).length).toBe(2);
  });
});
