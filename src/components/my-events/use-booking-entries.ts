'use client';
// Lädt eigene Anfragen, Einladungen und Zahlungsdaten und liefert die Buchungskarten für "Ich nehme teil" (F-83).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useInvitations } from '@/components/payments/invitation-cards';
import { usePaymentOffered } from '@/components/payments/use-payment-offered';
import { type BookingDetails, type BookingEntry, selectBookingEntries } from '@/lib/events/booking-entries';
import type { SportEvent } from '@/lib/events/event-model';
import type { BookingRequest } from '@/lib/venues/venue-model';

/**
 * Liefert die Buchungskarten; leer, solange Bezahlen nicht angeboten wird, und bei Ladefehlern.
 * Eingaben: Treffen der Liste (für Dopplungen), aktueller Zeitpunkt. Rückgabe: Einträge. Fehlerfälle: wirft nie.
 * Feature: F-83
 */
export function useBookingEntries(events: readonly SportEvent[], now: Date): BookingEntry[] {
  const { venues, payments, user, dataVersion } = useAppServices();
  const offered = usePaymentOffered();
  const invitations = useInvitations(offered);
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [details, setDetails] = useState<Record<string, BookingDetails>>({});

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => venues.listMyRequests())
      .then((loaded) => active && setRequests(loaded))
      .catch(() => active && setRequests([]));
    return () => {
      active = false;
    };
  }, [venues, user, dataVersion]);

  useEffect(() => {
    let active = true;
    const ids = [...new Set([...requests.filter((request) => request.status === 'confirmed').map((request) => request.id), ...invitations.map((invitation) => invitation.bookingId)])];
    if (payments) {
      Promise.all(
        ids.map((id) =>
          Promise.all([payments.listShares(id), payments.listPayments(id), payments.getPaymentPlan(id)]).then(
            ([shares, records, plan]): [string, BookingDetails] => [id, { shares, records, plan }],
          ),
        ),
      )
        .then((loaded) => active && setDetails(Object.fromEntries(loaded)))
        .catch(() => active && setDetails({}));
    }
    return () => {
      active = false;
    };
  }, [payments, requests, invitations, dataVersion]);

  return selectBookingEntries({ requests, invitations, events, details, viewerId: user?.id ?? '', now });
}
