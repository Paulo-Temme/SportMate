// Gemeinsame Schritte der Akzeptanztests: Entdecken öffnen, als Demo-Person anmelden, Karte freilegen (F-05, F-08, F-31, F-32).
import { expect, type Page } from '@playwright/test';

/** Öffnet Entdecken (seit F-31 unter `/entdecken`) und wartet auf die Trefferzahl. */
export async function openDiscover(page: Page): Promise<void> {
  await page.goto('/entdecken');
  await expect(page.getByTestId('result-count')).toBeVisible();
}

/** Meldet als Demo-Person an (lokaler Modus) und wartet auf das Profil. */
export async function signInAsDemo(page: Page, name: string): Promise<void> {
  await page.goto('/anmelden');
  await page.getByRole('button', { name: `${name} – als Demo-Person anmelden` }).click();
  await expect(page).toHaveURL(/\/profil$/);
}

/** Liest die Trefferzahl aus dem Sheet-Kopf. */
export async function readResultCount(page: Page): Promise<number> {
  return Number(await page.getByTestId('result-count').textContent());
}

/** Karten der Trefferliste. */
export function eventCards(page: Page) {
  return page.getByTestId('event-card');
}

/** Marker auf der (Offline-)Karte. */
export function mapMarkers(page: Page) {
  return page.getByTestId('map-marker');
}

/** Gruppen-Marker (mehrere Treffen an einer Stelle) auf der (Offline-)Karte. */
export function mapClusters(page: Page) {
  return page.getByTestId('map-cluster');
}

/** Kennungen aller Treffen, die die Karte zeigt (einzeln oder in Gruppen), sortiert. */
export async function readMapEventIds(page: Page): Promise<string[]> {
  const single = await mapMarkers(page).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-event-id') ?? ''));
  const grouped = await mapClusters(page).evaluateAll((nodes) => nodes.flatMap((node) => (node.getAttribute('data-event-ids') ?? '').split(' ')));
  return [...single, ...grouped].filter(Boolean).sort();
}

/** Kennungen der Treffen in der Liste, sortiert. */
export async function readListEventIds(page: Page): Promise<string[]> {
  const ids = await eventCards(page).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-event-id') ?? ''));
  return ids.sort();
}

/** Prüft, dass Karte und Liste genau dieselben Treffen zeigen. */
export async function expectMapMatchesList(page: Page): Promise<void> {
  await expect.poll(async () => JSON.stringify(await readMapEventIds(page))).toBe(JSON.stringify(await readListEventIds(page)));
}

/** Klickt den Marker eines Treffens; liegt er in einer Gruppe, wird die Gruppe vorher aufgefächert. */
export async function clickMapMarker(page: Page, eventId: string) {
  const marker = page.locator(`[data-testid="map-marker"][data-event-id="${eventId}"]`);
  if ((await marker.count()) === 0) {
    await page.locator(`[data-testid="map-cluster"][data-event-ids~="${eventId}"]`).click();
  }
  await marker.click();
  return marker;
}

/** Klappt das Sheet auf Mobilgeräten auf die Spitze zusammen, damit die Karte frei liegt. */
export async function revealMap(page: Page, isMobile: boolean): Promise<void> {
  if (!isMobile) return;
  const sheet = page.locator('section[data-snap]');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if ((await sheet.getAttribute('data-snap')) === 'peek') return;
    await page.getByRole('button', { name: /Liste (vergrößern|verkleinern)/ }).click();
  }
  await expect(sheet).toHaveAttribute('data-snap', 'peek');
}

/** Öffnet die Details eines Treffens über seine Karte in der Liste. */
export async function openEventFromList(page: Page, title: string): Promise<void> {
  await page.getByRole('link', { name: title }).click();
  await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
}

/** Öffnet den Filterdialog, ruft `choose` auf und schließt ihn wieder. */
export async function withFilterPanel(page: Page, choose: () => Promise<void>): Promise<void> {
  await page.getByRole('button', { name: /^Filter/ }).click();
  await expect(page.getByRole('dialog', { name: 'Filter' })).toBeVisible();
  await choose();
  await page.getByRole('button', { name: 'Filter schließen' }).click();
  await expect(page.getByRole('dialog', { name: 'Filter' })).toBeHidden();
}

/** Prüft, dass die Seite nicht seitlich scrollt. */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Kurzer Wochentag von morgen in Berliner Zeit ("Di"), unabhängig von der Zeitzone des Rechners (F-37, F-49). */
export function tomorrowShortWeekday(): string {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
  const tomorrow = new Date(`${today}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][tomorrow.getUTCDay()];
}

/** Berliner Kalendertag in `days` Tagen, z. B. "2026-12-10", unabhängig von der Zeitzone des Rechners (F-80). */
export function berlinDayInDays(days: number): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(Date.now() + days * 86_400_000));
}

/** Wechselt die Demo-Person nur über die App (Profil, Abmelden, Anmelden), ohne Neuladen: Daten im Arbeitsspeicher bleiben (ADR-0010). */
export async function switchPerson(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Profil' }).click();
  await page.getByRole('button', { name: 'Abmelden' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Anmelden', exact: true }).click();
  await page.getByRole('button', { name: `${name} – als Demo-Person anmelden` }).click();
  await expect(page).toHaveURL(/\/profil$/);
}

/** Kennung der Halle des Demo-Kontos Hallenbetreiber (Volleyball, Fußball, Basketball, bis 24 Personen). */
export const betreiberVenueId = 'demo-halle-betreiber';

/** Name der Halle des Hallenbetreibers, wie in Anfragen und Treffen gezeigt. */
export const betreiberVenueName = 'Sporthalle Hallenbetreiber (Testdaten)';

/** Öffnet die Hallenseite einer Halle nur über die App (Entdecken, Hallen, aufklappen, „Halle anfragen“), ohne Neuladen. */
export async function openVenueInApp(page: Page, venueName: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Entdecken' }).click();
  await page.getByRole('tab', { name: 'Hallen' }).click();
  const row = page.getByRole('button', { name: new RegExp(`^${venueName.replace(/[()]/g, '\\$&')}`) });
  await row.click();
  const details = page.locator(`[id="${await row.getAttribute('aria-controls')}"]`);
  await details.getByRole('link', { name: 'Halle anfragen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: venueName })).toBeVisible();
}

/**
 * Bei der Halle anfragen (morgen, Standard 18–20 Uhr, 8 Personen, Halle des Hallenbetreibers) und auf „Meine Anfragen“ landen (F-80).
 * Die erste Person der Sitzung meldet sich frisch an (`signInFresh`, Standard); jede weitere wechselt nur über die App, damit
 * die Anfragen im Arbeitsspeicher bleiben.
 */
export async function requestVenueAs(
  page: Page,
  name: string,
  options: { venueId?: string; venueName?: string; start?: string; end?: string; people?: string; signInFresh?: boolean } = {},
): Promise<void> {
  const { venueId = betreiberVenueId, venueName = betreiberVenueName, start = '18:00', end = '20:00', people = '8', signInFresh = true } = options;
  if (signInFresh) {
    await signInAsDemo(page, name);
    await page.goto(`/hallen/${venueId}`);
  } else {
    await switchPerson(page, name);
    await openVenueInApp(page, venueName);
  }
  await page.getByLabel('Datum').fill(berlinDayInDays(1));
  await page.getByLabel('Beginn').fill(start);
  await page.getByLabel('Ende').fill(end);
  await page.getByLabel('Personen').fill(people);
  await page.getByRole('checkbox', { name: 'Hallenregeln und Stornobedingungen gelesen' }).check();
  await page.getByRole('button', { name: 'Anfrage senden' }).click();
  await expect(page).toHaveURL(/\/meine-anfragen$/);
}

/** Als Betreiberperson im Betreiberbereich die Anfrage der Person `requesterName` mit Endpreis (Euro als Text) bestätigen. */
export async function confirmRequestAs(page: Page, operatorName: string, requesterName: string, finalPriceEuro: string): Promise<void> {
  await switchPerson(page, operatorName);
  await page.getByRole('link', { name: 'Betreiberbereich' }).click();
  const request = page.getByRole('region', { name: 'Anfragen' }).getByTestId('operator-request').filter({ hasText: requesterName });
  await request.getByRole('button', { name: 'Bestätigen' }).click();
  // Den Endpreis fragt die App nur ab, wenn Bezahlen angeboten wird (F-71); sonst bestätigt der Klick sofort.
  const priceDialog = page.getByRole('dialog').filter({ has: page.getByLabel('Endpreis (€)') });
  await expect(priceDialog.or(request.getByText(/^Bestätigt/)).first()).toBeVisible();
  if (await priceDialog.isVisible()) {
    await page.getByLabel('Endpreis (€)').fill(finalPriceEuro);
    await priceDialog.getByRole('button', { name: 'Bestätigen' }).click();
  }
  await expect(request).toContainText('Bestätigt');
}

/**
 * Legt die bestätigte Buchung selbst an (F-80): Person fragt bei der Halle des Hallenbetreibers an, der Hallenbetreiber bestätigt mit
 * Endpreis, danach ist wieder die anfragende Person angemeldet (Profil). Standard: Lea, Endpreis 50 €.
 */
export async function createConfirmedBookingInApp(page: Page, options: { requester?: string; finalPriceEuro?: string } = {}): Promise<void> {
  const { requester = 'Lea', finalPriceEuro = '50' } = options;
  await requestVenueAs(page, requester);
  await confirmRequestAs(page, 'Hallenbetreiber', requester, finalPriceEuro);
  await switchPerson(page, requester);
}

/** Als angemeldete organisierende Person ein Treffen an die bestätigte Buchung koppeln; danach treten die genannten Personen bei und die organisierende Person ist wieder angemeldet. */
export async function organizeMeetingAtBooking(page: Page, organizer: string, title: string, joiningNames: string[]): Promise<void> {
  await page.getByRole('link', { name: 'Treffen erstellen' }).first().click();
  await page.getByRole('radio', { name: 'Volleyball' }).check();
  await page.getByLabel('Titel').fill(title);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('group', { name: 'Gebuchte Halle verwenden' }).getByRole('radio', { name: new RegExp(betreiberVenueName.replace(/[()]/g, '\\$&')) }).check();
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Details' })).toBeVisible();
  await page.getByLabel('Plätze insgesamt').fill('8');
  await page.getByRole('button', { name: 'Veröffentlichen' }).click();
  await expect(page).toHaveURL(/\/treffen\/[^/]+$/);
  for (const name of joiningNames) {
    await switchPerson(page, name);
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Entdecken' }).click();
    await openEventFromList(page, title);
    await page.getByTestId('event-detail').getByRole('button', { name: 'Jetzt teilnehmen' }).click();
    await expect(page.getByRole('status').getByText('Du bist dabei', { exact: true })).toBeVisible();
  }
  await switchPerson(page, organizer);
}

/** Name der Testhalle von Nora, wie in Anfragen und Hallenliste gezeigt. */
export const demoVenueName = 'Halle Demo (Testdaten)';

/**
 * Legt die früheren festen Demo-Anfragen selbst an (F-80), morgen in der Halle von Nora: Lea 18–20 Uhr (8 Personen), Tom 20–22 Uhr (6),
 * Kim 19–21 Uhr (10); Nora bestätigt Leas Anfrage mit Endpreis 50 €. Wechsel nur über die App. Danach ist Nora im Profil angemeldet.
 */
export async function createVenueRequestsInApp(page: Page): Promise<void> {
  await requestVenueAs(page, 'Lea', { venueId: 'demo-halle', venueName: demoVenueName, people: '8' });
  await requestVenueAs(page, 'Tom', { signInFresh: false, venueName: demoVenueName, start: '20:00', end: '22:00', people: '6' });
  await requestVenueAs(page, 'Kim', { signInFresh: false, venueName: demoVenueName, start: '19:00', end: '21:00', people: '10' });
  await confirmRequestAs(page, 'Nora', 'Lea', '50');
  await switchPerson(page, 'Nora');
}

/** Titel des Treffens, dessen Hallenkosten Lea und Tom teilen (F-67, F-70). */
export const sharedMeetingTitle = 'Volleyball mit Tom';

/** Fängt `/api/stripe/*` ab: Bezahlen ist an, Toms Zahlung über 25 € gilt als bezahlt; Stripe wird nie aufgerufen (F-67, F-70). */
export async function stubStripeForTomsShare(page: Page): Promise<void> {
  let bookingId = 'buchung-unbekannt';
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/stripe/status', (route) => route.fulfill(json({ enabled: true })));
  await page.route('**/api/stripe/checkout', (route) => {
    bookingId = route.request().postDataJSON().bookingId;
    return route.fulfill(json({ url: '/zahlung/rueckkehr?session_id=cs_test_tom' }));
  });
  await page.route('**/api/stripe/session**', (route) =>
    route.fulfill(json({ sessionId: 'cs_test_tom', paid: true, amountCents: 2500, bookingId, payerId: 'tom' })),
  );
}

/** Lea bucht die Halle für 50 €, Tom tritt ihrem Treffen bei, Lea teilt die Kosten gleichmäßig auf (je 25 €); danach ist Lea angemeldet (F-67, F-70). */
export async function splitBookingAsLea(page: Page): Promise<void> {
  await createConfirmedBookingInApp(page);
  await organizeMeetingAtBooking(page, 'Lea', sharedMeetingTitle, ['Tom']);
  await page.getByRole('link', { name: 'Meine Anfragen' }).click();
  await page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
  await page.getByRole('button', { name: 'Kosten aufteilen' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByTestId('booking-request')).toContainText('Aufgeteilt auf 2 Personen');
}

/** Der angemeldete Tom bezahlt seinen Anteil (25 €) und landet auf der Rückkehrseite. Vorher `stubStripeForTomsShare` aufrufen (F-67, F-70). */
export async function payShareAsTom(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Meine Treffen' }).click();
  const card = page.getByTestId('my-event').filter({ hasText: sharedMeetingTitle });
  await expect(card).toContainText('Dein Hallenanteil: 25 € offen');
  await card.getByRole('link', { name: sharedMeetingTitle }).click();
  await page.getByRole('button', { name: 'Anteil bezahlen: 25 € (Testmodus)' }).click();
  await expect(page).toHaveURL(/\/zahlung\/rueckkehr\?session_id=cs_test_tom/);
}
