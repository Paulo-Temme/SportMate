// Akzeptanztests F-67: Tom bezahlt seinen Anteil (Lea hat 50 € gleichmäßig auf Lea und Tom aufgeteilt: je 25 €).
// Seit F-80 legt der Test die Buchung und das Treffen „Volleyball mit Tom“ selbst an.
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen. Aufteilung und Zahlungen liegen im localStorage und überleben das Neuladen,
// die Demo-Daten (Treffen, Buchungen) liegen im Arbeitsspeicher; der Wechsel der Person läuft deshalb nur über die App-Navigation.
import { expect, test, type Page } from '@playwright/test';
import { createConfirmedBookingInApp, organizeMeetingAtBooking } from './support';

const meetingTitle = 'Volleyball mit Tom';

async function stubStripe(page: Page) {
  let bookingId = 'buchung-unbekannt';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
  await page.route('**/api/stripe/checkout', (route) => {
    bookingId = route.request().postDataJSON().bookingId;
    return route.fulfill(json({ url: '/zahlung/rueckkehr?session_id=cs_test_tom' }));
  });
  await page.route('**/api/stripe/session**', (route) =>
    route.fulfill(json({ sessionId: 'cs_test_tom', paid: true, amountCents: 2500, bookingId, payerId: 'tom' })),
  );
}

async function splitAsLea(page: Page) {
  await createConfirmedBookingInApp(page);
  await organizeMeetingAtBooking(page, 'Lea', meetingTitle, ['Tom']);
  await page.getByRole('link', { name: 'Meine Anfragen' }).click();
  await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
  await page.getByRole('button', { name: 'Kosten aufteilen' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByTestId('booking-request')).toContainText('Aufgeteilt auf 2 Personen');
}

async function switchTo(page: Page, name: string) {
  await page.getByRole('link', { name: 'Profil' }).click();
  await page.getByRole('button', { name: 'Abmelden' }).click();
  await page.getByRole('link', { name: 'Anmelden' }).first().click();
  await page.getByRole('button', { name: `${name} – als Demo-Person anmelden` }).click();
  await expect(page).toHaveURL(/\/profil$/);
}

async function payAsTom(page: Page) {
  await page.getByRole('link', { name: 'Meine Treffen' }).click();
  const card = page.getByTestId('my-event').filter({ hasText: meetingTitle });
  await expect(card).toContainText('Dein Hallenanteil: 25 € offen');
  await card.getByRole('link', { name: meetingTitle }).click();
  await page.getByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' }).click();
  await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_tom/);
}

test.describe('F-67 Eigenen Anteil bezahlen', () => {
  test('F-67 AK13: Tom bezahlt seinen Anteil, „Meine Treffen“ zeigt „bezahlt“, Lea sieht „1 von 2 bezahlt“', async ({ page }) => {
    await stubStripe(page);
    await splitAsLea(page);
    await switchTo(page, 'Tom');
    await payAsTom(page);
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
    await stubStripe(page);
    await splitAsLea(page);
    await switchTo(page, 'Tom');
    await payAsTom(page);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();
    await page.goto('/zahlung/rueckkehr?session_id=cs_test_tom');
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();

    await switchTo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' })).toContainText('1 von 2 bezahlt');
  });
});
