// Akzeptanztest F-71: Der Hallenbetreiber legt beim Bestätigen den Endpreis fest, Tom sieht ihn unter „Meine Anfragen“.
// Stripe-Status wird im Test abgefangen (enabled: true). Seit F-80 fragt Tom selbst an (Halle des Hallenbetreibers, morgen 18–20 Uhr, Richtpreis 60 €).
// Kein Neuladen nach dem Anmelden: Im Demo-Modus liegen Anfragen nur im Arbeitsspeicher (ADR-0010).
import { expect, test } from '@playwright/test';
import { requestVenueAs, switchPerson } from './support';

test.describe('F-71 Endpreis beim Bestätigen', () => {
  test('F-71 AK14: der Hallenbetreiber bestätigt Toms Anfrage mit Endpreis 45, Tom sieht „Endpreis 45 €“', async ({ page }) => {
    await page.route('**/api/stripe/status', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ enabled: true }) }));

    await requestVenueAs(page, 'Tom');
    await switchPerson(page, 'Hallenbetreiber');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const tom = page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: 'Tom' });
    await tom.getByRole('button', { name: 'Bestätigen' }).click();
    const field = page.getByLabel('Endpreis (€)');
    await expect(field).toHaveValue('60');
    await field.fill('45');
    await page.getByRole('dialog').getByRole('button', { name: 'Bestätigen' }).click();
    await expect(tom).toContainText('Bestätigt');
    await expect(tom).toContainText('Endpreis 45 €');

    await switchPerson(page, 'Tom');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' });
    await expect(booking).toContainText('Endpreis 45 €');
  });
});
