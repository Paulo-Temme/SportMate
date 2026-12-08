// Akzeptanztests F-56: Reiter „Vergangen“ unter „Meine Treffen“ und „Nochmal organisieren“ mit vorausgefülltem Formular.
// Demodaten: Tom hat vor 7 Tagen „Feierabendkick“ (Fußball, 18:00–20:00) organisiert.
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-56 Vergangene Treffen nochmal organisieren', () => {
  test('F-56 AK6: Tom sieht den Feierabendkick unter "Vergangen" und organisiert ihn mit vorausgefüllten Angaben neu', async ({ page }) => {
    await signInAsDemo(page, 'Tom');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await page.getByRole('tab', { name: 'Ich organisiere' }).click();
    await expect(page.getByTestId('my-event').filter({ hasText: 'Feierabendkick' })).toHaveCount(0);
    await page.getByRole('tab', { name: 'Vergangen' }).click();
    const card = page.getByTestId('my-event').filter({ hasText: 'Feierabendkick' });
    await card.getByRole('link', { name: /Nochmal organisieren/ }).click();
    await expect(page).toHaveURL(/\/erstellen\?vorlage=demo-fussball-feierabend$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
    await expect(page.getByText('Vorlage: „Feierabendkick“. Wähle ein neues Datum.')).toBeVisible();
    await expect(page.getByLabel('Beginn')).toHaveValue('18:00');
    await expect(page.getByLabel('Ende')).toHaveValue('20:00');
    await page.getByRole('button', { name: 'Zurück zum vorigen Schritt' }).click();
    await expect(page.getByLabel('Titel')).toHaveValue('Feierabendkick');
  });
});
