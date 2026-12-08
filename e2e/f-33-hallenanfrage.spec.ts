// Akzeptanztests F-33/F-34: Halle anfragen mit Richtpreis und Stornobedingungen, Status „Angefragt“, Fehler am Feld.
// Im Demo-Modus liegen Anfragen nur im Arbeitsspeicher: nach dem Anmelden wird nur noch innerhalb der App navigiert.
import { expect, test, type Page } from '@playwright/test';
import { signInAsDemo } from './support';

/** Berliner Kalendertag in `days` Tagen, z. B. "2026-12-10". */
function berlinDayInDays(days: number): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(Date.now() + days * 86_400_000));
}

/** Tag und Monat wie in „Meine Anfragen“ gezeigt, z. B. "10.12." aus "2026-12-10". */
function dayAndMonthAsShown(isoDay: string): string {
  const [, month, day] = isoDay.split('-');
  return `${day}.${month}.`;
}

/** Die neue Anfrage (in 3 Tagen, 18:00–20:00); Leas Demo-Buchung morgen zur gleichen Uhrzeit zählt nicht. */
function newRequestIn(page: Page) {
  return page.getByTestId('booking-request').filter({ hasText: `${dayAndMonthAsShown(berlinDayInDays(3))}, 18:00–20:00` });
}

async function openDemoVenueAs(page: Page, name: string) {
  await signInAsDemo(page, name);
  await page.goto('/hallen/demo-halle');
  await expect(page.getByRole('heading', { level: 1, name: 'Halle Demo (Testdaten)' })).toBeVisible();
}

async function fillRequest(page: Page, times: { start: string; end: string }) {
  await page.getByLabel('Datum').fill(berlinDayInDays(3));
  await page.getByLabel('Beginn').fill(times.start);
  await page.getByLabel('Ende').fill(times.end);
  await page.getByLabel('Personen').fill('10');
}

test.describe('F-33/F-34 Hallenanfrage', () => {
  test('F-33 AK1: gesendete Anfrage steht unter "Meine Anfragen" mit "Angefragt – noch keine verbindliche Buchung"', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    await fillRequest(page, { start: '18:00', end: '20:00' });
    await page.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }).check();
    await page.getByRole('button', { name: 'Anfrage senden' }).click();

    await expect(page).toHaveURL(/\/meine-anfragen$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Meine Anfragen' })).toBeVisible();
    const request = newRequestIn(page);
    await expect(request).toHaveCount(1);
    await expect(request).toContainText('Halle Demo (Testdaten)');
    await expect(request).toContainText('Angefragt – noch keine verbindliche Buchung');
  });

  test('F-33 AK7: Lea fragt ohne Sportart an, Name und Kontakt kommen aus dem Konto, Nora sieht sie ohne Sportart', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Anfrage senden' }) });
    await expect(form.getByLabel('Sportart', { exact: true })).toHaveCount(0);
    await expect(form.getByRole('combobox', { name: 'Sportart' })).toHaveCount(0);
    await expect(form.getByText('Sportart', { exact: true })).toHaveCount(0);
    await expect(form.getByText('Verantwortliche Person', { exact: true }).locator('xpath=..')).toContainText('Lea');
    await expect(form.getByText('Kontakt', { exact: true }).locator('xpath=..')).toContainText('Demo-Konto ohne E-Mail');
    await expect(form.getByRole('textbox', { name: 'Verantwortliche Person' })).toHaveCount(0);
    await expect(form.getByRole('textbox', { name: 'Kontakt' })).toHaveCount(0);
    await expect(form.getByText('Kommt aus deinem Konto. Der Betreiber dieser Halle sieht deinen Namen und deine E-Mail-Adresse.', { exact: true })).toBeVisible();

    await page.getByLabel('Datum').fill(berlinDayInDays(3));
    await page.getByLabel('Beginn').fill('18:00');
    await page.getByLabel('Ende').fill('20:00');
    await page.getByLabel('Personen').fill('10');
    await page.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }).check();
    await page.getByRole('button', { name: 'Anfrage senden' }).click();
    await expect(page).toHaveURL(/\/meine-anfragen$/);
    await expect(newRequestIn(page)).toHaveCount(1);
    await expect(newRequestIn(page)).toContainText('Halle Demo (Testdaten)');

    // Wechsel zu Nora nur innerhalb der App, damit die Anfrage im Arbeitsspeicher bleibt.
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Profil' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();
    await page.getByRole('main').getByRole('link', { name: 'Anmelden', exact: true }).click();
    await page.getByRole('button', { name: 'Nora – als Demo-Person anmelden' }).click();
    await expect(page).toHaveURL(/\/profil$/);
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    const seen = page
      .getByRole('region', { name: 'Anfragen' })
      .getByTestId('operator-request')
      .filter({ hasText: 'Demo-Konto ohne E-Mail' });
    await expect(seen).toHaveCount(1);
    await expect(seen).toContainText('Lea');
    await expect(seen).not.toContainText(/Fußball|Volleyball|Badminton|Basketball|null/);
  });

  test('F-33 AK2: Ende vor Beginn wird am Feld gemeldet, nichts wird gesendet', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    await fillRequest(page, { start: '18:00', end: '17:00' });
    await page.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }).check();
    await page.getByRole('button', { name: 'Anfrage senden' }).click();
    await expect(page.getByText('Das Ende muss nach dem Beginn liegen.')).toBeVisible();
    await expect(page.getByLabel('Ende')).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/hallen\/demo-halle$/);
  });

  test('F-33 AK4: bei der Belegung steht "Verfügbarkeit nicht garantiert – der Betreiber bestätigt"', async ({ page }) => {
    await page.goto('/hallen/demo-halle');
    await expect(page.getByText('Verfügbarkeit nicht garantiert – der Betreiber bestätigt')).toBeVisible();
  });

  test('F-33 AK6: Gäste sehen statt des Formulars den Weg zur Anmeldung', async ({ page }) => {
    await page.goto('/hallen/demo-halle');
    await expect(page.getByText('Zum Anfragen bitte anmelden.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Anmelden' }).last()).toHaveAttribute('href', '/anmelden?weiter=%2Fhallen%2Fdemo-halle');
    await expect(page.getByRole('button', { name: 'Anfrage senden' })).toHaveCount(0);
  });

  test('F-34 AK1: vor dem Absenden steht "Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers"', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    await fillRequest(page, { start: '18:00', end: '20:00' });
    await expect(page.getByText('Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers')).toBeVisible();
    await page.getByLabel('Ende').fill('19:30');
    await expect(page.getByText('Richtpreis 37,50 € – endgültiger Preis laut Angebot des Betreibers')).toBeVisible();
  });

  test('F-34 AK2: ohne Häkchen wird nicht gesendet und das Häkchen ist markiert', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    await fillRequest(page, { start: '18:00', end: '20:00' });
    await page.getByRole('button', { name: 'Anfrage senden' }).click();
    await expect(page.getByText('Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.')).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' })).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/hallen\/demo-halle$/);
  });

  test('F-34 AK3: Stornobedingungen und beide Regelpunkte stehen über dem Knopf "Anfrage senden"', async ({ page }) => {
    await openDemoVenueAs(page, 'Lea');
    const terms = page.getByText('Kostenlos stornierbar bis 48 Stunden vor Beginn, danach 50 % des Richtpreises. (Testdaten)');
    const ruleOne = page.getByText('Nur Hallenschuhe mit heller Sohle.', { exact: true });
    const ruleTwo = page.getByText('Halle nach der Nutzung besenrein verlassen. (Testdaten)', { exact: true });
    await expect(terms).toBeVisible();
    await expect(ruleOne).toBeVisible();
    await expect(ruleTwo).toBeVisible();
    const button = await page.getByRole('button', { name: 'Anfrage senden' }).boundingBox();
    const termsBox = await terms.boundingBox();
    expect(termsBox && button && termsBox.y < button.y).toBe(true);
    // Die Regeln stehen nur noch einmal als Listenpunkte oben, nicht mehr im Kasten über dem Knopf.
    const ruleOneBox = await ruleOne.boundingBox();
    expect(ruleOneBox && button && ruleOneBox.y < button.y).toBe(true);
    const ruleTwoBox = await ruleTwo.boundingBox();
    expect(ruleTwoBox && button && ruleTwoBox.y < button.y).toBe(true);
  });
});
