// Akzeptanztests F-44 und F-45: Impressum und Datenschutzerklärung sind von jeder Seite ohne Anmeldung erreichbar.
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, openDiscover, openEventFromList } from './support';

const legalPages = [
  { feature: 'F-44', link: 'Impressum', path: '/impressum', title: 'Impressum' },
  { feature: 'F-45', link: 'Datenschutz', path: '/datenschutz', title: 'Datenschutzerklärung' },
];

for (const { feature, link, path, title } of legalPages) {
  for (const start of ['/', '/entdecken', '/entdecken?bereich=hallen', '/profil', '/anmelden', '/meine-treffen']) {
    test(`${feature} AK1: von ${start} führt „${link}“ in der Fußzeile ohne Anmeldung zu ${path}`, async ({ page }) => {
      await page.goto(start);
      await page.getByRole('link', { name: link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    });
  }

  test(`${feature} AK1: auch aus den Details eines Treffens führt „${link}“ zu ${path}`, async ({ page }) => {
    await openDiscover(page);
    await openEventFromList(page, (await page.getByTestId('event-card').first().getByRole('heading').textContent()) ?? '');
    await page.getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  });
}

test('F-44 AK3: /impressum ist im Demo-Modus ohne Anmeldung lesbar, eine h1, kein seitliches Scrollen', async ({ page }) => {
  await page.goto('/impressum');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Impressum');
  await expect(page.getByRole('main')).toContainText('Hochschule Flensburg');
  await expect(page.getByRole('link', { name: 'SportMate auf GitHub' })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText('Angabe folgt vom Team');
  await expectNoHorizontalOverflow(page);
});

test('F-45 AK1: /datenschutz ist im Demo-Modus ohne Anmeldung lesbar, eine h1, kein seitliches Scrollen', async ({ page }) => {
  await page.goto('/datenschutz');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Datenschutzerklärung');
  await expect(page.getByRole('main')).toContainText('Nominatim');
  await expectNoHorizontalOverflow(page);
});

test('F-45 AK3: vor „Registrieren“ führt ein Link zur Datenschutzerklärung', async ({ page }) => {
  await page.goto('/anmelden?modus=registrieren');
  await page.getByRole('main').getByRole('link', { name: 'Datenschutzerklärung' }).click();
  await expect(page).toHaveURL(/\/datenschutz$/);
});
