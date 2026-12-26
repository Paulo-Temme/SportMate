// Akzeptanztests F-22/F-23/F-24/F-18: beitreten, voll, zurückziehen, Meine Treffen, absagen.
import { expect, test } from '@playwright/test';
import { eventCards, openEventFromList, readMapEventIds, signInAsDemo } from './support';

async function openDiscoverSignedIn(page: import('@playwright/test').Page, name: string) {
  await signInAsDemo(page, name);
  // Neu laden statt Tab-Klick: Die Anmeldung bleibt im Browser, die Demo-Treffen starten frisch.
  await page.goto('/entdecken');
  await expect(page.getByTestId('result-count')).toBeVisible();
}

test.describe('F-22 Einem Treffen beitreten', () => {
  test('F-22 AK5: Karten mit freien Plätzen tragen "Jetzt teilnehmen"', async ({ page }) => {
    await page.goto('/entdecken');
    const card = eventCards(page).filter({ hasText: 'Basketball auf dem Exe' });
    await expect(card.getByRole('button', { name: /Jetzt teilnehmen/ })).toBeVisible();
  });

  test('F-22 AK1: Beitritt zeigt "Du bist dabei", danach ausgebucht und unter Meine Treffen', async ({ page }) => {
    await openDiscoverSignedIn(page, 'Lea');
    await openEventFromList(page, 'Badminton zu zweit');
    const detail = page.getByTestId('event-detail');
    await detail.getByRole('button', { name: 'Jetzt teilnehmen' }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
    await expect(detail.getByText('Ausgebucht', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await expect(page.getByTestId('my-event').filter({ hasText: 'Badminton zu zweit' })).toContainText('Angemeldet');
  });

  test('F-22 AK1: Beitritt direkt aus der Liste', async ({ page }) => {
    await openDiscoverSignedIn(page, 'Lea');
    const card = eventCards(page).filter({ hasText: 'Basketball auf dem Exe' });
    await card.getByRole('button', { name: /Jetzt teilnehmen/ }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
    await expect(card.getByText('Dabei')).toBeVisible();
    await expect(card.getByText('5 von 10 Plätzen frei')).toBeVisible();
  });

  test('F-22 AK2: ausgebuchtes Treffen bietet keinen Beitritt', async ({ page }) => {
    await openDiscoverSignedIn(page, 'Lea');
    const card = eventCards(page).filter({ hasText: 'Volleyball an der Hafenspitze' });
    await expect(card.getByRole('button', { name: /Ausgebucht/ })).toBeDisabled();
    await openEventFromList(page, 'Volleyball an der Hafenspitze');
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByRole('button', { name: 'Ausgebucht' })).toBeDisabled();
    await expect(detail.getByRole('button', { name: 'Jetzt teilnehmen' })).toHaveCount(0);
  });
});

test('F-23 AK1: Teilnahme zurückziehen gibt den Platz frei und entfernt das Treffen aus Meine Treffen', async ({ page }) => {
  await openDiscoverSignedIn(page, 'Tom');
  await openEventFromList(page, 'Strandlauf Solitüde');
  const detail = page.getByTestId('event-detail');
  await expect(detail.getByText('10 von 12 Plätzen frei')).toBeVisible();
  await detail.getByRole('button', { name: 'Teilnahme zurückziehen' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Zurückziehen' }).click();
  await expect(page.getByRole('status').getByText('Du bist nicht mehr dabei', { exact: true })).toBeVisible();
  await expect(detail.getByText('11 von 12 Plätzen frei')).toBeVisible();
  await page.getByRole('link', { name: 'Meine Treffen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Meine Treffen' })).toBeVisible();
  await expect(page.getByTestId('my-event').filter({ hasText: 'Strandlauf Solitüde' })).toHaveCount(0);
});

test.describe('F-24 Meine Treffen', () => {
  test('F-24 AK1/AK2 (Text nach F-54): zeigt organisierte Treffen mit "Ich organisiere" und abgesagte mit "Abgesagt"', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await page.getByRole('tab', { name: 'Ich organisiere' }).click();
    await expect(page.getByTestId('my-event').filter({ hasText: 'Strandlauf Solitüde' })).toContainText('Ich organisiere');
    await expect(page.getByTestId('my-event').filter({ hasText: 'Beachvolleyball am Ostseebad' })).toContainText('Abgesagt');
  });

  test('F-24 AK3: ohne Teilnahmen erscheint "Noch keine Treffen" mit Link zur Übersicht', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.getByRole('link', { name: 'Meine Treffen' }).click();
    await expect(page.getByText('Noch keine Treffen')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Zur Übersicht' })).toBeVisible();
  });
});

test('F-18 AK1: Organisatorin sagt ab; Treffen ist abgesagt und verschwindet aus Liste und Karte', async ({ page }) => {
  await openDiscoverSignedIn(page, 'Lea');
  await openEventFromList(page, 'Strandlauf Solitüde');
  const detail = page.getByTestId('event-detail');
  await detail.getByRole('button', { name: 'Treffen absagen' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Treffen absagen' }).click();
  await expect(page.getByRole('status').getByText('Treffen abgesagt')).toBeVisible();
  await expect(detail.getByText(/^Abgesagt/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Alle Treffen' }).click();
  await expect(page).toHaveURL(/\/entdecken$/);
  await expect(page.getByRole('link', { name: 'Strandlauf Solitüde' })).toHaveCount(0);
  await expect(page.getByTestId('event-card').first()).toBeVisible();
  expect(await readMapEventIds(page)).not.toContain('demo-laufen-solitude');
});

test('F-24 AK4: Profil zählt Treffen "dabei" und "organisiert" wie Meine Treffen und verlinkt dorthin', async ({ page }) => {
  await signInAsDemo(page, 'Lea');
  const summary = page.getByRole('region', { name: 'Deine Treffen' });
  await expect(summary.getByTestId('count-participating')).toHaveText('0');
  // Seit F-80 gibt es das feste Demo-Treffen „Badminton in der Halle“ nicht mehr; Lea organisiert zwei Beispieltreffen.
  await expect(summary.getByTestId('count-organizing')).toHaveText('2');
  await page.goto('/entdecken');
  await openEventFromList(page, 'Basketball auf dem Exe');
  await page.getByTestId('event-detail').getByRole('button', { name: 'Jetzt teilnehmen' }).click();
  await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Profil' }).click();
  await expect(summary.getByTestId('count-participating')).toHaveText('1');
  await summary.getByRole('link', { name: 'Deine Treffen ansehen' }).click();
  await expect(page).toHaveURL(/\/meine-treffen$/);
  await expect(page.getByTestId('my-event')).toHaveCount(1);
});
