// Akzeptanztests F-50: Treffen erstellen mit Leas bestätigter Demobuchung (morgen 18–20 Uhr, Halle Demo); Treffen zeigt „Halle gebucht“.
import { expect, test, type Page } from '@playwright/test';
import { openEventFromList, signInAsDemo } from './support';

async function openPlaceStep(page: Page, name: string) {
  await signInAsDemo(page, name);
  await page.getByRole('link', { name: 'Treffen erstellen' }).first().click();
  await page.getByRole('radio', { name: 'Volleyball' }).check();
  await page.getByLabel('Titel').fill('Volleyball in der Halle');
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
}

test.describe('F-50 Treffen an bestätigte Hallenbuchung koppeln', () => {
  test('F-50 AK2/AK4: gebuchte Halle übernimmt Ort und Zeit, das Treffen zeigt "Halle gebucht"', async ({ page }) => {
    // Seit F-66 organisiert Lea schon das Demo-Treffen an dieser Buchung (morgen 18–20); ein abgesagtes blockiert die Zeit nicht (F-53).
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await openEventFromList(page, 'Badminton in der Halle (Testdaten)');
    await page.getByTestId('event-detail').getByRole('button', { name: 'Treffen absagen' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Treffen absagen' }).click();
    await expect(page.getByRole('status').getByText('Treffen abgesagt')).toBeVisible();
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    await page.getByRole('link', { name: 'Treffen erstellen' }).first().click();
    await page.getByRole('radio', { name: 'Volleyball' }).check();
    await page.getByLabel('Titel').fill('Volleyball in der Halle');
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
    const choice = page.getByRole('group', { name: 'Gebuchte Halle verwenden' });
    await choice.getByRole('radio', { name: /Halle Demo \(Testdaten\)/ }).check();
    await expect(page.getByText('Ort und Zeit aus der Buchung übernommen')).toBeVisible();
    await expect(page.getByLabel('Ort (kurz)')).toHaveValue('Halle Demo (Testdaten)');
    await expect(page.getByLabel('Beginn')).toHaveValue('18:00');
    await expect(page.getByLabel('Ende')).toHaveValue('20:00');
    await page.getByRole('button', { name: 'Weiter' }).click();
    // Erst Schritt 3 abwarten: Während des Übergangs heißt auch die Karte aus Schritt 2 noch „Treffpunkt auf der Karte“.
    await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
    await expect(page.getByLabel('Treffpunkt', { exact: true })).toHaveValue('Teststraße 1, 24937 Flensburg (Testdaten)');
    await page.getByLabel('Plätze insgesamt').fill('8');
    await page.getByRole('button', { name: 'Veröffentlichen' }).click();

    await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByRole('heading', { level: 2, name: 'Volleyball in der Halle' })).toBeVisible();
    await expect(detail.getByText('Halle gebucht')).toBeVisible();
    await expect(detail.getByText('Halle Demo (Testdaten)', { exact: true })).toBeVisible();
  });

  test('F-50 AK6: ohne bestätigte Buchung gibt es keine Auswahl "Gebuchte Halle verwenden"', async ({ page }) => {
    await openPlaceStep(page, 'Sam');
    await expect(page.getByRole('group', { name: 'Gebuchte Halle verwenden' })).toHaveCount(0);
  });

  test('F-50 AK4: Treffen ohne Buchung zeigen "Halle gebucht" nicht', async ({ page }) => {
    await page.goto('/entdecken');
    await page.getByTestId('event-card').first().getByRole('link').first().click();
    await expect(page.getByTestId('event-detail')).toBeVisible();
    await expect(page.getByTestId('event-detail').getByText('Halle gebucht')).toHaveCount(0);
  });
});
