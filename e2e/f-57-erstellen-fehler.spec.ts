// Akzeptanztest F-57: fehlender Treffpunkt beim Veröffentlichen – die Seite springt zum Feld, der Fokus steht darin.
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-57 Erstellen: sichtbare Fehler', () => {
  test('F-57 AK7: ohne Treffpunkt „Veröffentlichen“ auf 375 × 812 – Feld „Treffpunkt“ ist sichtbar und fokussiert', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Treffen erstellen' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
    await page.getByRole('radio', { name: 'Volleyball' }).check();
    await page.getByLabel('Titel').fill('Volleyball am Abend');
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
    await page.getByRole('button', { name: 'Veröffentlichen' }).click();
    const field = page.getByLabel('Treffpunkt');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toBeInViewport();
    await expect(field).toBeFocused();
    await expect(page).toHaveURL(/\/erstellen$/);
  });
});
