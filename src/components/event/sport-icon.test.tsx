// @vitest-environment jsdom
// Komponententest des Sport-Symbols: feste Sportarten behalten ihr Symbol, eigene Sportarten bekommen ein neutrales (F-51).
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SportIcon } from './sport-icon';

afterEach(cleanup);

function iconMarker(sport: string): string | null | undefined {
  const { container } = render(<SportIcon sport={sport} />);
  return container.querySelector('svg')?.getAttribute('data-sport-icon');
}

describe('SportIcon', () => {
  it('F-51 AK5: eine eigene Sportart („Padel“) zeigt das neutrale Symbol, nicht das Fußball-Symbol', () => {
    expect(iconMarker('Padel')).toBe('neutral');
    expect(iconMarker('Padel')).not.toBe('Fußball');
  });

  it.each(['Fußball', 'Volleyball', 'Badminton', 'Basketball', 'Laufen', 'Tischtennis'])(
    'F-51 AK5: die feste Sportart %s trägt data-sport-icon mit ihrem Namen',
    (sport) => {
      expect(iconMarker(sport)).toBe(sport);
    },
  );
});
