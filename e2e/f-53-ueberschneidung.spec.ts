// Akzeptanztests F-53: keine Teilnahme an zeitlich überschneidenden Treffen (Demo-Zeiten siehe specs/F-53/spec.md, Randbedingungen).
import { expect, test, type Page } from '@playwright/test';
import { openEventFromList, signInAsDemo } from './support';

const footballTitle = 'Fußball am Campus – Anfänger willkommen';

/** Erstellt als angemeldete Person ein Treffen mit den vorbelegten Zeiten (morgen 18:00–20:00) und wartet auf die Detailseite. */
async function createEveningMeeting(page: Page, title: string) {
  await page.getByRole('link', { name: 'Treffen erstellen' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
  await page.getByRole('radio', { name: 'Volleyball' }).check();
  await page.getByLabel('Titel').fill(title);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByLabel('Beginn')).toHaveValue('18:00');
  await expect(page.getByLabel('Ende')).toHaveValue('20:00');
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByLabel('Treffpunkt').fill('Halle Sandberg, Eingang Nord');
  await page.getByRole('button', { name: 'Veröffentlichen' }).click();
}

test.describe('F-53 Keine Teilnahme an überschneidenden Treffen', () => {
  test('F-53 AK5: Tischtennis in der Duburg (übermorgen 19:00–21:00) bleibt trotz abgesagtem Beachvolleyball 18:00–20:00 beitrittsfähig', async ({ page }) => {
    // Abweichung von der Spec: Leas einziges Treffen zu dieser Zeit ist abgesagt und zählt nach AK1 nicht.
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await openEventFromList(page, 'Tischtennis in der Duburg');
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByText(/Zur selben Zeit bist du schon bei/)).toHaveCount(0);
    await detail.getByRole('button', { name: 'Jetzt teilnehmen' }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
  });

  test('F-53 AK5: Badminton zu zweit (übermorgen 17:00–18:00) kann Lea beitreten und sieht "Du bist dabei"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/entdecken');
    await openEventFromList(page, 'Badminton zu zweit');
    const detail = page.getByTestId('event-detail');
    await detail.getByRole('button', { name: 'Jetzt teilnehmen' }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
    await expect(detail.getByText('Du bist dabei')).toBeVisible();
  });

  test('F-53 AK5: wer morgen 18:00–20:00 eigenes Treffen hat, sieht beim Fußball 17:00–19:00 die Meldung statt "Jetzt teilnehmen"', async ({ page }) => {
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
