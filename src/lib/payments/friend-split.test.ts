// Tests zur Aufteilung auf Freunde (F-73 AK2, AK4).
import { describe, expect, it } from 'vitest';
import { buildFriendShares, listFriendCandidates } from './friend-split';

describe('F-73 AK2: buildFriendShares', () => {
  it('F-73 AK2: 10001 Cent auf Lea, Tom, Alex ergibt 3334, 3334, 3333 in dieser Reihenfolge', () => {
    expect(buildFriendShares(10001, 'lea', ['tom', 'alex'])).toEqual({
      ok: true,
      shares: [
        { userId: 'lea', displayName: 'Lea', amountCents: 3334 },
        { userId: 'tom', displayName: 'Tom', amountCents: 3334 },
        { userId: 'alex', displayName: 'Alex', amountCents: 3333 },
      ],
    });
  });

  it('F-73 AK2: die Freunde stehen in Auswahlreihenfolge hinter der organisierenden Person', () => {
    const result = buildFriendShares(6000, 'lea', ['nora', 'tom']);
    expect(result.ok && result.shares.map((entry) => entry.userId)).toEqual(['lea', 'nora', 'tom']);
  });

  it('F-73 AK2: 0 Freunde ergeben „Wähle mindestens eine Person.“', () => {
    expect(buildFriendShares(5000, 'lea', [])).toEqual({ ok: false, message: 'Wähle mindestens eine Person.' });
  });

  it('F-73 AK2: doppelte Kennungen werden abgelehnt', () => {
    expect(buildFriendShares(5000, 'lea', ['tom', 'tom'])).toEqual({ ok: false, message: 'Tom ist mehrfach gewählt.' });
  });

  it('F-73 AK2: die organisierende Person selbst wird abgelehnt', () => {
    expect(buildFriendShares(5000, 'lea', ['lea'])).toEqual({ ok: false, message: 'Lea organisiert die Buchung und zahlt ohnehin mit.' });
  });

  it('F-73 AK2: unbekannte Kennungen werden abgelehnt', () => {
    expect(buildFriendShares(5000, 'lea', ['__proto__'])).toEqual({ ok: false, message: 'Die Person „__proto__“ ist nicht bekannt.' });
  });
});

describe('F-73 AK4: listFriendCandidates', () => {
  it('F-73 AK4: Tom, Alex, Kim, Sam, Nora, Emi, ohne Lea und ohne das Hallenkonto', () => {
    expect(listFriendCandidates('lea').map((person) => person.displayName)).toEqual(['Tom', 'Alex', 'Kim', 'Sam', 'Nora', 'Emi']);
  });
});
