import { describe, expect, it } from 'vitest';
import { demoContactText, resolveResponsiblePerson } from './responsible-person';

describe('F-33 Fassung 2: verantwortliche Person aus dem Konto', () => {
  it('F-33 AK8: Konto mit E-Mail liefert Anzeigename als Name und E-Mail als Kontakt', () => {
    expect(resolveResponsiblePerson({ id: 'konto-sam', displayName: 'Sam', email: 'sam@example.org' })).toEqual({
      responsibleName: 'Sam',
      contact: 'sam@example.org',
    });
  });

  it('F-33 AK8: Demo-Konto ohne E-Mail liefert den Kontakt "Demo-Konto ohne E-Mail"', () => {
    expect(resolveResponsiblePerson({ id: 'lea', displayName: 'Lea', email: null })).toEqual({
      responsibleName: 'Lea',
      contact: 'Demo-Konto ohne E-Mail',
    });
    expect(demoContactText).toBe('Demo-Konto ohne E-Mail');
  });
});
