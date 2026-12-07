// Akzeptanztests F-37: Belegungskalender der Testhalle aus Sicht einer Gruppe und der Betreiberin, Blättern.
// Demodaten (morgen): Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21.
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-37 Belegungskalender', () => {
  test('F-37 AK5: Lea sieht "Belegt", aber keine Namen anderer Gruppen', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/hallen/demo-halle');
    const calendar = page.getByRole('region', { name: 'Belegung' });
    await expect(calendar.getByText('18:00–20:00 Belegt')).toBeVisible();
    await expect(calendar).not.toContainText('Tom');
    await expect(calendar).not.toContainText('Angefragt');
  });

  test('F-37 AK5: Nora sieht "Angefragt" und "Bestätigt" mit verantwortlicher Person', async ({ page }) => {
    await signInAsDemo(page, 'Nora');
    await page.goto('/hallen/demo-halle');
    const calendar = page.getByRole('region', { name: 'Belegung' });
    await expect(calendar.getByText(/18:00–20:00 Bestätigt · Lea · 8 Personen · Badminton/)).toBeVisible();
    await expect(calendar.getByText(/Angefragt · .*Tom · 6 Personen · Volleyball/).first()).toBeVisible();
  });

  test('F-37 AK5: blättert um 7 Tage vor und zurück', async ({ page }) => {
    await page.goto('/hallen/demo-halle');
    const calendar = page.getByRole('region', { name: 'Belegung' });
    const range = calendar.getByTestId('occupancy-range');
    const first = await range.textContent();
    await calendar.getByRole('button', { name: 'Nächste 7 Tage' }).click();
    await expect(range).not.toHaveText(first ?? '');
    await calendar.getByRole('button', { name: 'Vorherige 7 Tage' }).click();
    await expect(range).toHaveText(first ?? '');
  });
});
