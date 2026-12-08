// @vitest-environment jsdom
// Komponententest der Ortswahl: der Punkt unter der Nadel ist am Kartenbereich ablesbar (F-52 AK1, Festlegung tester).
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocationPicker } from './location-picker';

afterEach(cleanup);

describe('LocationPicker', () => {
  it('F-52 AK1: der Kartenbereich nennt den Punkt unter der Nadel als data-latitude und data-longitude', () => {
    render(<LocationPicker value={{ latitude: 54.3213, longitude: 10.1349 }} onChange={() => {}} />);
    const picker = screen.getByRole('group', { name: 'Treffpunkt auf der Karte' });
    expect(picker.getAttribute('data-latitude')).toBe('54.3213');
    expect(picker.getAttribute('data-longitude')).toBe('10.1349');
  });

  it('F-52 AK1: ein neuer Wert (Suchtreffer) ändert data-latitude und data-longitude', () => {
    const { rerender } = render(<LocationPicker value={{ latitude: 54.7856, longitude: 9.4 }} onChange={() => {}} />);
    rerender(<LocationPicker value={{ latitude: 54.3213, longitude: 10.1349 }} onChange={() => {}} />);
    const picker = screen.getByRole('group', { name: 'Treffpunkt auf der Karte' });
    expect(picker.getAttribute('data-latitude')).toBe('54.3213');
    expect(picker.getAttribute('data-longitude')).toBe('10.1349');
  });
});
