// Speichert verbuchte Zahlungen im dauerhaften Browser-Speicher des Demo-Modus (F-64, Ausnahme von ADR-0010 laut ADR-0015).
import type { CheckoutIntent } from '../payments/checkout-intent';
import type { ParticipantEntry, SportEvent } from '../events/event-model';
import { findShareError } from '../payments/cost-split';
import { listFriendCandidates } from '../payments/friend-split';
import { finalPriceMessages } from '../payments/final-price';
import { PaymentError } from '../payments/payment-error';
import { paymentMessages } from '../payments/payment-messages';
import { findPaymentPlanError, type PaymentPlan } from '../payments/payment-plan';
import { checkInvitationChange, checkShareChange } from '../payments/share-change';
import { bookingMessages } from '../venues/booking-status';
import type { BookingRequest } from '../venues/venue-model';
import { demoPeople, isDemoPerson } from '../events/demo-people';
import type { BookingInfo, PaymentRecord, PaymentShare, ShareInvitation } from '../payments/payment-model';
import { venueAccessMessages } from '../venues/venue-error';
import { readJson, type KeyValueStorage } from './key-value-storage';
import type { LocalSession } from './local-session';
import type { BookingPaymentSummary, PaymentRepository } from './payment-repository';
import type { VenueRepository } from './venue-repository';

const paymentsKey = 'sportmate.payments';
const plansKey = 'sportmate.payment-plans';
const sharesKey = 'sportmate.payment-shares';
const invitationsKey = 'sportmate.payment-invitations';
const intentsKey = 'sportmate.checkout-intents';

/** Gespeicherte Kurzinfo einer Einladung; `organizerId` dient nur dazu, der organisierenden Person keine Einladung zu zeigen. */
type StoredInvitation = BookingInfo & { organizerId: string };

/** Zugriff auf Sitzung, Buchungen und Treffen, den das Aufteilen braucht (verdrahtet in `buildLocalServices`). */
export type SplitContext = {
  /** Konto der angemeldeten Person, `null` für Gäste. */
  getViewerId(): string | null;
  findBooking(bookingId: string): BookingRequest | undefined;
  /** Treffen der angemeldeten Person, die an die Buchung gekoppelt sind. */
  listLinkedEvents(bookingId: string): Promise<SportEvent[]>;
  listParticipants(eventId: string): Promise<ParticipantEntry[]>;
};

function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPaymentPlan(value: unknown): value is PaymentPlan {
  if (!isRecord(value)) return false;
  return value.mode === 'full' || (value.mode === 'deposit' && typeof value.depositPercent === 'number');
}

function isPaymentShare(value: unknown): value is PaymentShare {
  if (!isRecord(value)) return false;
  return typeof value.userId === 'string' && typeof value.displayName === 'string' && typeof value.amountCents === 'number';
}

function isStoredInvitation(value: unknown): value is StoredInvitation {
  if (!isRecord(value)) return false;
  return ['venueName', 'startsAt', 'endsAt', 'organizerName', 'organizerId'].every((key) => typeof value[key] === 'string');
}

function isCheckoutIntent(value: unknown): value is CheckoutIntent {
  if (!isRecord(value)) return false;
  const texts = ['sessionId', 'bookingId', 'payerId', 'venueName', 'startsAt', 'endsAt', 'createdAt'];
  return texts.every((key) => typeof value[key] === 'string') && typeof value.amountCents === 'number';
}

function isPaymentRecord(value: unknown): value is PaymentRecord {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<PaymentRecord>;
  return (
    typeof candidate.checkoutSessionId === 'string' &&
    typeof candidate.bookingId === 'string' &&
    typeof candidate.payerId === 'string' &&
    typeof candidate.amountCents === 'number'
  );
}

/**
 * Zahlungen im `localStorage` (Schlüssel `sportmate.payments`). Verbuchen ist je `checkoutSessionId` idempotent.
 * Eingaben: dauerhafter Speicher. Beschädigte Daten oder Einträge werden übersprungen.
 * Feature: F-64
 */
export class LocalPaymentRepository implements PaymentRepository {
  private readonly storage: KeyValueStorage;
  private readonly context: SplitContext | undefined;
  private readonly session: LocalSession | undefined;
  private readonly venues: VenueRepository | undefined;
  private readonly now: (() => Date) | undefined;

  constructor(options: { storage: KeyValueStorage; context?: SplitContext; session?: LocalSession; venues?: VenueRepository; now?: () => Date }) {
    this.storage = options.storage;
    this.context = options.context;
    this.session = options.session;
    this.venues = options.venues;
    this.now = options.now;
  }

  /** Zahlungen der Buchung in Verbuchungsreihenfolge. Fehlerfälle: keine, beschädigter Speicher ergibt eine leere Liste. */
  async listPayments(bookingId: string): Promise<PaymentRecord[]> {
    return this.readAll().filter((payment) => payment.bookingId === bookingId);
  }

  /**
   * Verbucht die Zahlung; eine bekannte `checkoutSessionId` ändert nichts (der erste Zeitpunkt bleibt). Rückgabe: die gespeicherte Zahlung.
   * Mit Uhr (`now`) werden Zeitpunkt und Anzeigename der zahlenden Person (Demoperson oder angemeldete Person) mitgespeichert (F-78 AK1).
   */
  async recordPayment(payment: PaymentRecord): Promise<PaymentRecord> {
    const all = this.readAll();
    const existing = all.find((entry) => entry.checkoutSessionId === payment.checkoutSessionId);
    if (existing) return existing;
    const stamped = this.stamp(payment);
    this.storage.setItem(paymentsKey, JSON.stringify([...all, stamped]));
    return stamped;
  }

  private stamp(payment: PaymentRecord): PaymentRecord {
    if (!this.now) return payment;
    const sessionUser = this.session?.getUser();
    const payerName = isDemoPerson(payment.payerId) ? demoPeople[payment.payerId] : sessionUser?.id === payment.payerId ? sessionUser.displayName : undefined;
    return { ...payment, paidAt: this.now().toISOString(), ...(payerName ? { payerName } : {}) };
  }

  /** Gespeicherte Zahlungsart der Buchung; ohne gültigen Eintrag `{ mode: 'full' }`. */
  async getPaymentPlan(bookingId: string): Promise<PaymentPlan> {
    const stored = this.readPlans()[bookingId];
    return isPaymentPlan(stored) && findPaymentPlanError(stored, []) === null ? stored : { mode: 'full' };
  }

  /**
   * Speichert die Zahlungsart. Fehlerfälle: `PaymentError` bei ungültigem Prozentwert (AK3) oder wenn schon gezahlt wurde (AK5).
   * Ob die Anzahlung für den Anteil groß genug ist (AK4), prüft die Oberfläche, die den Anteil kennt.
   */
  async savePaymentPlan(bookingId: string, plan: PaymentPlan): Promise<PaymentPlan> {
    if ((await this.listPayments(bookingId)).length > 0) throw new PaymentError(paymentMessages.planLocked);
    const message = findPaymentPlanError(plan, []);
    if (message !== null) throw new PaymentError(message);
    this.storage.setItem(plansKey, JSON.stringify({ ...this.readPlans(), [bookingId]: plan }));
    return plan;
  }

  /** Gespeicherte Anteile der Buchung in der gespeicherten Reihenfolge; leer ohne Aufteilung oder bei beschädigtem Speicher. */
  async listShares(bookingId: string): Promise<PaymentShare[]> {
    const stored = readJson(this.storage, sharesKey, isRecord)?.[bookingId];
    return Array.isArray(stored) && stored.every(isPaymentShare) ? stored : [];
  }

  /**
   * Speichert die Aufteilung der Buchung, wenn `checkShareChange` und `findShareError` nichts beanstanden.
   * Mit Kurzinfo (F-73) braucht es kein gekoppeltes Treffen: die gewählten Freunde sind Demo-Personen, ihre Kurzinfo wird mitgespeichert.
   * Fehlerfälle: `PaymentError` mit der Meldung der Prüfung (nichts wird gespeichert); `Error`, wenn der Zugriff auf Treffen fehlt.
   */
  async saveShares(bookingId: string, shares: PaymentShare[], invitation?: BookingInfo): Promise<PaymentShare[]> {
    const context = this.context;
    if (!context) throw new Error('Das Aufteilen braucht Zugriff auf Buchungen und Treffen.');
    const booking = context.findBooking(bookingId);
    if (!booking) throw new PaymentError(bookingMessages.notFound);
    const viewerId = context.getViewerId() ?? '';
    const linkedEvents = invitation ? [] : await context.listLinkedEvents(bookingId);
    const payments = await this.listPayments(bookingId);
    const blocked = invitation ? checkInvitationChange({ booking, payments, viewerId }) : checkShareChange({ booking, payments, viewerId, linkedEvents });
    if (blocked !== null) throw new PaymentError(blocked);
    if (booking.finalPriceCents === null) throw new PaymentError(finalPriceMessages.missing);
    const allowedIds = invitation ? [viewerId, ...listFriendCandidates(viewerId).map((person) => person.userId)] : (await context.listParticipants(linkedEvents[0].id)).map((entry) => entry.userId);
    const error = findShareError(booking.finalPriceCents, shares, allowedIds, await this.getPaymentPlan(bookingId));
    if (error) throw new PaymentError(error.message);
    this.storage.setItem(sharesKey, JSON.stringify({ ...(readJson(this.storage, sharesKey, isRecord) ?? {}), [bookingId]: shares }));
    if (invitation) this.storage.setItem(invitationsKey, JSON.stringify({ ...this.readInvitations(), [bookingId]: { ...invitation, organizerId: viewerId } }));
    return shares;
  }

  /** Einladungen der angemeldeten Person: eigener Anteil über 0 Cent mit Kurzinfo; ohne Anmeldung oder ohne Kontext leer. */
  async listSharesForViewer(): Promise<ShareInvitation[]> {
    const viewerId = this.context?.getViewerId();
    if (!viewerId) return [];
    const invitations: ShareInvitation[] = [];
    for (const [bookingId, stored] of Object.entries(this.readInvitations())) {
      const share = (await this.listShares(bookingId)).find((entry) => entry.userId === viewerId);
      if (!share || stored.organizerId === viewerId) continue;
      const booking = { venueName: stored.venueName, startsAt: stored.startsAt, endsAt: stored.endsAt, organizerName: stored.organizerName };
      const cancelReason = this.context?.findBooking(bookingId)?.cancelReason;
      invitations.push(cancelReason ? { bookingId, share, booking, cancelReason } : { bookingId, share, booking });
    }
    return invitations;
  }

  /**
   * Zahlungsstand der bestätigten Buchungen einer Halle für ihre Betreiberin (F-70, NFR-7: nur Beträge je Buchung, nur Namen, Beträge und Zeitpunkte, keine Konten).
   * Fehlerfälle: `PaymentError` für Gäste und für Personen, die die Halle nicht betreiben; `Error`, wenn Sitzung oder Hallenzugriff fehlen.
   */
  async listPaymentStatesForVenue(venueId: string): Promise<BookingPaymentSummary[]> {
    const { session, venues } = this;
    if (!session || !venues) throw new Error('Der Zahlungsstand braucht Sitzung und Hallenzugriff.');
    if (!session.getUser()) throw new PaymentError(venueAccessMessages.authRequired);
    const venue = await venues.getVenue(venueId);
    if (!venue?.isViewerOperator) throw new PaymentError(paymentMessages.notVenueOperator);
    const confirmed = (await venues.listOperatorRequests()).filter((request) => request.venueId === venueId && request.status === 'confirmed');
    return Promise.all(
      confirmed.map(async (request) => {
        const records = await this.listPayments(request.id);
        const payments = records.map((record) => ({ payerName: record.payerName, amountCents: record.amountCents, paidAt: record.paidAt }));
        return { bookingId: request.id, targetCents: request.finalPriceCents, paidCents: records.reduce((sum, payment) => sum + payment.amountCents, 0), payments };
      }),
    );
  }

  /** Speichert den Merkzettel (F-79 AK2); dieselbe `sessionId` ersetzt den alten Eintrag. Rückgabe: der Merkzettel. */
  async saveIntent(intent: CheckoutIntent): Promise<CheckoutIntent> {
    const others = this.readIntents().filter((entry) => entry.sessionId !== intent.sessionId);
    this.storage.setItem(intentsKey, JSON.stringify([...others, intent]));
    return intent;
  }

  /** Alle Merkzettel (F-79 AK2); beschädigter Speicher oder Einträge ohne gültige Form ergeben eine leere bzw. kürzere Liste. */
  async listIntents(): Promise<CheckoutIntent[]> {
    return this.readIntents();
  }

  /** Löscht den Merkzettel der Session (F-79 AK2); eine unbekannte Session ändert nichts. */
  async removeIntent(sessionId: string): Promise<void> {
    this.storage.setItem(intentsKey, JSON.stringify(this.readIntents().filter((entry) => entry.sessionId !== sessionId)));
  }

  private readIntents(): CheckoutIntent[] {
    return (readJson(this.storage, intentsKey, isList) ?? []).filter(isCheckoutIntent);
  }

  private readInvitations(): Record<string, StoredInvitation> {
    const stored = readJson(this.storage, invitationsKey, isRecord) ?? {};
    return Object.fromEntries(Object.entries(stored).filter((entry): entry is [string, StoredInvitation] => isStoredInvitation(entry[1])));
  }

  private readPlans(): Record<string, unknown> {
    return readJson(this.storage, plansKey, isRecord) ?? {};
  }

  private readAll(): PaymentRecord[] {
    return (readJson(this.storage, paymentsKey, isList) ?? []).filter(isPaymentRecord);
  }
}
