// Akzeptanztests F-39 Fassung 2: kompakte Anfrageseite mit „Auf einen Blick“, Regeln als Liste und Kartenausschnitt „Lage der Halle“.
// Im E2E-Modus (NEXT_PUBLIC_MAP_MODE=offline) rendert keine MapLibre-Karte, sondern die Ersatzfläche „Karte offline“.
import { expect, test, type Page } from '@playwright/test';
import { signInAsDemo } from './support';

const venueUrl = '/hallen/demo-halle';
const equipment = ['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen'];

async function openVenue(page: Page) {
  await page.goto(venueUrl);
  await expect(page.getByRole('heading', { level: 1, name: 'Halle Demo (Testdaten)' })).toBeVisible();
}

function locationArea(page: Page) {
  return page.getByRole('complementary', { name: 'Lage der Halle' });
}

async function hasHorizontalScroll(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
}

test.describe('F-39 Anfrageseite kompakt', () => {
  test('F-39 AK7: „Auf einen Blick“ steht nach dem Kopf mit fünf Ausstattungspunkten und zwei Regelpunkten, vor Belegung und Anfrage', async ({ page }) => {
    await openVenue(page);
    const overview = page.getByRole('heading', { level: 2, name: 'Auf einen Blick' });
    await expect(overview).toBeVisible();
    const section = page.locator('section').filter({ has: overview });
    await expect(section.getByRole('heading', { level: 3, name: 'Ausstattung' })).toBeVisible();
    await expect(section.getByRole('heading', { level: 3, name: 'Hallenregeln' })).toBeVisible();
    const items = section.getByRole('list', { name: 'Ausstattung' }).getByRole('listitem');
    await expect(items).toHaveText(equipment);
    const rules = section.getByRole('list', { name: 'Hallenregeln' }).getByRole('listitem');
    await expect(rules).toHaveText(['Nur Hallenschuhe mit heller Sohle.', 'Halle nach der Nutzung besenrein verlassen. (Testdaten)']);

    const y = async (name: string, level: 1 | 2) => (await page.getByRole('heading', { level, name, exact: true }).boundingBox())?.y ?? NaN;
    const order = [await y('Halle Demo (Testdaten)', 1), await y('Auf einen Blick', 2), await y('Belegung', 2), await y('Halle anfragen', 2)];
    expect(order.every((value) => !Number.isNaN(value))).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  test('F-39 AK8: Gäste sehen über dem Knopf die Stornobedingungen und den Verweis auf „Auf einen Blick“, die Regeln nur einmal', async ({ page }) => {
    await openVenue(page);
    await expect(page.getByText('Kostenlos stornierbar bis 48 Stunden vor Beginn, danach 50 % des Richtpreises. (Testdaten)')).toBeVisible();
    await expect(page.getByText('Die Hallenregeln stehen oben unter „Auf einen Blick“.', { exact: true })).toBeVisible();
    await expect(page.getByText('Nur Hallenschuhe mit heller Sohle.')).toHaveCount(1);
  });

  test('F-39 AK8: angemeldet zeigt der Kasten über „Anfrage senden“ den Verweis, das Häkchen heißt unverändert', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await openVenue(page);
    const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Anfrage senden' }) });
    await expect(form.getByText('Kostenlos stornierbar bis 48 Stunden vor Beginn, danach 50 % des Richtpreises. (Testdaten)')).toBeVisible();
    await expect(form.getByText('Die Hallenregeln stehen oben unter „Auf einen Blick“.', { exact: true })).toBeVisible();
    await expect(form.getByText('Nur Hallenschuhe mit heller Sohle.')).toHaveCount(0);
    await expect(form.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' })).toBeVisible();
  });

  test('F-39 AK9: „Lage der Halle“ hat genau eine Nadel der Halle, die Adresse und die Ersatzfläche „Karte offline“ (Adresse am Rechner)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openVenue(page);
    const area = locationArea(page);
    await expect(area).toBeVisible();
    const pins = area.getByTestId('map-venue');
    await expect(pins).toHaveCount(1);
    await expect(pins).toHaveAttribute('data-venue-id', 'demo-halle');
    await expect(area.getByLabel('Halle Halle Demo (Testdaten)')).toHaveCount(1);
    await expect(area.getByText('Teststraße 1, 24937 Flensburg (Testdaten)')).toBeVisible();
    await expect(area.getByText('Karte offline')).toBeVisible();
    const areaBox = await area.boundingBox();
    const pinBox = await pins.boundingBox();
    expect(areaBox && pinBox && pinBox.x >= areaBox.x && pinBox.x + pinBox.width <= areaBox.x + areaBox.width).toBe(true);
  });

  test('F-39 AK9: der Kartenausschnitt nimmt keinen Tastaturfokus', async ({ page }) => {
    await openVenue(page);
    const focusable = await locationArea(page).evaluate((node) => node.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])').length);
    expect(focusable).toBe(0);
  });

  test('F-39 AK10: auf dem Rechner steht „Lage der Halle“ rechts neben dem Inhalt und bleibt beim Scrollen zu „Halle anfragen“ sichtbar', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openVenue(page);
    const area = locationArea(page);
    const title = await page.getByRole('heading', { level: 1, name: 'Halle Demo (Testdaten)' }).boundingBox();
    const before = await area.boundingBox();
    expect(title && before && before.x >= title.x + title.width).toBe(true);

    await page.getByRole('heading', { level: 2, name: 'Halle anfragen' }).scrollIntoViewIfNeeded();
    const after = await area.boundingBox();
    expect(after).not.toBeNull();
    if (after) {
      expect(after.y).toBeGreaterThanOrEqual(0);
      expect(after.y + after.height).toBeLessThanOrEqual(800);
      expect(after.x).toBeGreaterThanOrEqual(0);
      expect(after.x + after.width).toBeLessThanOrEqual(1280);
    }
  });

  for (const width of [360, 390]) {
    test(`F-39 AK11: auf dem Handy (${width} px) liegt „Lage der Halle“ über der Überschrift, ist höchstens 180 px hoch, ohne horizontale Scrollleiste`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await openVenue(page);
      const area = await locationArea(page).boundingBox();
      const title = await page.getByRole('heading', { level: 1, name: 'Halle Demo (Testdaten)' }).boundingBox();
      expect(area && title && area.y + area.height <= title.y).toBe(true);
      expect(area && area.height <= 180).toBe(true);
      expect(await hasHorizontalScroll(page)).toBe(false);
    });
  }
});
