// Akzeptanztest F-79 AK10: Zahlung über abgefangene Stripe-Routen, Neuladen zwischen Weiterleitung und Rückkehr.
// Stripe wird nie aufgerufen. Demo-Anfragen liegen nur im Arbeitsspeicher; der Merkzettel im localStorage trägt die Zahlung über das Neuladen.
import { expect, test, type Page } from '@playwright/test';
import { createConfirmedBookingInApp } from './support';

async function stubStripe(page: Page) {
  let bookingId = 'buchung-unbekannt';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
  await page.route('**/api/stripe/checkout', (route) => {
    bookingId = route.request().postDataJSON().bookingId;
    return route.fulfill(json({ url: 'https://checkout.stripe.com/c/pay/cs_test_e2e79' }));
  });
  await page.route('https://checkout.stripe.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Stripe</p>' }));
  await page.route('**/api/stripe/session**', (route) =>
    route.fulfill(json({ sessionId: 'cs_test_e2e79', paid: true, amountCents: 5000, bookingId, payerId: 'lea' })),
  );
}

test.describe('F-79 Zahlung robust verbuchen', () => {
  test('F-79 AK10: Neuladen zwischen Weiterleitung und Rückkehr, danach „Bezahlt“ und kein zweiter Zahlknopf', async ({ page }) => {
    await stubStripe(page);
    await createConfirmedBookingInApp(page);
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await page.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' }).click();
    await expect(page).toHaveURL(/checkout\.stripe\.com/);
    await page.goto('/meine-anfragen');
    await expect(page.getByText('Zahlung läuft noch.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Jetzt bezahlen' })).toHaveCount(0);
    await page.goto('/zahlung/rueckkehr?session_id=cs_test_e2e79');
    await expect(page.getByText('Bezahlt: 50 €')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Anfragen' }).click();
    await expect(page.getByRole('button', { name: /bezahlen/ })).toHaveCount(0);
    await expect(page.getByText('Zahlung läuft noch.')).toHaveCount(0);
  });
});
