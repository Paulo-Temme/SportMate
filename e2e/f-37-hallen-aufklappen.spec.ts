// Akzeptanztests F-37 AK2a–AK2h (Fassung 2): Hallen klappen in der Liste von Entdecken auf (Kalender sofort, Personen, Betreiberin, Link zur Anfrage), Bedienung per Maus, Karte und Tastatur.
// Testdaten (demo-venues.ts): "Halle Demo (Testdaten)" und "Sporthalle Nord (Testdaten)" von Nora, seit F-72 dazu die Halle des Hallenbetreibers;
// Nord: bis 16 Personen, Mo–Fr 17:00–22:00, Sa 10:00–14:00. Seit F-80 gibt es keine festen Buchungen mehr; belegte Zeiten legt der Test selbst an.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { createVenueRequestsInApp, demoVenueName, revealMap, switchPerson, tomorrowShortWeekday } from './support';

const nordName = 'Sporthalle Nord (Testdaten)';
const demoName = demoVenueName;

async function openVenues(page: Page): Promise<void> {
  await page.goto('/entdecken');
  await showVenueTab(page);
}

async function showVenueTab(page: Page): Promise<void> {
  await page.getByRole('tab', { name: 'Hallen' }).click();
  await expect(page.getByTestId('venue-count')).toHaveText('3');
}

// Der Marker trägt "Halle <Name>" als Beschriftung; die Zeile beginnt mit dem Namen der Halle.
function venueRow(page: Page, name: string): Locator {
  return page.getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}`) });
}

async function detailsOf(row: Locator, page: Page): Promise<Locator> {
  const id = await row.getAttribute('aria-controls');
  expect(id).toBeTruthy();
  return page.locator(`[id="${id}"]`);
}

test.describe('F-37 Hallen aufklappen', () => {
  test('F-37 AK2a: geschlossene Zeile zeigt nur Name, Straße und Preis "18 € / Std." ohne Sportarten', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await expect(row).toContainText('Nordstraße 5');
    await expect(row).toContainText('18 € / Std.');
    await expect(row).not.toContainText('Badminton');
    await expect(row).not.toContainText('Tischtennis');
    await expect(venueRow(page, demoName)).toContainText('25 € / Std.');
    await expect(venueRow(page, demoName)).not.toContainText('Volleyball');
  });

  test('F-37 AK2a: Klick klappt die Zeile auf und zeigt sofort den Belegungskalender, Personen und Betreiberin, keine Öffnungszeiten', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    const details = await detailsOf(row, page);
    await expect(details.getByRole('region', { name: 'Belegung' })).toBeVisible();
    await expect(details.getByText('Verfügbarkeit nicht garantiert – der Betreiber bestätigt')).toBeVisible();
    await expect(details).toContainText('bis 16 Personen');
    await expect(details).toContainText('Betrieben von Nora');
    await expect(details).not.toContainText('Mo 17:00–22:00');
    await expect(details).not.toContainText('Sa 10:00–14:00');
    await expect(details.getByRole('button', { name: /Freie Zeiten/ })).toHaveCount(0);
    await expect(page).toHaveURL(/\/entdecken(\?.*)?$/);
  });

  test('F-37 AK2a: der Kalender der offenen Zeile zeigt Frei und Belegt ohne Namen (Sicht für Gruppen, F-49)', async ({ page }) => {
    await createVenueRequestsInApp(page);
    await switchPerson(page, 'Lea');
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Entdecken' }).click();
    await showVenueTab(page);
    const row = venueRow(page, demoName);
    await row.click();
    const calendar = (await detailsOf(row, page)).getByRole('region', { name: 'Belegung' });
    await expect(calendar.getByRole('cell', { name: /\d\d:\d\d–\d\d:\d\d frei/ }).first()).toBeVisible();
    await expect(calendar.getByRole('cell', { name: `${tomorrowShortWeekday()} 18:00–19:00 belegt` })).toBeVisible();
    // Lea sieht ihre eigene Buchung als belegt, aber keine Namen anderer Gruppen.
    for (const hidden of ['Tom', 'Kim', 'Angefragt']) await expect(calendar).not.toContainText(hidden);
  });

  test('F-37 AK2b: erneuter Klick auf dieselbe Zeile klappt sie wieder zu', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await row.click();
    const details = await detailsOf(row, page);
    await expect(details).toBeVisible();
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await expect(details).toBeHidden();
    await expect(page.getByText('Betrieben von Nora')).toBeHidden();
  });

  test('F-37 AK2c: Klick auf eine andere Halle schließt die offene, erst der nächste Klick öffnet die andere', async ({ page }) => {
    await openVenues(page);
    const nord = venueRow(page, nordName);
    const demo = venueRow(page, demoName);
    await nord.click();
    await expect(nord).toHaveAttribute('aria-expanded', 'true');
    await demo.click();
    await expect(nord).toHaveAttribute('aria-expanded', 'false');
    await expect(demo).toHaveAttribute('aria-expanded', 'false');
    await demo.click();
    await expect(demo).toHaveAttribute('aria-expanded', 'true');
    await expect(nord).toHaveAttribute('aria-expanded', 'false');
  });

  test('F-37 AK2e: Klick auf die Kopfzeile schließt Zeile und Kalender, Klicks in der Zeile schließen nichts', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, demoName);
    await row.click();
    const details = await detailsOf(row, page);
    const calendar = details.getByRole('region', { name: 'Belegung' });
    const range = calendar.getByTestId('occupancy-range');
    const first = await range.textContent();
    await calendar.getByRole('button', { name: 'Nächste 7 Tage' }).click();
    await expect(range).not.toHaveText(first ?? '');
    await details.getByText('Betrieben von Nora').click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await expect(calendar).toBeVisible();
    await page.getByTestId('venue-count').click();
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await expect(details).toBeHidden();
    await expect(calendar).toBeHidden();
  });

  test('F-37 AK2e: Klick auf die Karte (Zentrieren-Knopf) schließt die offene Zeile', async ({ page, isMobile }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await revealMap(page, isMobile);
    await page.getByRole('button', { name: 'Auf Flensburg zentrieren' }).click();
    await expect(venueRow(page, nordName)).toHaveAttribute('aria-expanded', 'false');
  });

  test('F-37 AK2f: Klick auf den Hallen-Marker klappt die Zeile auf, scrollt sie ins Bild und schließt sie beim zweiten Klick', async ({ page, isMobile }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await revealMap(page, isMobile);
    const marker = page.locator('[data-testid="map-venue"][data-venue-id="demo-halle-nord"]');
    await marker.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await expect(row).toBeInViewport();
    await expect(page).toHaveURL(/\/entdecken(\?.*)?$/);
    await marker.click();
    await expect(row).toHaveAttribute('aria-expanded', 'false');
  });

  test('F-37 AK2f: Klick auf den Marker einer anderen Halle schließt die offene Zeile (wie AK2c)', async ({ page, isMobile }) => {
    await openVenues(page);
    const nord = venueRow(page, nordName);
    await nord.click();
    await expect(nord).toHaveAttribute('aria-expanded', 'true');
    await revealMap(page, isMobile);
    await page.locator('[data-testid="map-venue"][data-venue-id="demo-halle"]').click();
    await expect(nord).toHaveAttribute('aria-expanded', 'false');
    await expect(venueRow(page, demoName)).toHaveAttribute('aria-expanded', 'false');
  });

  test('F-37 AK2g: in der offenen Zeile führt "Halle anfragen" zur Hallenseite mit dem Anfrageformular', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, nordName);
    await row.click();
    const details = await detailsOf(row, page);
    const link = details.getByRole('link', { name: 'Halle anfragen' });
    await expect(link).toHaveAttribute('href', '/hallen/demo-halle-nord');
    await link.click();
    await expect(page).toHaveURL(/\/hallen\/demo-halle-nord$/);
    await expect(page.getByRole('heading', { level: 1, name: nordName })).toBeVisible();
  });

  test('F-37 AK2h: Tab erreicht die Zeile, Enter klappt sie auf, Escape klappt sie zu', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, demoName);
    for (let presses = 0; presses < 60; presses += 1) {
      if (await row.evaluate((node) => node === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(row).toBeFocused();
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Enter');
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await expect(page).toHaveURL(/\/entdecken(\?.*)?$/);
    await page.keyboard.press('Escape');
    await expect(row).toHaveAttribute('aria-expanded', 'false');
  });

  test('F-37 AK2h (BUG-05): Escape aus der aufgeklappten Zeile setzt den Fokus auf die Zeilen-Schaltfläche', async ({ page }) => {
    await openVenues(page);
    const row = venueRow(page, demoName);
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    const link = (await detailsOf(row, page)).getByRole('link', { name: 'Halle anfragen' });
    for (let presses = 0; presses < 60; presses += 1) {
      if (await link.evaluate((node) => node === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(link).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await expect(row).toBeFocused();
  });
});
