// Akzeptanztest F-66: Lea teilt die Kosten der Demo-Buchung (Endpreis 50 €) gleichmäßig auf Lea, Tom und Alex auf.
// Das Demo-Treffen „Badminton in der Halle (Testdaten)“ hängt fest an demo-anfrage-lea. Stripe wird nie aufgerufen (Routen abgefangen).
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-66 Kosten aufteilen', () => {
  test('F-66 AK18: Lea teilt gleichmäßig auf, „Meine Anfragen“ zeigt „Aufgeteilt auf 3 Personen“ und „Anteil bezahlen: 16,67 € (Testmodus)“', async ({ page }) => {
    await page.route('**/api/stripe/status', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ enabled: true }) }));
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await page.getByRole('button', { name: 'Kosten aufteilen' }).click();
    await expect(page.getByRole('radio', { name: 'Gleichmäßig' })).toBeChecked();
    await expect(page.getByText('Lea 16,67 € · Tom 16,67 € · Alex 16,66 €')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click();

    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt – verbindlich gebucht' });
    await expect(booking).toContainText('Aufgeteilt auf 3 Personen');
    await expect(booking.getByRole('button', { name: 'Anteil bezahlen: 16,67 € (Testmodus)' })).toBeVisible();
  });
});
