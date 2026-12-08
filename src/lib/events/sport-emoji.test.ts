// Unit-Tests der Emojis je Sportart für Laufband und Kacheln der Startseite (F-31).
import { describe, expect, it } from 'vitest';
import { sportEmoji } from './sport-emoji';

describe('F-31 AK1: Sportart-Emoji', () => {
  it('F-31 AK1: jede feste Sportart hat ihr eigenes Emoji', () => {
    expect(sportEmoji('Fußball')).toBe('⚽');
    expect(sportEmoji('Volleyball')).toBe('🏐');
    expect(sportEmoji('Badminton')).toBe('🏸');
    expect(sportEmoji('Basketball')).toBe('🏀');
    expect(sportEmoji('Laufen')).toBe('🏃');
    expect(sportEmoji('Tischtennis')).toBe('🏓');
  });

  it('F-31 AK1: eigene Sportarten bekommen ein neutrales Emoji', () => {
    expect(sportEmoji('Padel')).toBe('🏅');
    expect(sportEmoji('')).toBe('🏅');
  });
});
