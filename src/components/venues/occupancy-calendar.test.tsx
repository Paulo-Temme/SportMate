// @vitest-environment jsdom
// Komponententest des Belegungsrasters: Halle ohne Öffnungszeiten zeigt den Hinweistext statt der Tabelle (F-49 AK8/AK9, REV-08);
// Layout der Kopfzeile, des Rahmens und des Hinweises (F-39 Änderung, Issue #42).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VenueRepository } from '@/lib/data/venue-repository';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { OccupancyCalendar } from './occupancy-calendar';

const venues: Pick<VenueRepository, 'listOccupancy'> = { listOccupancy: () => Promise.resolve([]) };

// Nur der Datenzugriff wird ersetzt: `useVenueQuery` liest `venues`, `dataVersion` und `user` aus den App-Diensten.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({ venues, dataVersion: 0, user: null }),
}));

afterEach(cleanup);

function buildVenue(openingHours: Venue['openingHours']): Venue {
  return {
    id: 'halle-ohne-zeiten',
    operatorId: '',
    operatorName: 'Nora',
    isDemo: true,
    isViewerOperator: false,
    name: 'Halle ohne Zeiten (Testdaten)',
    address: 'Teststraße 1, 10115 Berlin',
    latitude: 52.5,
    longitude: 13.4,
    sports: ['Volleyball'],
    equipment: [],
    capacity: 12,
    pricePerHourCents: 0,
    cancellationTerms: '',
    houseRules: '',
    openingHours,
  };
}

describe('OccupancyCalendar', () => {
  it('F-49 AK9: eine Halle ohne Öffnungszeiten zeigt "Keine Öffnungszeiten in diesen 7 Tagen" und keine Tabelle', async () => {
    render(<OccupancyCalendar venue={buildVenue([])} />);
    expect(await screen.findByText('Keine Öffnungszeiten in diesen 7 Tagen')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('F-49 AK9: eine Halle mit Öffnungszeiten zeigt die Tabelle mit 7 Tageszeilen und nicht den Hinweistext', async () => {
    render(<OccupancyCalendar venue={buildVenue(weekdays.map((weekday) => ({ weekday, opensAt: '16:00', closesAt: '22:00' })))} />);
    expect(await screen.findByRole('table')).toBeTruthy();
    expect(screen.getAllByRole('rowheader')).toHaveLength(7);
    expect(screen.queryByText('Keine Öffnungszeiten in diesen 7 Tagen')).toBeNull();
  });
});

// F-39 Änderung (Issue #42): Kalender ohne inneres Scrollen, Hinweis bündig links, Legende rechts in der Kopfzeile.
// Die Gestaltung steht im CSS-Modul; jsdom berechnet kein Layout, deshalb prüft der Test die Regeln im Modul selbst.
const calendarCss = readFileSync(join(process.cwd(), 'src/components/venues/occupancy-calendar.module.css'), 'utf8');

function cssRule(selector: string): string {
  const match = new RegExp(`(^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`).exec(calendarCss);
  return match ? match[2] : '';
}

const openVenue = buildVenue(weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })));

describe('OccupancyCalendar Layout (F-39 Änderung)', () => {
  it('F-39 AK1: das Raster steht in einem Rahmen ohne eigenes Scrollen (kein Fokus, kein „seitlich scrollbar“)', async () => {
    render(<OccupancyCalendar venue={openVenue} />);
    const table = await screen.findByRole('table');
    const frame = screen.getByTestId('occupancy-frame');
    expect(frame.contains(table)).toBe(true);
    expect(frame.hasAttribute('tabindex')).toBe(false);
    expect(screen.queryByRole('group', { name: /scrollbar/ })).toBeNull();
    expect(screen.queryByTestId('occupancy-scroll')).toBeNull();
  });

  it('F-39 AK1: Rahmen und Panel haben weder feste Höhe noch overflow, die Tabelle füllt die Breite mit festem Spaltenraster', () => {
    for (const selector of ['.frame', '.panel', '.calendar']) {
      const rule = cssRule(selector);
      expect(rule, selector).not.toMatch(/overflow/);
      expect(rule, selector).not.toMatch(/(^|[^-])height\s*:/);
    }
    expect(cssRule('.table')).toMatch(/width:\s*100%/);
    expect(cssRule('.table')).toMatch(/table-layout:\s*fixed/);
    expect(cssRule('.hourHeader')).not.toMatch(/min-width/);
    expect(cssRule('.cell')).not.toMatch(/min-width/);
  });

  it('F-39 AK2: der Hinweis zur Verfügbarkeit ist schlichter Text ohne Rahmen und Innenabstand (bündig links)', () => {
    render(<OccupancyCalendar venue={openVenue} />);
    const notice = screen.getByText('Verfügbarkeit nicht garantiert – der Betreiber bestätigt');
    expect(notice.parentElement).toBe(screen.getByRole('region', { name: 'Belegung' }));
    expect(cssRule('.notice')).not.toMatch(/padding|border|margin/);
    expect(cssRule('.title')).not.toMatch(/padding|margin|text-align/);
  });

  it('F-39 AK3: die Legende steht in derselben Kopfzeile wie „Belegung“, danach; das Blättern steht nicht in der Kopfzeile', () => {
    render(<OccupancyCalendar venue={openVenue} />);
    const heading = screen.getByRole('heading', { name: 'Belegung', level: 2 });
    const legend = screen.getByTestId('occupancy-legend');
    const headerRow = heading.parentElement;
    expect(headerRow).not.toBeNull();
    expect(legend.parentElement).toBe(headerRow);
    expect(heading.compareDocumentPosition(legend) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(headerRow?.contains(screen.getByRole('button', { name: 'Nächste 7 Tage' }))).toBe(false);
    expect(cssRule('.header')).toMatch(/justify-content:\s*space-between/);
    expect(cssRule('.legend')).toMatch(/justify-content:\s*flex-end/);
  });
});

// BUG-06 (Issue #19): Der Knopf „Vorherige 7 Tage“ wird auf der ersten Woche gesperrt; der Fokus darf dabei nicht auf body fallen.
describe('OccupancyCalendar Fokus beim Blättern (BUG-06)', () => {
  it('BUG-06: zurück zur ersten Woche per Tastatur setzt den Fokus auf „Nächste 7 Tage“', async () => {
    render(<OccupancyCalendar venue={openVenue} />);
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Nächste 7 Tage' });
    const previous = screen.getByRole<HTMLButtonElement>('button', { name: 'Vorherige 7 Tage' });
    fireEvent.click(next);
    previous.focus();
    fireEvent.click(previous);
    expect(previous.disabled).toBe(true);
    expect(document.activeElement).toBe(next);
    await screen.findByRole('table');
  });

  it('BUG-06: der Fokus bleibt auf „Vorherige 7 Tage“, solange die erste Woche nicht erreicht ist', async () => {
    render(<OccupancyCalendar venue={openVenue} />);
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Nächste 7 Tage' });
    const previous = screen.getByRole<HTMLButtonElement>('button', { name: 'Vorherige 7 Tage' });
    fireEvent.click(next);
    fireEvent.click(next);
    previous.focus();
    fireEvent.click(previous);
    expect(previous.disabled).toBe(false);
    expect(document.activeElement).toBe(previous);
    await screen.findByRole('table');
  });

  it('BUG-06: weder das erste Rendern noch Zurückblättern ohne Fokus auf dem Knopf verschiebt den Fokus', async () => {
    render(<OccupancyCalendar venue={openVenue} />);
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(screen.getByRole('button', { name: 'Nächste 7 Tage' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorherige 7 Tage' }));
    expect(document.activeElement).toBe(document.body);
    await screen.findByRole('table');
  });
});
