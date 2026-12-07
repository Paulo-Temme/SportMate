// Hallen und Anfragen über Supabase: Lesen aus Tabellen (RLS), Schreiben nur per RPC (F-43, F-33, F-35, F-49, ADR-0007, ADR-0012).
import type { SupabaseClient } from '@supabase/supabase-js';
import { bookingMessages } from '../venues/booking-status';
import { validateBookingInput } from '../venues/booking-validation';
import { VenueError, venueAccessMessages } from '../venues/venue-error';
import type { BookingDecision, BookingRequest, BookingRequestInput, OccupancyBlock, OperatorRequestView, Venue, VenueInput } from '../venues/venue-model';
import { toOccupancyBlocks, toOperatorRequestView } from '../venues/operator-view';
import { validateVenueInput } from '../venues/venue-validation';
import { bookingRowColumns, mapBookingRow, toRequestBookingParams, type BookingRow } from './booking-row-mapping';
import { translateVenueError } from './supabase-error-translation';
import type { VenueRepository } from './venue-repository';
import { mapVenueRow, toSaveVenueParams, venueRowColumns, type VenueRow } from './venue-row-mapping';

const loadFailedMessage = 'Die Hallen konnten nicht geladen werden. Bitte später erneut versuchen.';
const requestsFailedMessage = 'Die Anfragen konnten nicht geladen werden. Bitte später erneut versuchen.';

/**
 * Supabase-Umsetzung von `VenueRepository`. Die Datenbank ist die Sicherheitsgrenze; Prüfungen hier sind Bedienhilfe.
 * Eingaben: Supabase-Client. Fehler: Fachfehler als `VenueError`, Lade-/Netzfehler als `Error`.
 * Feature: F-43
 */
export class SupabaseVenueRepository implements VenueRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async listVenues(): Promise<Venue[]> {
    const viewerId = await this.readUserId();
    const { data, error } = await this.client.from('venues').select(venueRowColumns).order('name');
    if (error) throw new Error(loadFailedMessage);
    // Grenze zu Supabase: Form der Zeilen durch `venueRowColumns` festgelegt (REV-13).
    return (data as unknown as VenueRow[]).map((row) => mapVenueRow(row, viewerId));
  }

  async getVenue(venueId: string): Promise<Venue | null> {
    const viewerId = await this.readUserId();
    const { data, error } = await this.client.from('venues').select(venueRowColumns).eq('id', venueId).maybeSingle();
    if (error) throw new Error(loadFailedMessage);
    return data ? mapVenueRow(data as unknown as VenueRow, viewerId) : null;
  }

  async listOwnVenues(): Promise<Venue[]> {
    const viewerId = await this.readUserId();
    if (!viewerId) return [];
    const { data, error } = await this.client.from('venues').select(venueRowColumns).eq('operator_id', viewerId).order('name');
    if (error) throw new Error(loadFailedMessage);
    return (data as unknown as VenueRow[]).map((row) => mapVenueRow(row, viewerId));
  }

  async isOperator(): Promise<boolean> {
    const viewerId = await this.readUserId();
    if (!viewerId) return false;
    const { data, error } = await this.client.from('profiles').select('is_operator').eq('id', viewerId).maybeSingle();
    if (error) throw new Error(loadFailedMessage);
    return (data as { is_operator: boolean } | null)?.is_operator === true;
  }

  async setOperator(enabled: boolean): Promise<void> {
    await this.requireUserId();
    const { error } = await this.client.rpc('set_operator_role', { p_enabled: enabled });
    if (error) throw translateVenueError(error);
  }

  async saveVenue(input: VenueInput, venueId?: string): Promise<Venue> {
    await this.requireUserId();
    validateVenueInput(input);
    const { data, error } = await this.client.rpc('save_venue', toSaveVenueParams(input, venueId ?? null));
    if (error) throw translateVenueError(error);
    const saved = await this.getVenue((data as { id: string }).id);
    if (!saved) throw new VenueError(venueAccessMessages.venueNotFound);
    return saved;
  }

  async requestBooking(input: BookingRequestInput): Promise<BookingRequest> {
    await this.requireUserId();
    const venue = await this.getVenue(input.venueId);
    if (!venue) throw new VenueError(venueAccessMessages.venueNotFound);
    validateBookingInput(input, venue, new Date());
    const { data, error } = await this.client.rpc('request_booking', toRequestBookingParams(input));
    if (error) throw translateVenueError(error);
    return mapBookingRow(data as BookingRow, venue.name);
  }

  async listMyRequests(): Promise<BookingRequest[]> {
    const viewerId = await this.readUserId();
    if (!viewerId) return [];
    const { data, error } = await this.client.from('booking_requests').select(bookingRowColumns).eq('requester_id', viewerId).order('starts_at');
    if (error) throw new Error(requestsFailedMessage);
    return (data as unknown as BookingRow[]).map((row) => mapBookingRow(row));
  }

  async listOperatorRequests(): Promise<OperatorRequestView[]> {
    const ownVenueIds = (await this.listOwnVenues()).map((venue) => venue.id);
    if (ownVenueIds.length === 0) return [];
    const { data, error } = await this.client.from('booking_requests').select(bookingRowColumns).in('venue_id', ownVenueIds).order('starts_at');
    if (error) throw new Error(requestsFailedMessage);
    return (data as unknown as BookingRow[]).map((row) => toOperatorRequestView(mapBookingRow(row)));
  }

  async decideRequest(requestId: string, decision: BookingDecision): Promise<OperatorRequestView> {
    await this.requireUserId();
    const { data, error } = await this.client.rpc('decide_booking_request', { p_request_id: requestId, p_decision: decision });
    if (error) throw translateVenueError(error, { NOT_VENUE_OPERATOR: bookingMessages.notOperator });
    return toOperatorRequestView(mapBookingRow(data as BookingRow));
  }

  async cancelRequest(requestId: string): Promise<BookingRequest> {
    await this.requireUserId();
    const { data, error } = await this.client.rpc('cancel_booking_request', { p_request_id: requestId });
    if (error) throw translateVenueError(error);
    return mapBookingRow(data as BookingRow);
  }

  async listOccupancy(venueId: string, fromIso: string, toIso: string): Promise<OccupancyBlock[]> {
    const venue = await this.getVenue(venueId);
    if (venue?.isViewerOperator) {
      const { data, error } = await this.client
        .from('booking_requests')
        .select(bookingRowColumns)
        .eq('venue_id', venueId)
        .lt('starts_at', toIso)
        .gte('ends_at', fromIso)
        .order('starts_at');
      if (error) throw new Error(requestsFailedMessage);
      return toOccupancyBlocks((data as unknown as BookingRow[]).map((row) => mapBookingRow(row)), true);
    }
    const { data, error } = await this.client.rpc('list_venue_occupancy', { p_venue_id: venueId, p_from: fromIso, p_to: toIso });
    if (error) throw new Error(requestsFailedMessage);
    return (data as Array<{ starts_at: string; ends_at: string }>).map((row) => ({
      startsAt: new Date(row.starts_at).toISOString(),
      endsAt: new Date(row.ends_at).toISOString(),
      status: 'confirmed' as const,
    }));
  }

  private async readUserId(): Promise<string | null> {
    const { data } = await this.client.auth.getSession();
    return data.session?.user.id ?? null;
  }

  private async requireUserId(): Promise<string> {
    const userId = await this.readUserId();
    if (!userId) throw new VenueError(venueAccessMessages.authRequired);
    return userId;
  }
}
