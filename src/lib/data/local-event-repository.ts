// Treffen im Browser speichern, mit Demodaten befüllt, optional an Hallenbuchungen gekoppelt. Voll nutzbar ohne Server (F-00, F-32, F-50).
import { createDemoEvents, createDemoPastEvents } from '../events/demo-events';
import { createEvent as buildEvent } from '../events/event-creation';
import { EventError } from '../events/event-error';
import { emptyFilters, type EventFilters, type EventInput, type ParticipantEntry, type SportEvent } from '../events/event-model';
import { searchEvents, toBerlinDay } from '../events/event-search';
import { addParticipant, cancelEvent, removeParticipant } from '../events/participation';
import { describeOverlap, findOverlappingEvent } from '../events/time-overlap';
import { isMember, listVisibleParticipants, toViewerEvent, type EventMember, type StoredEvent } from '../events/stored-event';
import { haveSharedEvent, moderationMessages, removeBlockedFromUpcoming } from '../moderation/moderation-model';
import { findBookingLinkError, isBookingLinkActive } from '../venues/booking-link';
import type { BookingRequest } from '../venues/venue-model';
import type { EventRepository } from './event-repository';
import { createMemoryStorage, readJson, type KeyValueStorage } from './key-value-storage';
import { LocalSession } from './local-session';

/** Austauschbare Abhängigkeiten, damit Tests Zeit, Kennungen, Speicher und angemeldete Person festlegen können. */
export type LocalEventRepositoryOptions = {
  storage?: KeyValueStorage;
  session?: LocalSession;
  now?: () => Date;
  createId?: () => string;
  /** Liefert eine Hallenbuchung für die Kopplung (F-50); ohne Angabe gibt es keine Buchungen. */
  findBooking?: (bookingId: string) => BookingRequest | undefined;
  /** Sperren und Blockierungen (F-63); ohne Angabe ist niemand gesperrt oder blockiert. */
  moderation?: { isBanned: (userId: string) => boolean; isBlocked: (blockerId: string, blockedId: string) => boolean };
};

/** Gespeicherter Stand. `seededOn` ist der Berliner Tag, an dem die Demotreffen erzeugt wurden. */
type StoredState = { version: 2; seededOn: string; events: StoredEvent[] };

const storageKey = 'sportmate.events.v2';
const demoIdPrefix = 'demo-';

function isStoredState(value: unknown): value is StoredState {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<StoredState>;
  return candidate.version === 2 && typeof candidate.seededOn === 'string' && Array.isArray(candidate.events);
}

/**
 * Lokale Umsetzung von `EventRepository`. Speichert alle Treffen unter einem Schlüssel als JSON.
 * Demotreffen werden an jedem neuen Tag frisch erzeugt, damit "heute" und "morgen" stimmen;
 * selbst angelegte Treffen bleiben erhalten. Die angemeldete Person kommt aus der geteilten `LocalSession`.
 * Feature: F-00, F-32
 */
export class LocalEventRepository implements EventRepository {
  private readonly storage: KeyValueStorage;
  private readonly session: LocalSession;
  private readonly now: () => Date;
  private readonly createId: () => string;
  private readonly findBooking: (bookingId: string) => BookingRequest | undefined;
  private readonly moderation: NonNullable<LocalEventRepositoryOptions['moderation']>;

  constructor(options: LocalEventRepositoryOptions = {}) {
    this.storage = options.storage ?? createMemoryStorage();
    this.session = options.session ?? new LocalSession();
    this.now = options.now ?? (() => new Date());
    this.createId = options.createId ?? (() => crypto.randomUUID());
    this.findBooking = options.findBooking ?? (() => undefined);
    this.moderation = options.moderation ?? { isBanned: () => false, isBlocked: () => false };
  }

  async getCurrentUserId(): Promise<string | null> {
    return this.session.getUser()?.id ?? null;
  }

  async listEvents(filters: EventFilters = emptyFilters): Promise<SportEvent[]> {
    const viewerId = await this.getCurrentUserId();
    const events = this.readState().events.map((event) => this.toLinkedViewerEvent(event, viewerId));
    return searchEvents(events, filters, this.now());
  }

  async getEvent(eventId: string): Promise<SportEvent | null> {
    const stored = this.findStored(eventId);
    return stored ? this.toLinkedViewerEvent(stored, await this.getCurrentUserId()) : null;
  }

  async createEvent(input: EventInput): Promise<SportEvent> {
    const state = this.readState();
    const viewer = this.readViewer();
    this.requireNotBanned(viewer.id);
    const created = buildEvent(input, viewer, this.createId(), this.now());
    this.requireBookingLink(input, viewer.id);
    this.requireNoOverlap(created, state.events, viewer.id);
    this.writeState({ ...state, events: [...state.events, created] });
    return this.toLinkedViewerEvent(created, viewer.id);
  }

  async joinEvent(eventId: string): Promise<SportEvent> {
    return this.updateEvent(eventId, (event, viewer, events) => {
      if (!isMember(event, viewer.id)) this.requireMayJoin(event, viewer.id);
      const joined = addParticipant(event, viewer, this.now());
      if (joined !== event) this.requireNoOverlap(event, events, viewer.id);
      return joined;
    });
  }

  async leaveEvent(eventId: string): Promise<SportEvent> {
    return this.updateEvent(eventId, (event, viewer) => removeParticipant(event, viewer.id, this.now()));
  }

  async cancelEvent(eventId: string): Promise<SportEvent> {
    return this.updateEvent(eventId, (event, viewer) => cancelEvent(event, viewer.id, this.now()));
  }

  async listParticipants(eventId: string): Promise<ParticipantEntry[]> {
    const stored = this.findStored(eventId);
    return stored ? listVisibleParticipants(stored, await this.getCurrentUserId()) : [];
  }

  /**
   * Prüft, ob zwei Personen gemeinsam in einem Treffen waren oder sind.
   * Eingaben: zwei Kennungen. Rückgabe: `true` bei gemeinsamem Treffen. Fehler: keine.
   * Feature: F-63 AK6
   */
  hasSharedEvent(firstId: string, secondId: string): boolean {
    return haveSharedEvent(this.readState().events, firstId, secondId);
  }

  /**
   * Entfernt eine blockierte Person aus den kommenden Treffen der blockierenden Person.
   * Eingaben: Kennung der blockierenden und der blockierten Person. Rückgabe: keine. Fehler: keine.
   * Feature: F-63 AK2
   */
  removeFromUpcomingEvents(blockerId: string, blockedId: string): void {
    const state = this.readState();
    this.writeState({ ...state, events: removeBlockedFromUpcoming(state.events, blockerId, blockedId, this.now()) });
  }

  /** Gesperrte Konten dürfen nichts erstellen oder beitreten (F-63 AK8). */
  private requireNotBanned(userId: string): void {
    if (userId !== '' && this.moderation.isBanned(userId)) throw new EventError(moderationMessages.accountBanned);
  }

  /** Beitritt verlangt: nicht gesperrt und nicht vom Organisator blockiert (F-63 AK1, AK8). */
  private requireMayJoin(event: StoredEvent, userId: string): void {
    this.requireNotBanned(userId);
    if (userId !== '' && event.organizerId && this.moderation.isBlocked(event.organizerId, userId)) throw new EventError(moderationMessages.joinBlocked);
  }

  /** Angemeldete Person als Teilnehmende; bei Gästen leere Kennung (die Fachregeln lehnen dann ab). */
  private readViewer(): EventMember {
    const user = this.session.getUser();
    return user ? { id: user.id, displayName: user.displayName } : { id: '', displayName: '' };
  }

  private findStored(eventId: string): StoredEvent | undefined {
    return this.readState().events.find((event) => event.id === eventId);
  }

  private updateEvent(eventId: string, change: (event: StoredEvent, viewer: EventMember, events: readonly StoredEvent[]) => StoredEvent): SportEvent {
    const state = this.readState();
    const current = state.events.find((event) => event.id === eventId);
    if (!current) throw new EventError('Dieses Treffen gibt es nicht.');
    const viewer = this.readViewer();
    const updated = change(current, viewer, state.events);
    const events = state.events.map((event) => (event.id === eventId ? updated : event));
    this.writeState({ ...state, events });
    return this.toLinkedViewerEvent(updated, viewer.id);
  }

  /** Prüft gegen die eigenen nicht abgesagten Treffen (Mitglied in `participants`). Fehler: `EventError` mit Titel (F-53). */
  private requireNoOverlap(target: StoredEvent, events: readonly StoredEvent[], viewerId: string): void {
    const clash = findOverlappingEvent(target, events.filter((event) => isMember(event, viewerId)));
    if (clash) throw new EventError(describeOverlap(clash));
  }

  /** Prüft die Kopplung an eine Hallenbuchung (F-50). Fehler: `EventError` am Feld Beginn. */
  private requireBookingLink(input: EventInput, viewerId: string): void {
    if (!input.bookingId) return;
    const message = findBookingLinkError(input, this.findBooking(input.bookingId), viewerId);
    if (message) throw new EventError(message, 'startsAt');
  }

  /** Sicht einer Person; eine stornierte oder unbekannte Buchung gilt nicht mehr als gekoppelt (F-50 AK5). */
  private toLinkedViewerEvent(event: StoredEvent, viewerId: string | null): SportEvent {
    const viewed = toViewerEvent(event, viewerId);
    if (!viewed.bookingId || isBookingLinkActive(this.findBooking(viewed.bookingId))) return viewed;
    const withoutBooking = { ...viewed };
    delete withoutBooking.bookingId;
    return withoutBooking;
  }

  private readState(): StoredState {
    const today = toBerlinDay(this.now());
    const stored = readJson(this.storage, storageKey, isStoredState);
    if (stored && stored.seededOn === today) return stored;
    const ownEvents = stored ? stored.events.filter((event) => !event.id.startsWith(demoIdPrefix)) : [];
    const fresh: StoredState = { version: 2, seededOn: today, events: [...createDemoEvents(this.now()), ...createDemoPastEvents(this.now()), ...ownEvents] };
    this.writeState(fresh);
    return fresh;
  }

  private writeState(state: StoredState): void {
    this.storage.setItem(storageKey, JSON.stringify(state));
  }
}
