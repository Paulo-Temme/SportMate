// Hallen, Betreiberrolle und Anfragen im Demo-Modus: Hallen im Arbeitsspeicher, Anfragen und Rollen im dauerhaften Speicher (F-42, F-43, F-33, F-35, F-40, F-32, F-81).
import type { AuthUser } from '../auth/auth-user';
import { createBookingRequest } from '../venues/booking-creation';
import { findDuplicateRequest } from '../venues/booking-duplicate';
import { bookingMessages, cancelBooking, confirmBooking, declineBooking } from '../venues/booking-status';
import { bookingInputMessages } from '../venues/booking-validation';
import { resolveResponsiblePerson } from '../venues/responsible-person';
import { createDemoVenues, demoOperatorIds, toViewerVenue, type StoredVenue } from '../venues/demo-venues';
import { VenueError, venueAccessMessages } from '../venues/venue-error';
import type { BookingDecision, BookingRequest, BookingRequestInput, OccupancyBlock, OperatorRequestView, Venue, VenueInput } from '../venues/venue-model';
import { toOccupancyBlocks, toOperatorRequestView } from '../venues/operator-view';
import { validateVenueInput } from '../venues/venue-validation';
import { createMemoryStorage, readJson, type KeyValueStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import type { VenueRepository } from './venue-repository';

/** Austauschbare Abhängigkeiten für Tests: Speicher, Sitzung, Zeit, Kennungen. */
export type LocalVenueRepositoryOptions = {
  /** Hallen (Arbeitsspeicher, Neuladen = Ausgangszustand, ADR-0010). */
  storage?: KeyValueStorage;
  /** Rollen und Anfragen (im Browser localStorage, damit sie ein Neuladen überstehen, F-81). */
  persistent?: KeyValueStorage;
  session?: LocalSession;
  now?: () => Date;
  createId?: () => string;
};

type StoredState = { venues: StoredVenue[]; requests: BookingRequest[] };
type StoredVenues = { version: 3; venues: StoredVenue[] };

const venuesKey = 'sportmate.venues.v3';
const requestsKey = 'sportmate.booking-requests.v1';
const operatorsKey = 'sportmate.operators.v1';

function isStoredVenues(value: unknown): value is StoredVenues {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<StoredVenues>;
  return candidate.version === 3 && Array.isArray(candidate.venues);
}

function isRequestList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isStoredRequest(value: unknown): value is BookingRequest {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<BookingRequest>;
  return [candidate.id, candidate.venueId, candidate.requesterId, candidate.startsAt, candidate.endsAt].every((field) => typeof field === 'string');
}

function isIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function byStart(first: BookingRequest, second: BookingRequest): number {
  return Date.parse(first.startsAt) - Date.parse(second.startsAt);
}

function byName(first: Venue, second: Venue): number {
  return first.name.localeCompare(second.name, 'de');
}

function cancelForDeletedVenue(request: BookingRequest): BookingRequest {
  const isOpen = request.status === 'requested' || request.status === 'confirmed';
  return isOpen ? { ...request, status: 'cancelled', cancelReason: 'venue_deleted' } : request;
}

function trimVenueInput(input: VenueInput): VenueInput {
  return {
    ...input,
    name: input.name.trim(),
    address: input.address.trim(),
    cancellationTerms: input.cancellationTerms.trim(),
    houseRules: input.houseRules.trim(),
    sports: [...input.sports],
    equipment: input.equipment.map((item) => item.trim()),
    openingHours: input.openingHours.map((slot) => ({ ...slot })),
  };
}

/**
 * Demo-Umsetzung von `VenueRepository`. Wer handelt, kommt aus der geteilten `LocalSession`.
 * Feature: F-43
 */
export class LocalVenueRepository implements VenueRepository {
  private readonly storage: KeyValueStorage;
  private readonly persistent: KeyValueStorage;
  private readonly session: LocalSession;
  private readonly now: () => Date;
  private readonly createId: () => string;

  constructor(options: LocalVenueRepositoryOptions = {}) {
    this.storage = options.storage ?? createMemoryStorage();
    this.persistent = options.persistent ?? createMemoryStorage();
    this.session = options.session ?? new LocalSession();
    this.now = options.now ?? (() => new Date());
    this.createId = options.createId ?? (() => crypto.randomUUID());
  }

  async listVenues(): Promise<Venue[]> {
    const viewerId = this.readViewerId();
    return this.readState()
      .venues.map((venue) => toViewerVenue(venue, viewerId))
      .sort(byName);
  }

  async getVenue(venueId: string): Promise<Venue | null> {
    const stored = this.readState().venues.find((venue) => venue.id === venueId);
    return stored ? toViewerVenue(stored, this.readViewerId()) : null;
  }

  async listOwnVenues(): Promise<Venue[]> {
    return (await this.listVenues()).filter((venue) => venue.isViewerOperator);
  }

  async isOperator(): Promise<boolean> {
    const viewerId = this.readViewerId();
    return viewerId !== null && this.readOperatorIds().includes(viewerId);
  }

  /** Demo-Umschalter „Demo: als Betreiber ansehen“ (nur Demo-Modus, F-42 AK4). Fehler: Gast. */
  async setDemoOperatorRole(enabled: boolean): Promise<void> {
    const viewerId = this.requireViewer().id;
    const others = this.readOperatorIds().filter((id) => id !== viewerId);
    this.persistent.setItem(operatorsKey, JSON.stringify(enabled ? [...others, viewerId] : others));
  }

  async saveVenue(input: VenueInput, venueId?: string): Promise<Venue> {
    const viewer = this.requireViewer();
    if (!(await this.isOperator())) throw new VenueError(venueAccessMessages.operatorRoleRequired);
    validateVenueInput(input);
    const state = this.readState();
    const values = trimVenueInput(input);
    const saved = venueId ? this.changeVenue(state.venues, venueId, viewer.id, values) : this.buildVenue(viewer, values);
    const venues = venueId ? state.venues.map((venue) => (venue.id === venueId ? saved : venue)) : [...state.venues, saved];
    this.writeState({ ...state, venues });
    return toViewerVenue(saved, viewer.id);
  }

  /**
   * Demo-Modus: löscht eine eigene Halle. Offene Anfragen (angefragt, bestätigt) werden storniert mit Grund `venue_deleted`;
   * abgelehnte und stornierte bleiben. Fehler: Gast, unbekannte oder fremde Halle. Feature: F-77
   */
  async deleteVenue(venueId: string): Promise<void> {
    const viewer = this.requireViewer();
    const state = this.readState();
    const venue = state.venues.find((candidate) => candidate.id === venueId);
    if (!venue) throw new VenueError(venueAccessMessages.venueNotFound);
    if (venue.operatorId !== viewer.id) throw new VenueError(venueAccessMessages.notVenueOperatorDelete);
    const requests = state.requests.map((request) => (request.venueId === venueId ? cancelForDeletedVenue(request) : request));
    this.writeState({ ...state, venues: state.venues.filter((candidate) => candidate.id !== venueId), requests });
  }

  async requestBooking(input: BookingRequestInput): Promise<BookingRequest> {
    const viewer = this.requireViewer();
    const state = this.readState();
    const venue = state.venues.find((candidate) => candidate.id === input.venueId);
    if (!venue) throw new VenueError(venueAccessMessages.venueNotFound);
    const withPerson = { ...input, ...resolveResponsiblePerson(viewer) };
    const created = createBookingRequest(withPerson, toViewerVenue(venue, viewer.id), viewer.id, this.createId(), this.now());
    if (findDuplicateRequest(state.requests, withPerson, viewer.id)) throw new VenueError(bookingInputMessages.duplicateRequest, 'startsAt');
    this.writeState({ ...state, requests: [...state.requests, created] });
    return created;
  }

  async listMyRequests(): Promise<BookingRequest[]> {
    const viewerId = this.readViewerId();
    if (!viewerId) return [];
    return this.readState()
      .requests.filter((request) => request.requesterId === viewerId)
      .sort(byStart);
  }

  async listOperatorRequests(): Promise<OperatorRequestView[]> {
    const viewerId = this.readViewerId();
    if (!viewerId) return [];
    const state = this.readState();
    const ownVenueIds = new Set(state.venues.filter((venue) => venue.operatorId === viewerId).map((venue) => venue.id));
    return state.requests
      .filter((request) => ownVenueIds.has(request.venueId))
      .sort(byStart)
      .map((request) => toOperatorRequestView(request));
  }

  async decideRequest(requestId: string, decision: BookingDecision, finalPriceCents?: number): Promise<OperatorRequestView> {
    const viewer = this.requireViewer();
    const state = this.readState();
    const request = this.findRequest(state, requestId);
    const venue = state.venues.find((candidate) => candidate.id === request.venueId);
    if (!venue) throw new VenueError(venueAccessMessages.venueNotFound);
    const decided =
      decision === 'confirm'
        ? confirmBooking(request, venue, state.requests, viewer.id, this.now(), finalPriceCents)
        : declineBooking(request, venue, viewer.id, this.now());
    this.replaceRequest(state, decided);
    return toOperatorRequestView(decided);
  }

  async cancelRequest(requestId: string): Promise<BookingRequest> {
    const viewer = this.requireViewer();
    const state = this.readState();
    const cancelled = cancelBooking(this.findRequest(state, requestId), viewer.id, this.now());
    this.replaceRequest(state, cancelled);
    return cancelled;
  }

  async listOccupancy(venueId: string, fromIso: string, toIso: string): Promise<OccupancyBlock[]> {
    const state = this.readState();
    const viewerId = this.readViewerId();
    const isOperator = viewerId !== null && state.venues.some((venue) => venue.id === venueId && venue.operatorId === viewerId);
    const inRange = state.requests.filter(
      (request) => request.venueId === venueId && Date.parse(request.startsAt) < Date.parse(toIso) && Date.parse(fromIso) < Date.parse(request.endsAt),
    );
    return toOccupancyBlocks([...inRange].sort(byStart), isOperator);
  }

  /**
   * Liefert eine gespeicherte Anfrage für die Kopplung an Treffen (F-50), ohne Rechteprüfung; die Prüfung macht `booking-link`.
   * Eingaben: Kennung. Rückgabe: Anfrage oder `undefined`.
   */
  findBooking(requestId: string): BookingRequest | undefined {
    return this.readState().requests.find((request) => request.id === requestId);
  }

  private findRequest(state: StoredState, requestId: string): BookingRequest {
    const request = state.requests.find((candidate) => candidate.id === requestId);
    if (!request) throw new VenueError(bookingMessages.notFound);
    return request;
  }

  private replaceRequest(state: StoredState, changed: BookingRequest): void {
    this.writeState({ ...state, requests: state.requests.map((request) => (request.id === changed.id ? changed : request)) });
  }

  /** Angemeldete Person oder `VenueError` „Bitte zuerst anmelden.“ */
  private requireViewer(): AuthUser {
    const user = this.session.getUser();
    if (!user) throw new VenueError(venueAccessMessages.authRequired);
    return user;
  }

  private readViewerId(): string | null {
    return this.session.getUser()?.id ?? null;
  }

  /** Hallen aus dem Arbeitsspeicher (beim ersten Zugriff die Beispielhallen), Anfragen aus dem dauerhaften Speicher; Beschädigtes ergibt eine leere Liste. */
  private readState(): StoredState {
    return { venues: this.readVenues(), requests: (readJson(this.persistent, requestsKey, isRequestList) ?? []).filter(isStoredRequest) };
  }

  private readVenues(): StoredVenue[] {
    const stored = readJson(this.storage, venuesKey, isStoredVenues);
    if (stored) return stored.venues;
    const venues = createDemoVenues();
    this.storage.setItem(venuesKey, JSON.stringify({ version: 3, venues }));
    return venues;
  }

  private writeState(state: StoredState): void {
    this.storage.setItem(venuesKey, JSON.stringify({ version: 3, venues: state.venues }));
    this.persistent.setItem(requestsKey, JSON.stringify(state.requests));
  }

  private readOperatorIds(): string[] {
    return readJson(this.persistent, operatorsKey, isIdList) ?? [...demoOperatorIds];
  }

  private buildVenue(viewer: { id: string; displayName: string }, values: VenueInput): StoredVenue {
    return { ...values, id: this.createId(), operatorId: viewer.id, operatorName: viewer.displayName, isDemo: false };
  }

  private changeVenue(venues: StoredVenue[], venueId: string, viewerId: string, values: VenueInput): StoredVenue {
    const current = venues.find((venue) => venue.id === venueId);
    if (!current) throw new VenueError(venueAccessMessages.venueNotFound);
    if (current.operatorId !== viewerId) throw new VenueError(venueAccessMessages.notVenueOperator);
    return { ...current, ...values };
  }
}
