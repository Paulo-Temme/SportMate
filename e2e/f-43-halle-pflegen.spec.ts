// Akzeptanztests F-42 (Betreiberrolle, Betreiberbereich), F-43 (Halle anlegen, Fehler am Feld) und F-37 (Hallen in Entdecken).
import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalOverflow, signInAsDemo } from './support';

async function enableOperatorRole(page: Page) {
  const toggle = page.getByRole('switch', { name: 'Demo: als Betreiber ansehen' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
}

async function openNewVenueForm(page: Page) {
  await signInAsDemo(page, 'Sam');
  await enableOperatorRole(page);
  await page.getByRole('link', { name: 'Betreiberbereich' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Betreiberbereich' })).toBeVisible();
  await page.getByRole('link', { name: 'Halle anlegen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Halle anlegen' })).toBeVisible();
}

test.describe('F-42/F-43 Betreiberzugang und Halle pflegen', () => {
  test('F-42 AK4: nur der Demo-Umschalter im Profil zeigt und verbirgt den Betreiberbereich', async ({ page }) => {
    await signInAsDemo(page, 'Sam');
    const toggle = page.getByRole('switch', { name: 'Demo: als Betreiber ansehen' });
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('link', { name: 'Betreiberbereich' })).toHaveCount(0);
    await enableOperatorRole(page);
    await expect(page.getByRole('link', { name: 'Betreiberbereich' })).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('link', { name: 'Betreiberbereich' })).toHaveCount(0);
  });

  test('F-42 AK2: ohne Rolle zeigt der Betreiberbereich "Kein Zugriff" und keine Betreiberdaten', async ({ page }) => {
    await signInAsDemo(page, 'Sam');
    await page.goto('/betreiber');
    await expect(page.getByText('Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Halle anlegen' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Deine Hallen' })).toHaveCount(0);
  });

  test('F-43 AK7: angelegte Halle steht unter "Deine Hallen" und in Entdecken unter "Hallen"', async ({ page }) => {
    await openNewVenueForm(page);
    await page.getByLabel('Name der Halle').fill('Testhalle Sam (Testdaten)');
    await page.getByLabel('Adresse').fill('Gutenbergstraße 1, 24941 Flensburg');
    await page.getByRole('checkbox', { name: 'Volleyball', exact: true }).check();
    await page.getByRole('checkbox', { name: 'Badminton', exact: true }).check();
    await page.getByLabel('Kapazität (Personen)').fill('24');
    await page.getByLabel('Richtpreis pro Stunde (€)').fill('30');
    await page.getByLabel('Stornobedingungen').fill('Kostenlos stornierbar bis 48 Stunden vorher.');
    await page.getByLabel('Hallenregeln').fill('Hallenschuhe mit heller Sohle.');
    await page.getByLabel('Wochentag 1').selectOption('1');
    await page.getByLabel('Von 1').fill('17:00');
    await page.getByLabel('Bis 1').fill('22:00');
    await page.getByRole('button', { name: 'Halle speichern' }).click();

    await expect(page).toHaveURL(/\/betreiber$/);
    const ownVenues = page.getByRole('region', { name: 'Deine Hallen' });
    await expect(ownVenues.getByText('Testhalle Sam (Testdaten)')).toBeVisible();

    // Ohne Neuladen wechseln: Im Demo-Modus liegen Hallen nur im Arbeitsspeicher (ADR-0010).
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Entdecken' }).click();
    await page.getByRole('tab', { name: 'Hallen' }).click();
    await expect(page.getByRole('button', { name: /^Testhalle Sam \(Testdaten\)/ })).toBeVisible();
  });

  test('F-43 AK10: Formular zeigt die Ausstattung, eigene Punkte lassen sich entfernen, die Hallenseite listet sie', async ({ page }) => {
    await openNewVenueForm(page);
    const group = page.getByRole('group', { name: 'Ausstattung' });
    for (const option of ['Fußballtore', 'Basketballkörbe', 'Volleyballnetz', 'Badmintonfelder', 'Tischtennisplatten', 'Umkleiden', 'Duschen']) {
      await expect(group.getByRole('checkbox', { name: option })).not.toBeChecked();
    }
    await expect(group.getByRole('checkbox')).toHaveCount(7);
    await expect(page.getByText('Bedingungen gehören hierher, z. B. „Nur Hallenschuhe mit heller Sohle, keine Straßenschuhe.“')).toBeVisible();

    await group.getByLabel('Eigene Ausstattung').fill('Kletterwand');
    await group.getByRole('button', { name: 'Hinzufügen' }).click();
    await expect(group.getByRole('button', { name: 'Kletterwand entfernen' })).toBeVisible();
    await group.getByRole('button', { name: 'Kletterwand entfernen' }).click();
    await expect(group.getByRole('button', { name: 'Kletterwand entfernen' })).toHaveCount(0);
    await group.getByLabel('Eigene Ausstattung').fill('Kletterwand');
    await group.getByRole('button', { name: 'Hinzufügen' }).click();
    await expect(group.getByRole('button', { name: 'Kletterwand entfernen' })).toBeVisible();
    await group.getByRole('checkbox', { name: 'Fußballtore' }).check();
    await group.getByRole('checkbox', { name: 'Umkleiden' }).check();

    await page.getByLabel('Name der Halle').fill('Testhalle Sam (Testdaten)');
    await page.getByLabel('Adresse').fill('Gutenbergstraße 1, 24941 Flensburg');
    await page.getByRole('checkbox', { name: 'Volleyball', exact: true }).check();
    await page.getByRole('checkbox', { name: 'Badminton', exact: true }).check();
    await page.getByLabel('Kapazität (Personen)').fill('24');
    await page.getByLabel('Richtpreis pro Stunde (€)').fill('30');
    await page.getByLabel('Stornobedingungen').fill('Kostenlos stornierbar bis 48 Stunden vorher.');
    await page.getByLabel('Hallenregeln').fill('Hallenschuhe mit heller Sohle.');
    await page.getByLabel('Wochentag 1').selectOption('1');
    await page.getByLabel('Von 1').fill('17:00');
    await page.getByLabel('Bis 1').fill('22:00');
    await page.getByRole('button', { name: 'Halle speichern' }).click();

    await expect(page).toHaveURL(/\/betreiber$/);
    await page.getByRole('region', { name: 'Deine Hallen' }).getByRole('link', { name: 'Testhalle Sam (Testdaten)', exact: true }).click();
    await expect(page).toHaveURL(/\/hallen\//);
    const equipment = page.getByRole('region', { name: 'Ausstattung' });
    await expect(equipment).toBeVisible();
    await expect(equipment.getByRole('listitem')).toHaveText(['Fußballtore', 'Umkleiden', 'Kletterwand']);
  });

  test('F-43 AK10: gleiche eigene Ausstattung entsteht nur einmal, nach dem Entfernen steht der Fokus im Feld', async ({ page }) => {
    await openNewVenueForm(page);
    const group = page.getByRole('group', { name: 'Ausstattung' });
    const input = group.getByLabel('Eigene Ausstattung');
    await input.fill('Kletterwand');
    await group.getByRole('button', { name: 'Hinzufügen' }).click();
    await input.fill('Kletterwand');
    await group.getByRole('button', { name: 'Hinzufügen' }).click();
    await expect(group.getByRole('button', { name: 'Kletterwand entfernen' })).toHaveCount(1);

    await group.getByRole('button', { name: 'Kletterwand entfernen' }).click();
    await expect(group.getByRole('button', { name: 'Kletterwand entfernen' })).toHaveCount(0);
    await expect(input).toBeFocused();
  });

  test('F-43 AK11: Nora sieht beim Bearbeiten ihrer Demohalle die fünf Ausstattungspunkte angehakt', async ({ page }) => {
    await signInAsDemo(page, 'Nora');
    await page.getByRole('link', { name: 'Betreiberbereich' }).click();
    await page.getByRole('link', { name: 'Halle Demo (Testdaten) bearbeiten' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Halle bearbeiten' })).toBeVisible();
    const group = page.getByRole('group', { name: 'Ausstattung' });
    for (const option of ['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen']) {
      await expect(group.getByRole('checkbox', { name: option })).toBeChecked();
    }
    for (const option of ['Fußballtore', 'Tischtennisplatten']) {
      await expect(group.getByRole('checkbox', { name: option })).not.toBeChecked();
    }
  });

  test('F-43 AK2: zu kurzer Name wird am Feld gemeldet und nichts gespeichert', async ({ page }) => {
    await openNewVenueForm(page);
    await page.getByLabel('Name der Halle').fill('Ha');
    await page.getByRole('button', { name: 'Halle speichern' }).click();
    await expect(page.getByText('Bitte einen Namen mit 3–80 Zeichen angeben.')).toBeVisible();
    await expect(page.getByLabel('Name der Halle')).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/betreiber\/halle$/);
  });

  test('F-37 AK1: Bereich "Hallen" in Entdecken zeigt Liste und Hallen-Marker', async ({ page }) => {
    await page.goto('/entdecken');
    await page.getByRole('tab', { name: 'Hallen' }).click();
    await expect(page.getByText('Halle Demo (Testdaten)', { exact: true })).toBeVisible();
    await expect(page.getByText('Sporthalle Nord (Testdaten)', { exact: true })).toBeVisible();
    await expect(page.getByText('25 € / Std.').first()).toBeVisible();
    await expect(page.getByTestId('venue-card').filter({ hasText: 'Halle Demo (Testdaten)' })).not.toContainText('Volleyball');
    await expect(page.getByTestId('map-venue').or(page.getByTestId('map-cluster')).first()).toBeAttached();
    await expect(page.getByTestId('map-marker')).toHaveCount(0);
  });

  test('F-43 Q2: Betreiberbereich und Formular ohne seitliches Scrollen auf 390 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNewVenueForm(page);
    await expectNoHorizontalOverflow(page);
  });
});
