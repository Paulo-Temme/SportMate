// Akzeptanztests F-35: Demo-Betreiberin Nora bestätigt oder lehnt ab, Konflikt bei Überlappung; Lea storniert.
// Demodaten (morgen, Halle Demo): Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21. Nach dem Anmelden nur App-Navigation.
import { expect, test, type Page } from '@playwright/test';
import { signInAsDemo } from './support';

async function openOperatorArea(page: Page) {
  await signInAsDemo(page, 'Nora');
  await page.getByRole('link', { name: 'Betreiberbereich' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Betreiberbereich' })).toBeVisible();
}

function operatorRequest(page: Page, responsibleName: string) {
  return page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: responsibleName });
}

test.describe('F-35 Betreiber bestätigt oder lehnt ab', () => {
  test('F-35 AK1: Nora bestätigt Toms Anfrage, sie steht als "Bestätigt – verbindlich gebucht"', async ({ page }) => {
    await openOperatorArea(page);
    const tom = operatorRequest(page, 'Tom');
    await expect(tom).toContainText('Angefragt – noch keine verbindliche Buchung');
    await expect(tom).toContainText('tom@example.org');
    await tom.getByRole('button', { name: 'Bestätigen' }).click();
    await expect(tom).toContainText('Bestätigt – verbindlich gebucht');
    await expect(tom.getByRole('button', { name: 'Bestätigen' })).toHaveCount(0);
  });

  test('F-35 AK3: Kims überlappende Anfrage meldet den Konflikt und bleibt angefragt; AK2: Ablehnen', async ({ page }) => {
    await openOperatorArea(page);
    const kim = operatorRequest(page, 'Kim');
    await kim.getByRole('button', { name: 'Bestätigen' }).click();
    await expect(page.getByText('In dieser Zeit ist die Halle bereits bestätigt vergeben.')).toBeVisible();
    await expect(kim).toContainText('Angefragt – noch keine verbindliche Buchung');
    await kim.getByRole('button', { name: 'Ablehnen' }).click();
    await expect(kim).toContainText('Abgelehnt');
  });

  test('F-35 AK5: Lea storniert ihre bestätigte Buchung unter "Meine Anfragen"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt – verbindlich gebucht' });
    await expect(booking).toHaveCount(1);
    await booking.getByRole('button', { name: 'Stornieren' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Anfrage stornieren?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Stornieren' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Halle Demo (Testdaten)' }).first()).toContainText('Storniert');
  });
});
