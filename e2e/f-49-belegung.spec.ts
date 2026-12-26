// Akzeptanztests F-49: Belegungsraster der Testhalle aus Sicht einer Gruppe und der Betreiberin, Blättern, schmaler Bildschirm.
// Seit F-80 selbst angelegt (morgen): Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21; die Tests wechseln nur über die App.
// Oberflächenvertrag (Fassung 2, für den coder): Im Bereich "Belegung" (region) steht eine <table> (role table) mit Zeilenköpfen
// für die Tage (th scope=row) und Spaltenköpfen für die Stunden. Jede Stundenzelle ist ein <td> (role cell), dessen zugänglicher Name
// der Zellbeschriftung `cell.label` entspricht (z. B. "Di 18:00–19:00 belegt"). Die Legende (data-testid="occupancy-legend") nennt
// "Frei", "Belegt", "Geschlossen", für die Betreiberin zusätzlich "Angefragt", "Bestätigt". Der Rahmen um das Raster (ohne eigenes
// Scrollen, F-39 AK1) trägt data-testid="occupancy-frame". Der Zeitraum steht weiter in data-testid="occupancy-range".
// Liste der Betreiberin (AK11, Fassung 2 nach Review): Im Bereich "Belegung" (region) steht unter dem Raster nur in der Betreibersicht ein Bereich mit
// data-testid="operator-entries" und der sichtbaren Überschrift (heading) "Anfragen und Buchungen in diesen 7 Tagen". Jeder
// Eintrag ist ein listitem mit sichtbarem Text, z. B. "Di, 08.12. 20:00–22:00 angefragt · Tom · 6 Personen · Volleyball".
// Gruppen und Gäste sehen weder den Bereich noch die Überschrift.
// "Keine Öffnungszeiten in diesen 7 Tagen" (AK9) ist per E2E nicht erreichbar: beide Demohallen sind täglich geöffnet (Halle Demo
// 08–22 Uhr, Nord Mo–Sa), Blättern ändert das nicht. Der Fall ist im Unit-Test `F-49 AK8` (`empty`) abgedeckt.
import { expect, test, type Page } from '@playwright/test';
import { createVenueRequestsInApp, demoVenueName, openVenueInApp, switchPerson, tomorrowShortWeekday } from './support';

async function openCalendar(page: Page) {
  await page.goto('/hallen/demo-halle');
  const calendar = page.getByRole('region', { name: 'Belegung' });
  await expect(calendar.getByRole('table')).toBeVisible();
  return calendar;
}

/** Legt die Anfragen selbst an, wechselt zu `name` und öffnet die Hallenseite über die App (ohne Neuladen). */
async function openSeededCalendarAs(page: Page, name: string) {
  await createVenueRequestsInApp(page);
  await switchPerson(page, name);
  await openVenueInApp(page, demoVenueName);
  const calendar = page.getByRole('region', { name: 'Belegung' });
  await expect(calendar.getByRole('table')).toBeVisible();
  return calendar;
}

test.describe('F-49 Belegungskalender', () => {
  test('F-49 AK5: Lea sieht "belegt", aber keine Namen anderer Gruppen', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Lea');
    await expect(calendar.getByRole('cell', { name: `${tomorrowShortWeekday()} 18:00–19:00 belegt` })).toBeVisible();
    await expect(calendar).not.toContainText('Tom');
    await expect(calendar).not.toContainText('Angefragt');
    await expect(calendar.getByRole('cell', { name: /angefragt/ })).toHaveCount(0);
  });

  test('F-49 AK5: Nora sieht "angefragt" und "bestätigt" mit verantwortlicher Person', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Nora');
    const weekday = tomorrowShortWeekday();
    await expect(calendar.getByRole('cell', { name: `${weekday} 18:00–19:00 bestätigt · Lea · 8 Personen` })).toBeVisible();
    await expect(calendar.getByRole('cell', { name: /angefragt · .*Tom · 6 Personen/ }).first()).toBeVisible();
  });

  test('F-49 AK5: blättert um 7 Tage vor und zurück', async ({ page }) => {
    const calendar = await openCalendar(page);
    const range = calendar.getByTestId('occupancy-range');
    const first = await range.textContent();
    await calendar.getByRole('button', { name: 'Nächste 7 Tage' }).click();
    await expect(range).not.toHaveText(first ?? '');
    await calendar.getByRole('button', { name: 'Vorherige 7 Tage' }).click();
    await expect(range).toHaveText(first ?? '');
  });

  test('BUG-06: per Tastatur zurück zur ersten Woche bleibt der Fokus auf einem bedienbaren Knopf', async ({ page }) => {
    const calendar = await openCalendar(page);
    const next = calendar.getByRole('button', { name: 'Nächste 7 Tage' });
    const previous = calendar.getByRole('button', { name: 'Vorherige 7 Tage' });
    await next.press('Enter');
    await expect(previous).toBeEnabled();
    await previous.press('Enter');
    await expect(previous).toBeDisabled();
    await expect(next).toBeFocused();
  });

  test('F-49 AK9: Lea sieht Raster mit 7 Tageszeilen, Legende ohne Angefragt und keine Namen', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Lea');
    const table = calendar.getByRole('table');
    await expect(table.getByRole('rowheader')).toHaveCount(7);
    await expect(table.getByRole('columnheader').first()).toBeVisible();
    const legend = calendar.getByTestId('occupancy-legend');
    for (const text of ['Frei', 'Belegt', 'Geschlossen']) await expect(legend).toContainText(text);
    for (const hidden of ['Angefragt', 'Bestätigt']) await expect(legend).not.toContainText(hidden);
    await expect(table.getByRole('cell', { name: `${tomorrowShortWeekday()} 18:00–19:00 belegt` })).toBeVisible();
    await expect(calendar).not.toContainText('Tom');
    await expect(calendar).not.toContainText('Angefragt');
  });

  test('F-49 AK9: Nora sieht in der Legende zusätzlich Angefragt und Bestätigt und eine Zelle "angefragt" mit Tom', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Nora');
    const legend = calendar.getByTestId('occupancy-legend');
    for (const text of ['Frei', 'Belegt', 'Geschlossen', 'Angefragt', 'Bestätigt']) await expect(legend).toContainText(text);
    await expect(calendar.getByRole('table').getByRole('rowheader')).toHaveCount(7);
    await expect(calendar.getByRole('cell', { name: /angefragt/ }).filter({ hasText: 'Tom' }).first()).toBeVisible();
  });

  test('F-49 AK9: nach "Nächste 7 Tage" zeigt das Raster wieder 7 Tageszeilen', async ({ page }) => {
    const calendar = await openCalendar(page);
    await calendar.getByRole('button', { name: 'Nächste 7 Tage' }).click();
    await expect(calendar.getByRole('table').getByRole('rowheader')).toHaveCount(7);
  });

  test('F-49 AK10 (geändert durch F-39 AK1): bei 360 px passt das ganze Raster ohne inneres Scrollen, die Seite scrollt nicht seitlich', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const calendar = await openCalendar(page);
    const pageFits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    expect(pageFits).toBe(true);
    const frame = calendar.getByTestId('occupancy-frame');
    const overflows = await frame.evaluate((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1);
    expect(overflows).toBe(false);
    const frameBounds = await frame.boundingBox();
    const lastHour = await calendar.getByRole('columnheader').last().boundingBox();
    expect(frameBounds).not.toBeNull();
    expect(lastHour).not.toBeNull();
    if (!frameBounds || !lastHour) return;
    expect(lastHour.x + lastHour.width).toBeLessThanOrEqual(frameBounds.x + frameBounds.width + 1);
  });

  test('F-49 AK11: Nora sieht unter dem Raster die sichtbare Liste mit dem Eintrag "angefragt · Tom"', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Nora');
    const entries = calendar.getByTestId('operator-entries');
    await expect(entries).toBeVisible();
    await expect(calendar.getByRole('heading', { name: 'Anfragen und Buchungen in diesen 7 Tagen' })).toBeVisible();
    await expect(entries.getByRole('listitem').filter({ hasText: 'angefragt · Tom' }).first()).toBeVisible();
    await expect(entries.getByRole('listitem').filter({ hasText: 'bestätigt · Lea' }).first()).toBeVisible();
  });

  test('F-49 AK11: Lea sieht die Liste der Anfragen nicht', async ({ page }) => {
    const calendar = await openSeededCalendarAs(page, 'Lea');
    await expect(calendar.getByTestId('operator-entries')).toHaveCount(0);
    await expect(calendar.getByRole('heading', { name: 'Anfragen und Buchungen in diesen 7 Tagen' })).toHaveCount(0);
    await expect(calendar).not.toContainText('angefragt · Tom');
  });
});
