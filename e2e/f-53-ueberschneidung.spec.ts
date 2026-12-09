// Akzeptanztests F-53: keine Teilnahme an zeitlich überschneidenden Treffen (Demo-Zeiten siehe specs/F-53/spec.md, Randbedingungen).
import { expect, test, type Page } from '@playwright/test';
import { openEventFromList, signInAsDemo } from './support';

const footballTitle = 'Fußball am Campus – Anfänger willkommen';

/** Erstellt als angemeldete Person ein Treffen morgen von `from` bis `to` (Standard 16:00–18:00; 18–20 ist Lea seit F-66 im Demo-Treffen „Badminton in der Halle“, 16–18 überschneidet den Fußball 17–19 weiterhin) über den Assistenten. */
async function createEveningMeeting(page: Page, title: string, from = '16:00', to = '18:00') {
  await page.getByRole('link', { name: 'Treffen erstellen' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
  await page.getByRole('radio', { name: 'Volleyball' }).check();
  await page.getByLabel('Titel').fill(title);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
  await page.getByLabel('Beginn').fill(from);
  await page.getByLabel('Ende').fill(to);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Treffpunkt' }).fill('Halle Sandberg, Eingang Nord');
  await page.getByRole('button', { name: 'Veröffentlichen' }).click();
}

test.describe('F-53 Keine Teilnahme an überschneidenden Treffen', () => {
  test('F-53 AK5: nach eigenem Treffen morgen 15:00–17:00 kann Lea dem Fußball 17:00–19:00 beitreten und sieht "Du bist dabei"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await createEveningMeeting(page, 'Nachmittagsrunde', '15:00', '17:00');
    await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    await openEventFromList(page, footballTitle);
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByText(/Zur selben Zeit bist du schon bei/)).toHaveCount(0);
    await detail.getByRole('button', { name: 'Jetzt teilnehmen' }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
    await expect(detail.getByText('Du bist dabei')).toBeVisible();
  });

  test('F-53 AK5: wer morgen 16:00–18:00 eigenes Treffen hat, sieht beim Fußball 17:00–19:00 die Meldung statt "Jetzt teilnehmen"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await createEveningMeeting(page, 'Abendrunde Sandberg');
    await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    await openEventFromList(page, footballTitle);
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByText('Zur selben Zeit bist du schon bei „Abendrunde Sandberg“ dabei.')).toBeVisible();
    await expect(detail.getByRole('button', { name: 'Jetzt teilnehmen' })).toHaveCount(0);
    await expect(detail.getByText('5 von 10 Plätzen frei')).toBeVisible();
  });

  test('F-53 AK5: ein Klick auf "Jetzt teilnehmen" in der Liste zeigt bei Überschneidung die Meldung als Fehler', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await createEveningMeeting(page, 'Abendrunde Sandberg');
    await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    const card = page.getByTestId('event-card').filter({ hasText: footballTitle });
    await card.getByRole('button', { name: /Jetzt teilnehmen/ }).click();
    await expect(page.getByRole('status').getByText('Zur selben Zeit bist du schon bei „Abendrunde Sandberg“ dabei.')).toBeVisible();
    await expect(card.getByText('5 von 10 Plätzen frei')).toBeVisible();
  });

  test('F-53 AK4: ein zweites Treffen zur selben Zeit wird beim Absenden mit role="alert" abgelehnt', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await createEveningMeeting(page, 'Abendrunde Sandberg');
    await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    await createEveningMeeting(page, 'Noch eine Abendrunde');
    await expect(page.getByRole('alert').filter({ hasText: 'Zur selben Zeit bist du schon bei „Abendrunde Sandberg“ dabei.' })).toBeVisible();
    await expect(page).toHaveURL(/\/erstellen$/);
  });
});
