// @vitest-environment jsdom
// Komponententests der Ortssuche über der Karte: Felder, Zustände und Meldungen (F-52).
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GeoPoint } from '@/lib/events/event-model';
import { PlaceSearchUnavailable, type PlaceSearch } from '@/lib/geocoding/place-search';
import { PlaceSearchFields } from './place-search-fields';

afterEach(cleanup);

const kielPoint: GeoPoint = { latitude: 54.3213, longitude: 10.1349 };

function setup(findPlace: PlaceSearch['findPlace'] = async () => kielPoint) {
  const search = vi.fn(findPlace);
  const onPlaceFound = vi.fn();
  const onAddressFound = vi.fn();
  render(<PlaceSearchFields placeSearch={{ findPlace: search }} onPlaceFound={onPlaceFound} onAddressFound={onAddressFound} />);
  return { search, onPlaceFound, onAddressFound };
}

function typeInto(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function fillKiel() {
  typeInto('PLZ', '24103');
  typeInto('Ort', 'Kiel');
}

function pressSearch() {
  fireEvent.click(screen.getByRole('button', { name: 'Suchen' }));
}

describe('PlaceSearchFields', () => {
  it('F-52 AK1 (Q2): zeigt die Felder "PLZ", "Ort", "Straße (optional)" mit sichtbaren Labels und den Knopf "Suchen"', () => {
    setup();
    expect(screen.getByLabelText('PLZ')).toBeTruthy();
    expect(screen.getByLabelText('Ort')).toBeTruthy();
    expect(screen.getByLabelText('Straße (optional)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Suchen' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F-52 AK9: neben "Suchen" steht die Quellenangabe "Suche: © OpenStreetMap-Mitwirkende"', () => {
    setup();
    expect(screen.getByText('Suche: © OpenStreetMap-Mitwirkende')).toBeTruthy();
  });

  it('F-52 AK7: beim Tippen geht keine Anfrage hinaus', () => {
    const { search } = setup();
    typeInto('PLZ', '2');
    typeInto('PLZ', '24');
    typeInto('PLZ', '24103');
    typeInto('Ort', 'K');
    typeInto('Ort', 'Kiel');
    typeInto('Straße (optional)', 'Holstenstraße 1');
    expect(search).not.toHaveBeenCalled();
  });

  it('F-52 AK1: Klick auf "Suchen" fragt mit PLZ, Ort und leerer Straße an und meldet den Punkt', async () => {
    const { search, onPlaceFound } = setup();
    fillKiel();
    await act(async () => pressSearch());
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith({ postalCode: '24103', city: 'Kiel', street: '' });
    expect(onPlaceFound).toHaveBeenCalledTimes(1);
    expect(onPlaceFound).toHaveBeenCalledWith(kielPoint);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F-52 AK3: die eingegebene Straße geht in die Anfrage', async () => {
    const { search } = setup();
    fillKiel();
    typeInto('Straße (optional)', 'Holstenstraße 1');
    await act(async () => pressSearch());
    expect(search).toHaveBeenCalledWith({ postalCode: '24103', city: 'Kiel', street: 'Holstenstraße 1' });
  });

  it('F-52 AK7: die Felder liegen in einem Formular mit "Suchen" als Absende-Knopf, Enter löst die Suche aus', async () => {
    const { search, onPlaceFound } = setup();
    fillKiel();
    const button = screen.getByRole('button', { name: 'Suchen' });
    expect(button.getAttribute('type')).toBe('submit');
    const form = button.closest('form');
    expect(form).not.toBeNull();
    expect(form?.contains(screen.getByLabelText('Ort'))).toBe(true);
    await act(async () => {
      fireEvent.submit(form as HTMLFormElement);
    });
    expect(search).toHaveBeenCalledTimes(1);
    expect(onPlaceFound).toHaveBeenCalledWith(kielPoint);
  });

  it('F-52 AK5: findet der Dienst nichts, steht die Meldung als role="alert" da und onPlaceFound bleibt unberührt', async () => {
    const { onPlaceFound } = setup(async () => null);
    typeInto('PLZ', '99999');
    typeInto('Ort', 'Nirgendwo');
    await act(async () => pressSearch());
    expect(screen.getByRole('alert').textContent).toBe('Ort nicht gefunden – prüfe PLZ und Ort.');
    expect(onPlaceFound).not.toHaveBeenCalled();
  });

  it('F-52 AK6: ist der Dienst nicht erreichbar, steht die Meldung als role="alert" da, die Felder bleiben bedienbar', async () => {
    const { onPlaceFound } = setup(async () => {
      throw new PlaceSearchUnavailable();
    });
    fillKiel();
    await act(async () => pressSearch());
    expect(screen.getByRole('alert').textContent).toBe('Suche gerade nicht möglich – verschiebe die Karte selbst.');
    expect(onPlaceFound).not.toHaveBeenCalled();
    expect((screen.getByRole('button', { name: 'Suchen' }) as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByLabelText('Ort') as HTMLInputElement).disabled).toBe(false);
  });

  it('F-52 AK4: sind PLZ und Ort leer, erscheint die Meldung und es geht keine Anfrage hinaus', async () => {
    const { search, onPlaceFound } = setup();
    await act(async () => pressSearch());
    expect(screen.getByRole('alert').textContent).toBe('Bitte PLZ (5 Ziffern) oder Ort angeben.');
    expect(search).not.toHaveBeenCalled();
    expect(onPlaceFound).not.toHaveBeenCalled();
  });

  it.each(['2410', '24a03'])('F-52 AK4: PLZ "%s" ergibt die Meldung ohne Anfrage', async (postalCode) => {
    const { search } = setup();
    typeInto('PLZ', postalCode);
    typeInto('Ort', 'Kiel');
    await act(async () => pressSearch());
    expect(screen.getByRole('alert').textContent).toBe('Bitte PLZ (5 Ziffern) oder Ort angeben.');
    expect(search).not.toHaveBeenCalled();
  });

  it('F-52 AK4: nur der Ort "Kiel" wird gesucht, ohne Meldung', async () => {
    const { search } = setup();
    typeInto('Ort', 'Kiel');
    await act(async () => pressSearch());
    expect(search).toHaveBeenCalledWith({ postalCode: '', city: 'Kiel', street: '' });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F-52 AK1: eine spätere erfolgreiche Suche entfernt die Meldung der vorherigen', async () => {
    const answers: Array<GeoPoint | null> = [null, kielPoint];
    const { onPlaceFound } = setup(async () => answers.shift() ?? null);
    fillKiel();
    await act(async () => pressSearch());
    expect(screen.getByRole('alert')).toBeTruthy();
    typeInto('Ort', 'Kiel ');
    await act(async () => pressSearch());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(onPlaceFound).toHaveBeenCalledWith(kielPoint);
  });

  it('F-52 AK1: während der Suche zeigt der Knopf "Sucht …", danach wieder "Suchen"', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    const { onPlaceFound } = setup(() => new Promise<GeoPoint | null>((resolve) => (finish = resolve)));
    fillKiel();
    await act(async () => pressSearch());
    expect(screen.getByRole('button', { name: 'Sucht …' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Suchen' })).toBeNull();
    await act(async () => finish(kielPoint));
    expect(screen.getByRole('button', { name: 'Suchen' })).toBeTruthy();
    expect(onPlaceFound).toHaveBeenCalledWith(kielPoint);
  });

  it('F-52 AK7: ein zweiter Klick während der Suche löst keine zweite Anfrage aus', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    const { search } = setup(() => new Promise<GeoPoint | null>((resolve) => (finish = resolve)));
    fillKiel();
    await act(async () => pressSearch());
    const running = screen.getByRole('button', { name: 'Sucht …' });
    fireEvent.click(running);
    fireEvent.submit(running.closest('form') as HTMLFormElement);
    expect(search).toHaveBeenCalledTimes(1);
    await act(async () => finish(null));
  });

  it('F-52 AK1 (REV-04): das Formular ist ein Bereich mit role="search" und dem Namen "Ort suchen"', () => {
    setup();
    const region = screen.getByRole('search', { name: 'Ort suchen' });
    expect(region.contains(screen.getByRole('button', { name: 'Suchen' }))).toBe(true);
    expect(region.contains(screen.getByLabelText('PLZ'))).toBe(true);
  });

  it('F-52 AK7 (REV-04): während der Suche ist "Sucht …" aria-disabled statt disabled, danach wieder frei', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    setup(() => new Promise<GeoPoint | null>((resolve) => (finish = resolve)));
    fillKiel();
    await act(async () => pressSearch());
    const running = screen.getByRole('button', { name: 'Sucht …' }) as HTMLButtonElement;
    expect(running.getAttribute('aria-disabled')).toBe('true');
    expect(running.disabled).toBe(false);
    await act(async () => finish(null));
    const idle = screen.getByRole('button', { name: 'Suchen' }) as HTMLButtonElement;
    expect(idle.getAttribute('aria-disabled')).not.toBe('true');
    expect(idle.disabled).toBe(false);
  });

  it('F-52 AK7 (REV-04): der Fokus bleibt während der Suche auf dem Knopf', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    setup(() => new Promise<GeoPoint | null>((resolve) => (finish = resolve)));
    fillKiel();
    screen.getByRole('button', { name: 'Suchen' }).focus();
    await act(async () => pressSearch());
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sucht …' }));
    await act(async () => finish(null));
  });

  it('F-52 AK4 (SEC-04): die Felder begrenzen die Eingabe: PLZ 5, Ort 100, Straße 100 Zeichen', () => {
    setup();
    expect(screen.getByLabelText('PLZ').getAttribute('maxlength')).toBe('5');
    expect(screen.getByLabelText('Ort').getAttribute('maxlength')).toBe('100');
    expect(screen.getByLabelText('Straße (optional)').getAttribute('maxlength')).toBe('100');
  });

  it('F-52 AK1 (REV-01): ein Treffer, der nach dem Verlassen von Schritt 2 eintrifft, wird verworfen', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    const onPlaceFound = vi.fn();
    const view = render(<PlaceSearchFields placeSearch={{ findPlace: () => new Promise<GeoPoint | null>((resolve) => (finish = resolve)) }} onPlaceFound={onPlaceFound} />);
    fillKiel();
    await act(async () => pressSearch());
    view.unmount();
    await act(async () => finish(kielPoint));
    expect(onPlaceFound).not.toHaveBeenCalled();
  });

  it('F-52 AK5 (REV-01): "nicht gefunden" nach dem Aushängen löst weder Aufruf noch Fehler aus', async () => {
    let finish: (point: GeoPoint | null) => void = () => {};
    const onPlaceFound = vi.fn();
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const view = render(<PlaceSearchFields placeSearch={{ findPlace: () => new Promise<GeoPoint | null>((resolve) => (finish = resolve)) }} onPlaceFound={onPlaceFound} />);
    fillKiel();
    await act(async () => pressSearch());
    view.unmount();
    await act(async () => finish(null));
    expect(onPlaceFound).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('BUG-09: meldet PLZ und Stadt des Treffers, die Karte bekommt nur den Punkt', async () => {
    const { onPlaceFound, onAddressFound } = setup(async () => ({ ...kielPoint, postalCode: '24103', city: 'Kiel' }));
    typeInto('Ort', 'kiel');
    await act(async () => pressSearch());
    expect(onPlaceFound).toHaveBeenCalledWith(kielPoint);
    expect(onAddressFound).toHaveBeenCalledWith('24103 Kiel');
  });

  it('BUG-09: ohne Angaben des Dienstes gilt die getippte PLZ und der getippte Ort', async () => {
    const { onAddressFound } = setup();
    fillKiel();
    await act(async () => pressSearch());
    expect(onAddressFound).toHaveBeenCalledWith('24103 Kiel');
  });

  it('BUG-09: ohne PLZ gibt es keine Adresse', async () => {
    const { onAddressFound } = setup();
    typeInto('Ort', 'Kiel');
    await act(async () => pressSearch());
    expect(onAddressFound).toHaveBeenCalledWith('');
  });
});
