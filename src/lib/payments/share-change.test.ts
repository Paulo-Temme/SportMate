import { describe, expect, it } from 'vitest';
import { createSampleStoredEvents } from '../../../tests/fixtures/sample-events';
import { buildBooking } from '../../../tests/fixtures/sample-venues';
import type { SportEvent } from '../events/event-model';
import { toViewerEvent } from '../events/stored-event';
import type { PaymentRecord } from './payment-model';
import { checkShareChange } from './share-change';

const booking = buildBooking({ id: 'demo-anfrage-lea', status: 'confirmed', requesterId: 'lea', finalPriceCents: 5000 });
const linkedEvent: SportEvent = { ...toViewerEvent(createSampleStoredEvents()[0], 'lea'), id: 'demo-badminton-testdaten', bookingId: 'demo-anfrage-lea' };
const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };

function check(overrides: { booking?: typeof booking; payments?: PaymentRecord[]; viewerId?: string; linkedEvents?: SportEvent[] } = {}) {
  return checkShareChange({ booking, payments: [], viewerId: 'lea', linkedEvents: [linkedEvent], ...overrides });
}

describe('F-66 AK10 bis AK13, AK19, AK20: checkShareChange', () => {
  it('F-66 AK10: bestätigte Buchung, anfragende Person, ein Treffen, keine Zahlung ist erlaubt', () => {
    expect(check()).toBeNull();
  });

  it.each(['requested', 'declined', 'cancelled'] as const)('F-66 AK10: Status %s meldet „Aufteilen ist erst nach der Bestätigung durch den Betreiber möglich.“', (status) => {
    expect(check({ booking: { ...booking, status } })).toBe('Aufteilen ist erst nach der Bestätigung durch den Betreiber möglich.');
  });

  it('F-66 AK11: Tom ist nicht die anfragende Person', () => {
    expect(check({ viewerId: 'tom' })).toBe('Nur die organisierende Person teilt die Kosten auf.');
  });

  it('F-66 AK12: ohne Treffen mit dieser bookingId lautet die Meldung „Koppel zuerst …“', () => {
    const message = 'Koppel zuerst ein Treffen an diese Buchung, dann kannst du die Kosten aufteilen.';
    expect(check({ linkedEvents: [] })).toBe(message);
    expect(check({ linkedEvents: [{ ...linkedEvent, bookingId: 'andere-buchung' }] })).toBe(message);
    expect(check({ linkedEvents: [{ ...linkedEvent, bookingId: undefined }] })).toBe(message);
  });

  it('F-66 AK13: nach der ersten Zahlung lässt sich die Aufteilung nicht mehr ändern', () => {
    expect(check({ payments: [payment] })).toBe('Die Aufteilung lässt sich nach der ersten Zahlung nicht mehr ändern.');
  });

  it('F-66 AK13: eine Zahlung zu einer anderen Buchung sperrt nicht', () => {
    expect(check({ payments: [{ ...payment, bookingId: 'andere' }] })).toBeNull();
  });

  it('F-66 AK19: zwei gekoppelte Treffen sperren das Aufteilen', () => {
    expect(check({ linkedEvents: [linkedEvent, { ...linkedEvent, id: 'zweites-treffen' }] })).toBe(
      'An diese Buchung sind mehrere Treffen gekoppelt. Aufteilen geht nur bei genau einem Treffen.',
    );
  });

  it('F-66 AK20: ein abgesagtes gekoppeltes Treffen sperrt das Aufteilen', () => {
    expect(check({ linkedEvents: [{ ...linkedEvent, status: 'cancelled' }] })).toBe('Das Treffen ist abgesagt.');
  });
});
