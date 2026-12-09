// @vitest-environment jsdom
// Komponententests der Startseite: Hero mit Sportzeile, Laufband, Scroll-Story, Abschluss, Vorschau echter Treffen, Zustände (F-31).
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildViewerEvent, componentTestNow } from '@/components/test-support/sample-viewer-event';
import { sports, type SportEvent } from '@/lib/events/event-model';
import { LandingView, type LandingViewProps } from './landing-view';

afterEach(cleanup);

const guest: LandingViewProps['viewer'] = { ready: true, displayName: null };

function renderLanding(overrides: Partial<LandingViewProps> = {}) {
  const props: LandingViewProps = {
    preview: { status: 'ready', events: [] },
    viewer: guest,
    now: componentTestNow,
    ...overrides,
  };
  return render(<LandingView {...props} />);
}

const upcoming: SportEvent[] = [
  buildViewerEvent({
    id: 'demo-volleyball-hafen',
    title: 'Volleyball an der Hafenspitze',
    meetingPoint: 'Flensburg, Hafenspitze (Beispiel)',
    latitude: 54.78783,
    longitude: 9.43715,
  }),
  buildViewerEvent({ id: 'demo-basketball-exe', title: 'Basketball auf dem Exe', sport: 'Basketball', latitude: 54.77952, longitude: 9.42606 }),
  buildViewerEvent({ id: 'demo-lauf-solitude', title: 'Strandlauf Solitüde', sport: 'Laufen', latitude: 54.82271, longitude: 9.4896 }),
];

const sportLines = ['Zusammen auf den Platz.', 'Ein Team. Viele gute Bälle.', 'Zeit für ein paar Körbe.', 'Einfach den Ball ins Spiel bringen.'];

function hero() {
  return screen.getByRole('region', { name: /Die Stadt ist das Spielfeld/ });
}

describe('LandingView', () => {
  it('F-31 AK1: Hero zeigt Hauptüberschrift und eine Sportzeile aus dem Wechsel, ohne weiteren Absatz', () => {
    renderLanding();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Die Stadt ist das Spielfeld.');
    const line = screen.getByTestId('hero-sport-line');
    expect(sportLines).toContain(line.textContent);
    expect(hero().querySelectorAll('p')).toHaveLength(1);
  });

  it('F-31 AK1: Hero bietet die Einstiege "Treffen entdecken" (nach /entdecken) und "Treffen erstellen" (nach /erstellen)', () => {
    renderLanding();
    expect(within(hero()).getByRole('link', { name: 'Treffen entdecken' }).getAttribute('href')).toBe('/entdecken');
    expect(within(hero()).getByRole('link', { name: 'Treffen erstellen' }).getAttribute('href')).toBe('/erstellen');
  });

  it('F-31 AK1: kein "Flensburg" im Text der Startseite, auch nicht über die Treffen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    expect(document.body.textContent).not.toMatch(/Flensburg/);
  });

  it('F-31 AK1: Laufband zeigt die nächsten Treffen mit Emoji, Tag und Uhrzeit, Titel und freien Plätzen, je mit Link', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const ticker = screen.getByRole('region', { name: 'Nächste Treffen' });
    const links = within(ticker).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/treffen/demo-volleyball-hafen',
      '/treffen/demo-basketball-exe',
      '/treffen/demo-lauf-solitude',
    ]);
    expect(links[0].textContent).toMatch(/🏐/);
    expect(links[0].textContent).toMatch(/Morgen 18:00/);
    expect(links[0].textContent).toMatch(/Volleyball an der Hafenspitze/);
    expect(links[0].textContent).toMatch(/5 Plätze frei/);
    expect(links[1].textContent).toMatch(/🏀/);
  });

  it('F-31 AK1: Laufband enthält den Inhalt doppelt, die zweite Kopie ist für Screenreader und Tastatur verborgen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const ticker = screen.getByRole('region', { name: 'Nächste Treffen' });
    const hiddenCopy = ticker.querySelector('ul[aria-hidden="true"]');
    expect(hiddenCopy).not.toBeNull();
    const hiddenLinks = Array.from(hiddenCopy?.querySelectorAll('a') ?? []);
    expect(hiddenLinks).toHaveLength(3);
    for (const link of hiddenLinks) expect(link.getAttribute('tabindex')).toBe('-1');
    expect(ticker.querySelectorAll('a')).toHaveLength(6);
  });

  it('F-31 AK1: ohne kommende Treffen, beim Laden und bei Fehlern gibt es kein Laufband', () => {
    for (const preview of [
      { status: 'ready' as const, events: [] },
      { status: 'loading' as const, events: [] },
      { status: 'error' as const, events: [] },
    ]) {
      renderLanding({ preview });
      expect(screen.queryByRole('region', { name: 'Nächste Treffen' })).toBeNull();
      cleanup();
    }
  });

  it('F-31 AK2: Scroll-Story "Wählen. Finden. Mitspielen." mit drei Schritten in Reihenfolge und den Ankern der Navigation', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const story = screen.getByRole('region', { name: 'Wählen. Finden. Mitspielen.' });
    expect(story.id).toBe('so-funktionierts');
    const steps = within(story).getAllByRole('heading', { level: 3 });
    expect(steps.map((step) => step.textContent)).toEqual(['Sport wählen', 'Treffen finden', 'Mitspielen']);
    expect(steps[0].closest('li')?.id).toBe('sportarten');
  });

  it('F-31 AK2: Schritt 1 führt je Sportart nach Entdecken mit dieser Sportart', () => {
    renderLanding();
    const firstStep = document.getElementById('sportarten') as HTMLElement;
    for (const sport of sports) {
      expect(within(firstStep).getByRole('link', { name: new RegExp(sport) }).getAttribute('href')).toBe(`/entdecken?sport=${encodeURIComponent(sport)}`);
    }
  });

  it('F-31 AK2: Schritt 1 zeigt Entdecken wie in der App mit gewählter Sportart und deren Treffen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const appScreen = screen.getAllByTestId('story-screen-1')[0];
    expect(appScreen.querySelector('[role="search"]')).not.toBeNull();
    const pressed = [...appScreen.querySelectorAll('button[aria-pressed="true"]')].map((chip) => chip.textContent);
    expect(pressed).toEqual(['Volleyball']);
    expect(appScreen.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('Treffen');
    const cards = [...appScreen.querySelectorAll('[data-testid="story-event-card"]')].map((card) => card.getAttribute('data-event-id'));
    expect(cards).toEqual(['demo-volleyball-hafen']);
  });

  it('F-31 AK2: Schritt 2 zeigt das nächste echte Treffen als Treffen-Karte der App mit Uhrzeit und freien Plätzen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const secondStep = screen.getByRole('heading', { name: 'Treffen finden' }).closest('li') as HTMLElement;
    const card = within(secondStep).getByTestId('story-event-card');
    expect(card.getAttribute('data-selected')).toBe('true');
    expect(card.textContent).toMatch(/Volleyball an der Hafenspitze/);
    expect(card.textContent).toMatch(/18:00/);
    expect(card.textContent).toMatch(/Morgen/);
    expect(card.textContent).toMatch(/5 von 10 Plätzen frei/);
  });

  it('F-31 AK2: Schritt 3 zeigt dasselbe Treffen wie die Detailansicht nach der Zusage', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const appScreen = screen.getByTestId('story-screen-3');
    expect(appScreen.textContent).toMatch(/Volleyball an der Hafenspitze/);
    expect(appScreen.textContent).toMatch(/Du bist dabei/);
    expect(appScreen.textContent).toMatch(/Findet statt/);
    expect(appScreen.textContent).toMatch(/6\/10 dabei/);
  });

  it('F-31 AK2: der Inhalt der Bildschirme ist nicht bedienbar', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const screens = screen.getAllByTestId(/^story-screen-/);
    expect(screens.length).toBeGreaterThanOrEqual(4);
    for (const appScreen of screens) {
      expect(appScreen.querySelector(':scope > [inert]')).not.toBeNull();
      expect(appScreen.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('F-31 AK2: ohne kommende Treffen zeigt Schritt 2 eine neutrale Karte ohne erfundene Zahlen', () => {
    renderLanding({ preview: { status: 'ready', events: [] } });
    const secondStep = screen.getByRole('heading', { name: 'Treffen finden' }).closest('li') as HTMLElement;
    const screenText = within(secondStep).getByTestId('story-screen-2').textContent ?? '';
    expect(screenText).toMatch(/Dein nächstes Treffen/);
    expect(screenText).not.toMatch(/\d/);
  });

  it('F-31 AK2: das Handy zeigt den Schritt, der gerade im Bild ist, und hebt ihn hervor', () => {
    const callbacks: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          callbacks.push(callback);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const phone = screen.getByTestId('story-phone');
    expect(phone.getAttribute('data-step')).toBe('1');
    const thirdStep = screen.getByRole('heading', { name: 'Mitspielen' }).closest('li') as HTMLElement;
    const entry = { isIntersecting: true, target: thirdStep } as unknown as IntersectionObserverEntry;
    act(() => {
      for (const callback of callbacks) callback([entry], {} as IntersectionObserver);
    });
    expect(phone.getAttribute('data-step')).toBe('3');
    expect(phone.textContent).toMatch(/Du bist dabei/);
    expect(phone.textContent).toMatch(/Findet statt/);
    expect(thirdStep.getAttribute('aria-current')).toBe('step');
    expect(screen.getByRole('heading', { name: 'Sport wählen' }).closest('li')?.getAttribute('aria-current')).toBeNull();
    vi.unstubAllGlobals();
  });

  it('F-31 AK4: ohne Beobachter (kein JS) ist nichts ausgeblendet oder abgeschwächt', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const story = screen.getByRole('region', { name: 'Wählen. Finden. Mitspielen.' });
    expect(story.querySelector('[data-reveal]')).toBeNull();
    expect(story.hasAttribute('data-tracking')).toBe(false);
  });

  it('F-31 AK5: Abschluss "Die Stadt wartet." führt nach /entdecken und /erstellen', () => {
    renderLanding();
    const section = screen.getByRole('region', { name: 'Die Stadt wartet.' });
    expect(within(section).getByRole('link', { name: 'Treffen entdecken' }).getAttribute('href')).toBe('/entdecken');
    expect(within(section).getByRole('link', { name: 'Treffen erstellen' }).getAttribute('href')).toBe('/erstellen');
  });

  it('F-31 AK8: Fußzeile nennt Hochschulprojekt, Kartendaten-Lizenz und fiktive Demo-Daten', () => {
    renderLanding();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(/Hochschulprojekt WS 2026\/27/)).toBeTruthy();
    expect(within(footer).getByRole('link', { name: /OpenStreetMap/ }).getAttribute('href')).toBe('https://www.openstreetmap.org/copyright');
    expect(within(footer).getByRole('link', { name: /OpenFreeMap/ })).toBeTruthy();
    expect(within(footer).getByText(/fiktiv/)).toBeTruthy();
  });

  it('F-31 AK4: Vorschau zeigt kommende Treffen als Marker, die zu den Details führen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const markers = screen.getAllByTestId('preview-marker');
    expect(markers).toHaveLength(3);
    expect(markers[0].getAttribute('href')).toBe('/treffen/demo-volleyball-hafen');
    expect(markers[0].getAttribute('aria-label')).toMatch(/Volleyball an der Hafenspitze, Morgen 18:00 Uhr/);
  });

  it('F-31 AK4: eine einzige Treffen-Karte nennt Titel, Uhrzeit und freie Plätze und führt zum Treffen', () => {
    renderLanding({ preview: { status: 'ready', events: upcoming } });
    const caption = screen.getByTestId('preview-caption');
    expect(caption.textContent).toMatch(/Volleyball an der Hafenspitze/);
    expect(caption.textContent).toMatch(/Morgen, 18:00/);
    expect(caption.textContent).toMatch(/5 von 10 Plätzen frei/);
    expect(within(caption).getByRole('link').getAttribute('href')).toBe('/treffen/demo-volleyball-hafen');
  });

  it('F-31 AK5: ohne kommende Treffen zeigt die Vorschau einen ehrlichen Leerzustand und keine Marker', () => {
    renderLanding({ preview: { status: 'ready', events: [] } });
    expect(screen.queryAllByTestId('preview-marker')).toHaveLength(0);
    expect(screen.getByTestId('preview-caption').textContent).toMatch(/Gerade ist kein Treffen geplant/);
    expect(within(hero()).getByRole('link', { name: 'Treffen entdecken' })).toBeTruthy();
    expect(within(hero()).getByRole('link', { name: 'Treffen erstellen' })).toBeTruthy();
  });

  it('F-31 AK5: Ladefehler wird verständlich gemeldet', () => {
    renderLanding({ preview: { status: 'error', events: [] } });
    expect(screen.queryAllByTestId('preview-marker')).toHaveLength(0);
    expect(screen.getByTestId('preview-caption').textContent).toMatch(/konnten gerade nicht geladen werden/);
  });

  it('F-31 AK7: Kopf zeigt Gästen "Anmelden", angemeldeten Personen "Profil"', () => {
    renderLanding();
    expect(screen.getByRole('link', { name: 'Anmelden' }).getAttribute('href')).toBe('/anmelden');
    cleanup();
    renderLanding({ viewer: { ready: true, displayName: 'Lea' } });
    expect(screen.queryByRole('link', { name: 'Anmelden' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Profil' }).getAttribute('href')).toBe('/profil');
  });

  it('F-31 AK7: Logo führt zur Startseite', () => {
    renderLanding();
    expect(screen.getAllByRole('link', { name: /SportMate, zur Startseite/ })[0].getAttribute('href')).toBe('/');
  });
});
