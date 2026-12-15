// Akzeptanztests F-64: Lea bezahlt ihre bestätigte Buchung. Seit F-80 legt der Test sie selbst an: Lea fragt bei der Halle des
// Hallenbetreibers an, der Hallenbetreiber bestätigt mit Endpreis 50 € (Wechsel nur über Profil, Abmelden, Anmelden).
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen. Zahlungen liegen im localStorage und überleben das Neuladen.
import { expect, test, type Page } from '@playwright/test';
import { createConfirmedBookingInApp } from './support';

type StubOptions = { sessionPayerId?: string; sessionBookingId?: () => string };

async function stubStripe(page: Page, options: StubOptions = {}) {
  let bookingId = 'buchung-unbekannt';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
  await page.route('**/api/stripe/checkout', (route) => {
    bookingId = route.request().postDataJSON().bookingId;
    return route.fulfill(json({ url: '/zahlung/rueckkehr?session_id=cs_test_e2e' }));
  });
  await page.route('**/api/stripe/session**', (route) =>
    route.fulfill(json({ sessionId: 'cs_test_e2e', paid: true, amountCents: 5000, bookingId: options.sessionBookingId?.() ?? bookingId, payerId: options.sessionPayerId ?? 'lea' })),
  );
}

test.describe('F-64 Halle bezahlen', () => {
  test('F-64 AK25: Lea bezahlt, die Rückkehrseite zeigt „Bezahlt: 50 €“, „Meine Anfragen“ auch nach Neuladen', async ({ page }) => {
    await stubStripe(page);
    await createConfirmedBookingInApp(page);
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await page.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' }).click();
    await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_e2e/);
    await expect(page.getByText('Bezahlt: 50 €')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Anfragen' }).click();
    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' });
    await expect(booking).toContainText('Bezahlt: 50 €');
    await expect(page.getByRole('button', { name: /Halle bezahlen/ })).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' })).toContainText('Bezahlt: 50 €');
    await expect(page.getByRole('button', { name: /Halle bezahlen/ })).toHaveCount(0);
  });

  test('F-64 AK26: Abbruch auf der Stripe-Seite zeigt den Hinweis, der Knopf bleibt', async ({ page }) => {
    await stubStripe(page);
    await createConfirmedBookingInApp(page);
    await page.goto('/meine-anfragen?zahlung=abgebrochen');
    await expect(page.getByText('Zahlung abgebrochen – es wurde nichts abgebucht.')).toBeVisible();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await expect(page.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeVisible();
  });

  test('F-64 AK27: fremde Session (payerId tom) wird abgelehnt, der Knopf bleibt', async ({ page }) => {
    // Die Session nennt Leas echte Buchung (seit F-80 selbst angelegt, im localStorage), bezahlt hat aber Tom.
    let leaBookingId = '';
    await stubStripe(page, { sessionPayerId: 'tom', sessionBookingId: () => leaBookingId });
    await createConfirmedBookingInApp(page);
    leaBookingId = await page.evaluate(() => JSON.parse(localStorage.getItem('sportmate.booking-requests.v1') ?? '[]')[0]?.id ?? '');
    expect(leaBookingId).not.toBe('');
    await page.goto('/zahlung/rueckkehr?session_id=cs_test_fremd');
    await expect(page.getByText('Diese Zahlung gehört zu einem anderen Konto.')).toBeVisible();
    await page.getByRole('link', { name: 'Zu meinen Anfragen' }).click();
    await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await expect(page.getByRole('button', { name: 'Halle bezahlen: 50 € (Testmodus)' })).toBeVisible();
  });
});
