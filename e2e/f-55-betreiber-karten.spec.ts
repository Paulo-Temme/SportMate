// Akzeptanztests F-55: Betreiberbereich mit Übersichtskacheln und Karten (Demo-Betreiberin Nora: 2 Hallen, 2 offene Anfragen).
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-55 Betreiberbereich mit Kacheln und Karten', () => {
  test('F-55 AK6: Kacheln zeigen offene Anfragen und Hallen, Klick springt zum Abschnitt', async ({ page }) => {
    await signInAsDemo(page, 'Nora');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const open = page.getByRole('link', { name: /Offene Anfragen/ });
    await expect(open).toContainText('2');
    await expect(page.getByRole('link', { name: /Deine Hallen/ })).toContainText('2');
    await open.click();
    await expect(page).toHaveURL(/#anfragen$/);
  });

  test('F-55 AK6: Hallen als Karten mit offenen Anfragen, Anfragen als Karten mit Schild', async ({ page }) => {
    await signInAsDemo(page, 'Nora');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const venues = page.getByRole('region', { name: 'Deine Hallen' });
    await expect(venues.getByRole('article').filter({ hasText: 'Halle Demo (Testdaten)' })).toContainText('2 offene Anfragen');
    await expect(venues.getByRole('link', { name: /Belegung ansehen/ }).first()).toBeVisible();
    const tom = page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: 'Tom' });
    await expect(tom).toContainText('Offen');
    await expect(tom.getByRole('button', { name: 'Bestätigen' })).toBeVisible();
  });
});
