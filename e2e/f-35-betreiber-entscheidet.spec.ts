// Akzeptanztests F-35: Demo-Betreiberin Nora bestätigt oder lehnt ab, Konflikt bei Überlappung; Lea storniert (F-40), stornierte Anfragen sind nicht mehr entscheidbar (F-35 AK6).
// Seit F-80 legt der Test die Anfragen selbst an (morgen, Halle Demo): Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21. Nach dem Anmelden nur App-Navigation.
import { expect, test, type Page } from '@playwright/test';
import { createVenueRequestsInApp, demoVenueName, requestVenueAs, switchPerson } from './support';

async function openOperatorArea(page: Page) {
  await createVenueRequestsInApp(page);
  await page.getByRole('link', { name: 'Betreiberbereich' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Betreiberbereich' })).toBeVisible();
}

function operatorRequest(page: Page, responsibleName: string) {
  return page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: responsibleName });
}

test.describe('F-35 Betreiber bestätigt oder lehnt ab', () => {
  test('F-35 AK1: Nora bestätigt Toms Anfrage, sie steht als "Bestätigt"', async ({ page }) => {
    await openOperatorArea(page);
    const tom = operatorRequest(page, 'Tom');
    await expect(tom).toContainText('Angefragt – noch keine verbindliche Buchung');
    // Seit F-80 legt der Test die Anfrage über ein Demo-Konto an; Demo-Konten haben keine E-Mail.
    await expect(tom).toContainText('Demo-Konto ohne E-Mail');
    await tom.getByRole('button', { name: 'Bestätigen' }).click();
    await expect(tom).toContainText('Bestätigt');
    await expect(tom.getByRole('button', { name: 'Bestätigen' })).toHaveCount(0);
  });

  test('F-35 AK4: Kims überlappende Anfrage meldet den Konflikt und bleibt angefragt; AK2: Ablehnen', async ({ page }) => {
    await openOperatorArea(page);
    const kim = operatorRequest(page, 'Kim');
    await kim.getByRole('button', { name: 'Bestätigen' }).click();
    await expect(page.getByText('In dieser Zeit ist die Halle bereits bestätigt vergeben.')).toBeVisible();
    await expect(kim).toContainText('Angefragt – noch keine verbindliche Buchung');
    await kim.getByRole('button', { name: 'Ablehnen' }).click();
    await expect(kim).toContainText('Abgelehnt');
  });

  test('F-40 AK3: Lea storniert ihre bestätigte Buchung unter "Meine Anfragen"', async ({ page }) => {
    await createVenueRequestsInApp(page);
    await switchPerson(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Anfragen' }).click();
    const booking = page.getByTestId('booking-request').filter({ hasText: 'Bestätigt' });
    await expect(booking).toHaveCount(1);
    await booking.getByRole('button', { name: 'Stornieren' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Anfrage stornieren?' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Es gelten die Stornobedingungen der Halle.');
    await dialog.getByRole('button', { name: 'Stornieren' }).click();
    await expect(page.getByTestId('booking-request').filter({ hasText: 'Halle Demo (Testdaten)' }).first()).toContainText('Storniert');
  });

  test('F-35 AK6, F-40 AK2: Lea storniert ihre offene Anfrage, Nora sieht sie als "Storniert" ohne Schaltflächen', async ({ page }) => {
    await requestVenueAs(page, 'Lea', { venueId: 'demo-halle', venueName: demoVenueName });
    const own = page.getByTestId('booking-request');
    await expect(own).toContainText('Angefragt');
    await own.getByRole('button', { name: 'Stornieren' }).click();
    await page.getByRole('alertdialog', { name: 'Anfrage stornieren?' }).getByRole('button', { name: 'Stornieren' }).click();
    await expect(own).toContainText('Storniert');

    await switchPerson(page, 'Nora');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const lea = operatorRequest(page, 'Lea');
    await expect(lea).toContainText('Storniert');
    await expect(lea.getByRole('button', { name: 'Bestätigen' })).toHaveCount(0);
    await expect(lea.getByRole('button', { name: 'Ablehnen' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Anfragen' })).toContainText('Keine offenen Anfragen.');
  });
});
