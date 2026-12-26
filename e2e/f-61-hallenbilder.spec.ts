// Akzeptanztests F-61: Betreiberin Nora lädt Bilder hoch, legt ein Titelbild fest; „Halle anfragen“ zeigt die Galerie.
// Demo-Modus: Bilder liegen nur im Arbeitsspeicher. Deshalb führt der Weg zur Hallenseite über den Link (ohne Neuladen).
import { expect, test, type Page } from '@playwright/test';
import { signInAsDemo } from './support';

// Kleinstes gültiges PNG (1 × 1 Pixel), nur als Testdatei.
const pixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

function pngFile(name: string) {
  return { name, mimeType: 'image/png', buffer: pixelPng };
}

async function openImageManager(page: Page) {
  await signInAsDemo(page, 'Nora');
  await page.goto('/betreiber/halle?id=demo-halle');
  await expect(page.getByRole('heading', { level: 2, name: 'Bilder' })).toBeVisible();
}

test.describe('F-61 Hallenbilder', () => {
  test('F-61 AK4: ohne Bilder zeigt die Galerie „Noch keine Bilder“', async ({ page }) => {
    await page.goto('/hallen/demo-halle');
    await expect(page.getByRole('complementary', { name: 'Bilder der Halle' }).getByText('Noch keine Bilder')).toBeVisible();
  });

  test('F-61 AK1–AK3: hochladen, Titelbild festlegen, in der Galerie blättern (Pfeil und Tastatur)', async ({ page }) => {
    await openImageManager(page);
    await page.getByLabel('Bilder hinzufügen').setInputFiles([pngFile('eins.png'), pngFile('zwei.png'), pngFile('drei.png')]);
    await expect(page.getByText('3 von 8 Bildern')).toBeVisible();
    await page.getByRole('button', { name: 'Bild 3 als Titelbild festlegen' }).click();
    await page.getByRole('button', { name: 'Bild 2 löschen' }).click();
    await expect(page.getByText('2 von 8 Bildern')).toBeVisible();

    await page.getByRole('link', { name: 'Hallenseite ansehen' }).click();
    const gallery = page.getByRole('complementary', { name: 'Bilder der Halle' });
    await expect(gallery.getByTestId('gallery-counter')).toHaveText('1 / 2');
    await expect(gallery.getByAltText('Halle Demo (Testdaten), Bild 1')).toBeVisible();
    await gallery.getByRole('button', { name: 'Nächstes Bild' }).click();
    await expect(gallery.getByTestId('gallery-counter')).toHaveText('2 / 2');
    await gallery.getByRole('group', { name: 'Bilder von Halle Demo (Testdaten)' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(gallery.getByTestId('gallery-counter')).toHaveText('1 / 2');
  });

  test('F-61 AK1: eine GIF-Datei wird mit Meldung abgelehnt', async ({ page }) => {
    await openImageManager(page);
    await page.getByLabel('Bilder hinzufügen').setInputFiles([{ name: 'bewegt.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') }]);
    // Auf den Abschnitt „Bilder“ begrenzt: Next.js hat einen eigenen role=alert (Routenansage).
    const images = page.getByRole('region', { name: 'Bilder' });
    await expect(images.getByRole('alert')).toContainText('bewegt.gif: Nur Bilder im Format JPEG, PNG oder WebP.');
    await expect(page.getByText('0 von 8 Bildern')).toBeVisible();
  });

  test('F-61 AK8 (geändert 26.12.2026): im Betreiberbereich führt „Bearbeiten“ zur Bildpflege, einen Link „Bilder“ gibt es nicht', async ({ page }) => {
    await signInAsDemo(page, 'Nora');
    await page.goto('/betreiber');
    await expect(page.getByRole('link', { name: 'Halle Demo (Testdaten) bearbeiten' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Bilder/ })).toHaveCount(0);
    await page.getByRole('link', { name: 'Halle Demo (Testdaten) bearbeiten' }).click();
    await page.getByLabel('Bilder hinzufügen').setInputFiles([pngFile('eins.png')]);
    await expect(page.getByText('1 von 8 Bildern')).toBeVisible();
  });

  test('F-61 AK5: Lea (keine Betreiberin) sieht keine Bildpflege für die Halle', async ({ page }) => {
    await signInAsDemo(page, 'Lea');
    await page.goto('/betreiber/halle?id=demo-halle');
    await expect(page.getByText('Diese Halle gibt es nicht oder sie gehört dir nicht.')).toBeVisible();
    await expect(page.getByLabel('Bilder hinzufügen')).toHaveCount(0);
  });
});
