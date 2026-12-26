// Akzeptanztests F-03: eigenes Profil ohne Abschnitte und Fortschritt, eigene Sportart eintragen und im öffentlichen Profil sehen.
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, signInAsDemo } from './support';

test.describe('F-03 Profil', () => {
  test('F-03 AK13: Lea trägt „Padel“ mit Niveau ein, der Profilkopf und das öffentliche Profil zeigen es', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Profil bearbeiten' }).click();
    await page.getByLabel('Eigene Sportart').fill('Padel');
    await page.getByRole('button', { name: 'Hinzufügen' }).click();
    await page.getByLabel('Niveau Padel').selectOption('Profi');
    await expectNoHorizontalOverflow(page);
    await page.getByRole('button', { name: 'Speichern' }).click();
    await expect(page).toHaveURL(/\/profil$/);
    const chip = page.getByRole('list', { name: 'Sportarten' }).getByRole('listitem').filter({ hasText: 'Padel' });
    await expect(chip).toContainText('Profi');

    await page.goto('/profil/lea');
    await expect(page.getByRole('heading', { level: 2, name: 'Sportarten' })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Padel' })).toContainText('Profi');
  });

  test('F-03 AK12: das eigene Profil hat keine Fortschrittsanzeige und keine Abschnitte „Sportarten“ und „Über mich“', async ({ page }) => {
    await signInAsDemo(page, 'Kim');
    await expect(page.getByRole('heading', { level: 1, name: 'Kim' })).toBeVisible();
    await expect(page.getByText(/ausgefüllt/)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Sportarten' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Über mich' })).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });
});
