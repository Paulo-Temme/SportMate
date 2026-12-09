// Akzeptanztests F-54: "Meine Treffen" als Karten mit Kachel "Nächstes Treffen" und Vorschlägen im Leerzustand.
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-54 Meine Treffen als Karten', () => {
  test('F-54 AK11: organisierte Treffen erscheinen als Karten mit Schild, Plätzen und "Absagen", ohne Preis', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await page.getByRole('tab', { name: 'Ich organisiere' }).click();
    const card = page.getByTestId('my-event').filter({ hasText: 'Strandlauf Solitüde' });
    await expect(card).toContainText('Ich organisiere');
    await expect(card).toContainText('Erfahren · 60 min');
    await expect(card).toContainText('2/12');
    await expect(card).not.toContainText('€');
    await expect(card).not.toContainText('Kostenlos');
    await expect(card.getByRole('button', { name: /Absagen/ })).toBeVisible();
  });

  test('F-54 AK11: über den Reitern steht die Kachel "Nächstes Treffen" mit Countdown', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    const tile = page.getByRole('region', { name: 'Nächstes Treffen' });
    await expect(tile.getByRole('link', { name: 'Strandlauf Solitüde' })).toBeVisible();
    await expect(tile).toContainText('in 4 Tagen');
  });

  test('F-54 AK11: leerer Reiter zeigt bis zu drei Vorschläge mit "Mitmachen"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await expect(page.getByText('Noch keine Treffen')).toBeVisible();
    const suggestions = page.getByRole('region', { name: 'Vorschläge aus Entdecken' });
    const joinLinks = suggestions.getByRole('link', { name: /^Mitmachen/ });
    await expect(joinLinks.first()).toBeVisible();
    expect(await joinLinks.count()).toBeLessThanOrEqual(3);
  });
});
