// Akzeptanztests F-52: Treffpunkt über PLZ und Ort suchen (Demo-Modus mit fester Beispielliste, nie eine echte Anfrage).
// AK2 (Verschieben nach dem Sprung) und AK6 (Dienst nicht erreichbar) sind hier nicht prüfbar, siehe specs/F-52/spec.md.
import { expect, test, type Page } from '@playwright/test';
import { signInAsDemo } from './support';

/** Fängt jede Anfrage an Nominatim ab, lässt sie scheitern und zählt sie. */
async function blockNominatim(page: Page): Promise<string[]> {
  const blocked: string[] = [];
  await page.route(/nominatim\.openstreetmap\.org/, (route) => {
    blocked.push(route.request().url());
    return route.abort();
  });
  return blocked;
}

async function openPlaceStep(page: Page) {
  await signInAsDemo(page, 'Lea');
  await page.getByRole('link', { name: 'Treffen erstellen' }).click();
  await page.getByRole('radio', { name: 'Volleyball' }).check();
  await page.getByLabel('Titel').fill('Volleyball am Abend');
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
}

function picker(page: Page) {
  return page.getByRole('group', { name: 'Treffpunkt auf der Karte' });
}

async function readPoint(page: Page) {
  const area = picker(page);
  return { latitude: Number(await area.getAttribute('data-latitude')), longitude: Number(await area.getAttribute('data-longitude')) };
}

/** Meldungen der Ortssuche; der Routenansager von Next.js (role="alert") zählt nicht. */
function searchAlerts(page: Page) {
  return page.getByRole('alert').filter({ hasText: /Bitte PLZ \(5 Ziffern\) oder Ort angeben\.|Ort nicht gefunden|Suche gerade nicht möglich/ });
}

async function search(page: Page, postalCode: string, city: string) {
  await page.getByLabel('PLZ').fill(postalCode);
  await page.getByLabel('Ort', { exact: true }).fill(city);
  await page.getByRole('button', { name: 'Suchen' }).click();
}

test.describe('F-52 Ortssuche in Schritt 2', () => {
  test('F-52 AK1: "24103" und "Kiel" lassen die Karte nach Kiel springen, der Punkt des Entwurfs ist dieser Punkt', async ({ page }) => {
    const blocked = await blockNominatim(page);
    await openPlaceStep(page);
    expect((await readPoint(page)).latitude).toBeCloseTo(54.7856, 3);
    await expect(page.getByLabel('PLZ')).toBeVisible();
    await expect(page.getByLabel('Straße (optional)')).toBeVisible();
    await search(page, '24103', 'Kiel');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.32, 1);
    expect((await readPoint(page)).longitude).toBeCloseTo(10.13, 1);
    await expect(searchAlerts(page)).toHaveCount(0);
    expect(blocked).toEqual([]);
  });

  test('F-52 AK1: Enter im Feld "Ort" startet die Suche', async ({ page }) => {
    await openPlaceStep(page);
    await page.getByLabel('PLZ').fill('24103');
    await page.getByLabel('Ort', { exact: true }).fill('Kiel');
    await page.getByLabel('Ort', { exact: true }).press('Enter');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.32, 1);
  });

  test('F-52 AK1: der Suchtreffer bleibt beim Weitergehen und Zurückgehen erhalten', async ({ page }) => {
    await openPlaceStep(page);
    await search(page, '24103', 'Kiel');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.32, 1);
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
    await page.getByRole('button', { name: 'Zurück' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
    expect((await readPoint(page)).latitude).toBeCloseTo(54.32, 1);
  });

  test('F-52 AK1 (Q2): "Suchen" ist mindestens 44 px hoch, Quelle "Suche: © OpenStreetMap-Mitwirkende" steht daneben (AK9)', async ({ page }) => {
    await openPlaceStep(page);
    const box = await page.getByRole('button', { name: 'Suchen' }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await expect(page.getByText('Suche: © OpenStreetMap-Mitwirkende')).toBeVisible();
  });

  test('F-52 AK4: leere Felder zeigen die Meldung und der Punkt bleibt', async ({ page }) => {
    const blocked = await blockNominatim(page);
    await openPlaceStep(page);
    await page.getByRole('button', { name: 'Suchen' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Bitte PLZ (5 Ziffern) oder Ort angeben.' })).toBeVisible();
    expect((await readPoint(page)).latitude).toBeCloseTo(54.7856, 3);
    expect(blocked).toEqual([]);
  });

  test('F-52 AK5: "99999" und "Nirgendwo" zeigen "Ort nicht gefunden – prüfe PLZ und Ort." und die Karte bleibt', async ({ page }) => {
    const blocked = await blockNominatim(page);
    await openPlaceStep(page);
    const before = await readPoint(page);
    await search(page, '99999', 'Nirgendwo');
    await expect(page.getByRole('alert').filter({ hasText: 'Ort nicht gefunden – prüfe PLZ und Ort.' })).toBeVisible();
    expect(await readPoint(page)).toEqual(before);
    await expect(page.getByRole('button', { name: 'Weiter' })).toBeEnabled();
    expect(blocked).toEqual([]);
  });

  test('F-52 AK8: "24937" und "Flensburg" aus der Beispielliste finden den Punkt ohne Netz', async ({ page }) => {
    const blocked = await blockNominatim(page);
    await openPlaceStep(page);
    await search(page, '24937', 'Flensburg');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.78, 1);
    expect((await readPoint(page)).longitude).toBeCloseTo(9.43, 1);
    await expect(searchAlerts(page)).toHaveCount(0);
    expect(blocked).toEqual([]);
  });

  test('F-52 AK8: erst Kiel, dann Flensburg: der Punkt folgt der letzten Suche', async ({ page }) => {
    await openPlaceStep(page);
    await search(page, '24103', 'Kiel');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.32, 1);
    await search(page, '24937', 'Flensburg');
    await expect.poll(async () => (await readPoint(page)).latitude).toBeCloseTo(54.78, 1);
  });
});
