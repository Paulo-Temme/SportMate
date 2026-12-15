// Akzeptanztest F-73 AK8 (Buchung seit F-80 selbst angelegt): Lea teilt auf Tom auf, Tom zahlt über abgefangene Stripe-Routen, beide sehen „Komplett bezahlt“.
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen. Lea zahlt zuerst ihren Anteil, danach Tom.
import { expect, test, type Page } from '@playwright/test';
import { createConfirmedBookingInApp } from './support';

async function stubStripe(page: Page, payerId: string, sessionId: string) {
  let bookingId = 'buchung-unbekannt';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
  await page.route('**/api/stripe/checkout', (route) => {
    bookingId = route.request().postDataJSON().bookingId;
    return route.fulfill(json({ url: `/zahlung/rueckkehr?session_id=${sessionId}` }));
  });
  await page.route('**/api/stripe/session**', (route) =>
    route.fulfill(json({ sessionId, paid: true, amountCents: 2500, bookingId, payerId })),
  );
}

async function switchTo(page: Page, name: string) {
  await page.getByRole('link', { name: 'Profil' }).click();
  await page.getByRole('button', { name: 'Abmelden' }).click();
  await page.getByRole('link', { name: 'Anmelden' }).first().click();
  await page.getByRole('button', { name: `${name} – als Demo-Person anmelden` }).click();
  await expect(page).toHaveURL(/\/profil$/);
}

test.describe('F-73 Verbindlich buchen mit Freunden', () => {
  test('F-73 AK8: Lea und Tom zahlen je 25 €, beide sehen „Komplett bezahlt“', async ({ page }) => {
    await stubStripe(page, 'lea', 'cs_test_lea');
    await createConfirmedBookingInApp(page);
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await page.getByRole('radio', { name: 'Mit Freunden' }).check();
    await page.getByRole('checkbox', { name: 'Tom' }).check();
    await page.getByRole('button', { name: 'Speichern' }).click();
    await expect(page.getByTestId('booking-request')).toContainText('Aufgeteilt auf 2 Personen');
    await page.getByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' }).click();
    await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_lea/);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Anfragen' }).click();
    await expect(page.getByTestId('booking-request')).toContainText('1 von 2 bezahlt');

    await switchTo(page, 'Tom');
    await stubStripe(page, 'tom', 'cs_test_tom');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByText('Einladung von Lea')).toBeVisible();
    await page.getByRole('button', { name: 'Jetzt bezahlen: 25 € (Testmodus)' }).click();
    await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_tom/);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();
    // Tom zahlt nur seinen Anteil: der Rücklink führt zu „Meine Treffen“, die Einladung steht unter „Meine Anfragen“ im Profil.
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Profil' }).click();
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByText('Komplett bezahlt')).toBeVisible();

    await switchTo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByText('Komplett bezahlt')).toBeVisible();
  });
});
