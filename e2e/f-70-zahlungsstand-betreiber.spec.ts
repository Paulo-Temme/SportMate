// Akzeptanztest F-70: Der Hallenbetreiber sieht nach Toms Zahlung den Zahlungsstand bei Leas Buchung.
// Seit F-78 (Entscheidung vom 12.12.2026) sieht er auch die Anzeigenamen der Zahlenden, aber nie E-Mail oder Konto-Kennung.
// Stripe wird nie aufgerufen: `/api/stripe/*` ist mit Playwright abgefangen.
import { expect, test } from '@playwright/test';
import { payShareAsTom, splitBookingAsLea, stubStripeForTomsShare, switchPerson } from './support';

test.describe('F-70 Zahlungsstand für den Betreiber', () => {
  test('F-70 AK10: nach Toms Zahlung steht bei Leas Buchung „Zahlung: teilweise“, mit Anzeigename, ohne E-Mail und Konto-Kennung', async ({ page }) => {
    await stubStripeForTomsShare(page);
    await splitBookingAsLea(page);
    await switchPerson(page, 'Tom');
    await payShareAsTom(page);
    await expect(page.getByText('Bezahlt: 25 €')).toBeVisible();

    await switchPerson(page, 'Hallenbetreiber');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const booking = page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: 'Lea' });
    await expect(booking).toHaveCount(1);
    await expect(booking.getByTestId('payment-state')).toHaveText('Zahlung: teilweise');

    const payments = booking.getByRole('list', { name: 'Zahlungen' });
    await expect(payments.getByRole('listitem')).toHaveText([/^Tom · 25 € · \d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}$/]);
    await expect(payments).not.toContainText('@');
    // Die Kennung von Tom ist `tom` (kleingeschrieben), die Zahlung bei Stripe `cs_test_tom`; beides darf nirgends stehen.
    await expect(booking).not.toContainText(/\btom\b|cs_test/);
  });
});
