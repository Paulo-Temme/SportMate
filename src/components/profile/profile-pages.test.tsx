// @vitest-environment jsdom
// Komponententests der Profilseiten: eigenes Profil (AK5, AK7, AK10, AK12), Bearbeiten (AK2, AK6, AK13), öffentliches Profil (AK3, AK8) (F-03).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Sport } from '@/lib/events/event-model';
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
  it('F-03 AK5 (geändert 26.12.2026): Kopf zeigt Name, Ort, „Mitglied seit Oktober 2026“ und den Kurztext', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Lea' })).toBeTruthy();
    const header = within(screen.getByRole('banner'));
    expect(header.getByText('Flensburg-Mürwik')).toBeTruthy();
    expect(header.getByText('Mitglied seit Oktober 2026')).toBeTruthy();
    expect(header.getByText('Beachvolleyball am Abend')).toBeTruthy();
    expect(header.getByRole('link', { name: 'Profil bearbeiten' }).getAttribute('href')).toBe('/profil/bearbeiten');
  });

  it('F-03 AK1/AK7: Sportart mit Niveau, Altersgruppe und drei Kennzahlen (zählen hoch)', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    await screen.findByRole('heading', { level: 1, name: 'Lea' });
    const chips = within(within(screen.getByRole('banner')).getByRole('list', { name: 'Sportarten' })).getAllByRole('listitem');
    expect(chips).toHaveLength(1);
    expect(within(chips[0]).getByText('Volleyball')).toBeTruthy();
    expect(within(chips[0]).getByText('Fortgeschritten')).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByTestId('profile-age-group').textContent).toBe('20–25 Jahre');
    await waitFor(() => expect(screen.getByTestId('count-sports').textContent).toBe('1'));
    expect(screen.getByText('Treffen dabei')).toBeTruthy();
    expect(screen.getByText('organisiert')).toBeTruthy();
  });

  it('F-03 AK10 (geändert 26.12.2026): leeres eigenes Profil zeigt weder Aufforderungen noch leere Abschnitte noch Fortschritt', async () => {
    getProfile.mockResolvedValue({ ...emptyTom, id: 'lea', displayName: 'Lea' });
    render(<ProfileView />);
    await screen.findByRole('heading', { level: 1, name: 'Lea' });
    expect(screen.queryByText('Erzähl kurz, was du gern spielst.')).toBeNull();
    expect(screen.queryByText('Noch keine Sportart gewählt.')).toBeNull();
    expect(screen.queryByText(/ausgefüllt/)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByRole('list', { name: 'Sportarten' })).toBeNull();
  });

  it('F-03 AK12: das eigene Profil hat keine Abschnitte „Sportarten“ und „Über mich“, auch wenn Angaben gespeichert sind', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    await screen.findByRole('heading', { level: 1, name: 'Lea' });
    expect(screen.queryByRole('heading', { name: 'Sportarten' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Über mich' })).toBeNull();
  });

  it('F-03 AK12: „Abmelden“ ist der letzte Eintrag der Gruppe „Konto“ und der Seite', async () => {
    getProfile.mockResolvedValue(lea);
    render(<ProfileView />);
    const account = await screen.findByRole('region', { name: 'Konto' });
    const last = within(account).getAllByRole('button').at(-1);
    expect(last?.textContent).toBe('Abmelden');
    expect(screen.getAllByRole('button').at(-1)).toBe(last);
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

/** Trägt einen Namen in „Eigene Sportart“ ein und tippt auf „Hinzufügen“. */
function addCustomSport(name: string) {
  fireEvent.change(screen.getByLabelText('Eigene Sportart'), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'Hinzufügen' }));
}

describe('ProfileEditForm: eigene Sportarten (F-03 AK13)', () => {
  it('F-03 AK13: „ Padel “ hinzufügen, Niveau wählen und speichern', async () => {
    updateOwnProfile.mockResolvedValue(lea);
    render(<ProfileEditForm profile={lea} />);
    addCustomSport(' Padel ');
    expect((screen.getByLabelText('Eigene Sportart') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('Niveau Padel'), { target: { value: 'Profi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(updateOwnProfile).toHaveBeenCalledTimes(1));
    expect(updateOwnProfile.mock.calls[0][0].sports).toEqual([
      { sport: 'Volleyball', level: 'Fortgeschritten' },
      { sport: 'Padel', level: 'Profi' },
    ]);
  });

  it('F-03 AK13: Eingabetaste im Feld fügt hinzu, statt das Formular zu speichern', () => {
    render(<ProfileEditForm profile={lea} />);
    const field = screen.getByLabelText('Eigene Sportart');
    fireEvent.change(field, { target: { value: 'Padel' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(screen.getByLabelText('Niveau Padel')).toBeTruthy();
    expect(updateOwnProfile).not.toHaveBeenCalled();
  });

  it('F-03 AK13: „Padel entfernen“ nimmt die Sportart heraus und setzt den Fokus ins Feld', () => {
    render(<ProfileEditForm profile={lea} />);
    addCustomSport('Padel');
    fireEvent.click(screen.getByRole('button', { name: 'Padel entfernen' }));
    expect(screen.queryByLabelText('Niveau Padel')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText('Eigene Sportart'));
  });

  it.each([
    ['P', 'Bitte eine Sportart mit 2–30 Zeichen angeben.'],
    ['x'.repeat(31), 'Bitte eine Sportart mit 2–30 Zeichen angeben.'],
    ['   ', 'Bitte eine Sportart mit 2–30 Zeichen angeben.'],
    ['volleyball', '„Volleyball“ steht schon oben in der Liste.'],
    ['Fussball', '„Fußball“ steht schon oben in der Liste.'],
    ['PADEL', '„Padel“ hast du schon hinzugefügt.'],
  ])('F-03 AK13: Eingabe %j wird mit Meldung %j abgelehnt', (name, message) => {
    render(<ProfileEditForm profile={{ ...lea, sports: [] }} />);
    addCustomSport('Padel');
    addCustomSport(name);
    expect(screen.getByRole('alert').textContent).toBe(message);
    expect(screen.getAllByLabelText(/^Niveau /)).toHaveLength(1);
  });

  it('F-03 AK13: bei 6 Sportarten ist Schluss, weitere feste sind gesperrt und „Hinzufügen“ erklärt warum', () => {
    render(<ProfileEditForm profile={{ ...lea, sports: [] }} />);
    for (const name of ['Padel', 'Schach', 'Yoga', 'Judo', 'Rudern', 'Segeln']) addCustomSport(name);
    expect(screen.getByText(/^6 von 6 Sportarten gewählt/)).toBeTruthy();
    expect((screen.getByRole('checkbox', { name: 'Laufen' }) as HTMLInputElement).disabled).toBe(true);
    addCustomSport('Klettern');
    expect(screen.getByRole('alert').textContent).toBe('Höchstens 6 Sportarten. Entferne zuerst eine andere.');
    expect(screen.queryByLabelText('Niveau Klettern')).toBeNull();
  });

  it('F-03 AK13: ein getippter, noch nicht hinzugefügter Name geht beim Speichern nicht verloren', async () => {
    updateOwnProfile.mockResolvedValue(lea);
    render(<ProfileEditForm profile={{ ...lea, sports: [] }} />);
    fireEvent.change(screen.getByLabelText('Eigene Sportart'), { target: { value: 'Padel' } });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    await waitFor(() => expect(updateOwnProfile).toHaveBeenCalledTimes(1));
    expect(updateOwnProfile.mock.calls[0][0].sports).toEqual([{ sport: 'Padel', level: 'Anfänger' }]);
  });
});

describe('PublicProfileView', () => {
  it('F-03 AK13: eigene Sportart „Padel“ erscheint mit Niveau und neutralem Symbol', async () => {
    getProfile.mockResolvedValue({ ...lea, id: 'tom', displayName: 'Tom', sports: [{ sport: 'Padel' as Sport, level: 'Profi' }] });
    render(<PublicProfileView userId="tom" />);
    const item = (await screen.findByText('Padel')).closest('li') as HTMLElement;
    expect(within(item).getByText('Profi')).toBeTruthy();
    expect(item.querySelector('[data-sport-icon="neutral"]')).toBeTruthy();
  });

  it('F-03 AK12: das öffentliche Profil behält die Abschnitte „Sportarten“ und „Über mich“', async () => {
    getProfile.mockResolvedValue({ ...lea, id: 'tom', displayName: 'Tom' });
    render(<PublicProfileView userId="tom" />);
    expect(await screen.findByRole('heading', { level: 2, name: 'Sportarten' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Über mich' })).toBeTruthy();
  });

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
