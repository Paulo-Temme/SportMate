// Akzeptanztests F-51: eigene Sportart im Assistenten, Filter „Weitere“, neutrales Symbol.
// Festlegung (tester): Schritt 1 nutzt Radio-Chips (ChoiceChips, F-17), daher ist „Andere Sportart“ ein Radio-Button
// (`getByRole('radio')`) im selben Muster wie die festen Sportarten, nicht eine Schaltfläche mit `aria-pressed`.
// Symbol-Kennzeichnung: `data-sport-icon="neutral"` bei eigener, `data-sport-icon="<Sportart>"` bei fester Sportart.
import { expect, test, type Page } from '@playwright/test';
import { eventCards, signInAsDemo } from './support';

const padelTitle = 'Padel am Hafen';

async function openWizard(page: Page) {
  await signInAsDemo(page, 'Lea');
  await page.getByRole('link', { name: 'Treffen erstellen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
}

async function chooseOtherSport(page: Page, name: string) {
  await page.getByRole('radio', { name: 'Andere Sportart' }).check();
  await page.getByLabel('Deine Sportart').fill(name);
}

async function publishPadel(page: Page) {
  await openWizard(page);
  await chooseOtherSport(page, ' Padel ');
  await page.getByLabel('Titel').fill(padelTitle);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Treffpunkt' }).fill('Halle Sandberg, Eingang Nord');
  await page.getByRole('button', { name: 'Veröffentlichen' }).click();
  await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
}

test.describe('F-51 Eigene Sportart', () => {
  test('F-51 AK1: „Andere Sportart“ zeigt das Feld „Deine Sportart“ mit Fokus und wählt keine feste Sportart', async ({ page }) => {
    await openWizard(page);
    await page.getByRole('radio', { name: 'Fußball' }).check();
    await page.getByRole('radio', { name: 'Andere Sportart' }).check();
    await expect(page.getByLabel('Deine Sportart')).toBeVisible();
    await expect(page.getByLabel('Deine Sportart')).toBeFocused();
    for (const sport of ['Fußball', 'Volleyball', 'Badminton', 'Basketball', 'Laufen', 'Tischtennis']) {
      await expect(page.getByRole('radio', { name: sport, exact: true })).not.toBeChecked();
    }
  });

  test('F-51 AK3: „P“ wird am Feld gemeldet, Schritt 2 öffnet sich nicht', async ({ page }) => {
    await openWizard(page);
    await chooseOtherSport(page, 'P');
    await page.getByLabel('Titel').fill('Padel am Hafen');
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByText('Bitte eine Sportart mit 2–30 Zeichen angeben.')).toBeVisible();
    await expect(page.getByLabel('Deine Sportart')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toHaveCount(0);
  });

  test('F-51 AK1 (REV-06): nach „Weiter“ und „Zurück“ ist „Andere Sportart“ gewählt und das Feld zeigt „Padel“', async ({ page }) => {
    await openWizard(page);
    await chooseOtherSport(page, 'Padel');
    await page.getByLabel('Titel').fill(padelTitle);
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Wo und wann?' })).toBeVisible();
    await page.getByRole('button', { name: 'Zurück zum vorigen Schritt' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Was wird gespielt?' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Andere Sportart' })).toBeChecked();
    await expect(page.getByLabel('Deine Sportart')).toHaveValue('Padel');
  });

  test('F-51 AK5: „Padel“ erscheint auf der Detailseite mit neutralem Symbol', async ({ page }) => {
    await publishPadel(page);
    const detail = page.getByTestId('event-detail');
    await expect(detail.getByText('Padel', { exact: true })).toBeVisible();
    await expect(detail.locator('[data-sport-icon="neutral"]').first()).toBeAttached();
  });

  test('F-51 AK5/AK6: „Weitere“ zeigt das Padel-Treffen (Liste mit neutralem Symbol, Karte), „Volleyball“ nicht', async ({ page }) => {
    await publishPadel(page);
    const eventId = page.url().split('/').pop() ?? '';
    await page.getByRole('button', { name: 'Alle Treffen' }).click();
    await expect(eventCards(page).first()).toBeVisible();

    await page.getByRole('button', { name: 'Weitere', exact: true }).click();
    await expect(eventCards(page)).toHaveCount(1);
    const card = eventCards(page).first();
    await expect(card.getByRole('link', { name: padelTitle })).toBeVisible();
    await expect(card.locator('[data-sport-icon="neutral"]').first()).toBeAttached();
    await expect(page.locator(`[data-testid="map-marker"][data-event-id="${eventId}"] [data-sport-icon="neutral"]`)).toBeAttached();

    await page.getByRole('button', { name: 'Weitere', exact: true }).click();
    await page.getByRole('button', { name: 'Volleyball', exact: true }).click();
    await expect(page.getByRole('link', { name: padelTitle })).toHaveCount(0);
    await expect(eventCards(page).first()).toBeVisible();
  });
});
