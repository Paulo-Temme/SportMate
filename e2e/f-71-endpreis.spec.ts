// Akzeptanztest F-71: Nora legt beim Bestätigen den Endpreis fest, Tom sieht ihn unter „Meine Anfragen“.
// Stripe-Status wird im Test abgefangen (enabled: true); Demodaten (morgen, Halle Demo): Tom angefragt 20–22 Uhr, Richtpreis 50 €.
// Kein Neuladen nach dem Anmelden: Im Demo-Modus liegen Anfragen nur im Arbeitsspeicher (ADR-0010).
import { expect, test } from '@playwright/test';
import { signInAsDemo } from './support';

test.describe('F-71 Endpreis beim Bestätigen', () => {
  test('F-71 AK14: Nora bestätigt Toms Anfrage mit Endpreis 45, Tom sieht „Endpreis 45 €“', async ({ page }) => {
    await page.route('**/api/stripe/status', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ enabled: true }) }));

    await signInAsDemo(page, 'Nora');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const tom = page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: 'Tom' });
    await tom.getByRole('button', { name: 'Bestätigen' }).click();
    const field = page.getByLabel('Endpreis (€)');
    await expect(field).toHaveValue('50');
    await field.fill('45');
    await page.getByRole('dialog').getByRole('button', { name: 'Bestätigen' }).click();
    await expect(tom).toContainText('Bestätigt – verbindlich gebucht');
    await expect(tom).toContainText('Endpreis 45 €');

    // Zu Tom wechseln, nur über App-Navigation.
    await page.getByRole('link', { name: 'Profil' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();
    await page.getByRole('link', { name: 'Anmelden' }).first().click();
    await page.getByRole('button', { name: 'Tom – als Demo-Person anmelden' }).click();
    await expect(page).toHaveURL(/\/profil$/);
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt – verbindlich gebucht' });
    await expect(booking).toContainText('Endpreis 45 €');
  });
});
