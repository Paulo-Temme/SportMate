// Akzeptanztest F-65: Lea wählt Anzahlung 20 % (Endpreis 50 € → 10 € in der App, 40 € vor Ort).
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen; der Checkout-Aufruf wird mitgeschnitten.
import { expect, test } from '@playwright/test';
import { createConfirmedBookingInApp } from './support';

test.describe('F-65 Anzahlung', () => {
  test('F-65 AK12: Lea speichert Anzahlung 20 % und bezahlt, der Checkout-Aufruf enthält 1000 Cent', async ({ page }) => {
    const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    const checkoutBodies: unknown[] = [];
    let bookingId = 'buchung-unbekannt';
    await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
    await page.route('**/api/stripe/checkout', (route) => {
      checkoutBodies.push(route.request().postDataJSON());
      bookingId = route.request().postDataJSON().bookingId;
      return route.fulfill(json({ url: '/zahlung/rueckkehr?session_id=cs_test_e2e' }));
    });
    await page.route('**/api/stripe/session**', (route) =>
      route.fulfill(json({ sessionId: 'cs_test_e2e', paid: true, amountCents: 1000, bookingId, payerId: 'lea' })),
    );

    await createConfirmedBookingInApp(page);
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await page.getByRole('radio', { name: 'Anzahlung' }).check();
    await page.getByLabel('Prozent').fill('20');
    await page.getByRole('button', { name: 'Speichern' }).click();
    await page.getByRole('button', { name: 'Anzahlung bezahlen: 10 € (Testmodus)' }).click();

    await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_e2e/);
    await expect(page.getByText('Bezahlt: 10 €')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Anfragen' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' })).toContainText('Anzahlung bezahlt: 10 € · Rest 40 € vor Ort');
    expect(checkoutBodies).toHaveLength(1);
    expect(checkoutBodies[0]).toMatchObject({ bookingId: expect.any(String), amountCents: 1000 });
  });
});
