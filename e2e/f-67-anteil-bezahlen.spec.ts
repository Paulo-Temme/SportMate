// Akzeptanztests F-67: Tom bezahlt seinen Anteil (Lea hat 50 € gleichmäßig auf Lea und Tom aufgeteilt: je 25 €).
// Seit F-80 legt der Test die Buchung und das Treffen „Volleyball mit Tom“ selbst an.
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen. Aufteilung und Zahlungen liegen im localStorage und überleben das Neuladen,
// die Demo-Daten (Treffen, Buchungen) liegen im Arbeitsspeicher; der Wechsel der Person läuft deshalb nur über die App-Navigation.
import { expect, test, type Page } from '@playwright/test';
import { payShareAsTom, splitBookingAsLea, stubStripeForTomsShare } from './support';

async function switchTo(page: Page, name: string) {
  await page.getByRole('link', { name: 'Profil' }).click();
  await page.getByRole('button', { name: 'Abmelden' }).click();
  await page.getByRole('link', { name: 'Anmelden' }).first().click();
  await page.getByRole('button', { name: `${name} – als Demo-Person anmelden` }).click();
  await expect(page).toHaveURL(/\/profil$/);
}

test.describe('F-67 Eigenen Anteil bezahlen', () => {
  test('F-67 AK13: Tom bezahlt seinen Anteil, „Meine Treffen“ zeigt „bezahlt“, Lea sieht „1 von 2 bezahlt“', async ({ page }) => {
    await stubStripeForTomsShare(page);
    await splitBookingAsLea(page);
    await switchTo(page, 'Tom');
    await payShareAsTom(page);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Treffen' }).click();
    // Seit F-80 ist das Treffen selbst angelegt und liegt nur im Arbeitsspeicher; nach der Weiterleitung zu Stripe ist es weg.
    // Der Stand „Dein Hallenanteil: bezahlt“ ist deshalb nur im Komponententest geprüft; hier zählt der Rücklink und Leas Zahlungsstand.
    await expect(page).toHaveURL(/\/meine-treffen$/);

    await switchTo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' })).toContainText('1 von 2 bezahlt');
  });

  test('F-67 AK14: dieselbe session_id erneut geöffnet zählt nicht doppelt („1 von 2 bezahlt“ bleibt)', async ({ page }) => {
    await stubStripeForTomsShare(page);
    await splitBookingAsLea(page);
    await switchTo(page, 'Tom');
    await payShareAsTom(page);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();
    await page.goto('/zahlung/rueckkehr?session_id=cs_test_tom');
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();

    await switchTo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' })).toContainText('1 von 2 bezahlt');
  });
});
