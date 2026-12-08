// "Meine Treffen": Schilder der Karte, nächstes Treffen, Countdown und Vorschläge im Leerzustand (F-54).
import type { SportEvent } from './event-model';
import { toBerlinDay } from './event-search';
import { splitViewerEvents } from './viewer-events';

/** Schild oben auf einer Karte. */
export type CardBadge = { label: string; tone: 'ok' | 'neutral' | 'danger' | 'info' };

const minute = 60_000;
const day = 24 * 60 * minute;

/**
 * Bestimmt die Schilder einer Karte unter „Meine Treffen“: Rolle oder Absage, dazu „Halle gebucht“ bei Hallenbuchung (F-50).
 * Eingaben: Treffen aus Sicht der angemeldeten Person. Rückgabe: ein oder zwei Schilder.
 * Feature: F-54
 */
export function describeMyEventBadges(event: SportEvent): CardBadge[] {
  const role: CardBadge =
    event.status === 'cancelled'
      ? { label: 'Abgesagt', tone: 'danger' }
      : event.isViewerOrganizer
        ? { label: 'Ich organisiere', tone: 'neutral' }
        : { label: 'Angemeldet', tone: 'ok' };
  return event.bookingId ? [role, { label: 'Halle gebucht', tone: 'info' }] : [role];
}

function isUpcoming(event: SportEvent, now: Date): boolean {
  return event.status !== 'cancelled' && Date.parse(event.startsAt) > now.getTime();
}

function byStart(first: SportEvent, second: SportEvent): number {
  return Date.parse(first.startsAt) - Date.parse(second.startsAt);
}

/**
 * Findet das nächste eigene Treffen: nicht abgesagt, noch nicht begonnen, frühester Beginn.
 * Eingaben: eigene Treffen, aktueller Zeitpunkt. Rückgabe: Treffen oder `null`.
 * Feature: F-54
 */
export function findNextEvent(events: readonly SportEvent[], now: Date): SportEvent | null {
  return events.filter((event) => isUpcoming(event, now)).sort(byStart)[0] ?? null;
}

function countBerlinDaysBetween(from: Date, to: Date): number {
  return Math.round((Date.parse(`${toBerlinDay(to)}T12:00:00Z`) - Date.parse(`${toBerlinDay(from)}T12:00:00Z`)) / day);
}

/**
 * Beschreibt, wie lange es bis zum Beginn dauert: „in 25 Min.“, „in 2 Std.“ (gleicher Tag), „morgen“, „in 3 Tagen“, „jetzt“.
 * Eingaben: Beginn als ISO-Zeitpunkt, aktueller Zeitpunkt. Rückgabe: Text; Tage zählen nach Berliner Kalender.
 * Feature: F-54
 */
export function describeCountdown(startsAt: string, now: Date): string {
  const start = new Date(startsAt);
  const minutes = Math.floor((start.getTime() - now.getTime()) / minute);
  if (minutes <= 0) return 'jetzt';
  if (minutes < 60) return `in ${minutes} Min.`;
  const days = countBerlinDaysBetween(now, start);
  if (days === 0) return `in ${Math.floor(minutes / 60)} Std.`;
  return days === 1 ? 'morgen' : `in ${days} Tagen`;
}

/**
 * Wählt kommende Treffen aus „Entdecken“ als Vorschläge für den Leerzustand.
 * Eingaben: alle sichtbaren Treffen, aktueller Zeitpunkt, Höchstzahl (Standard 3).
 * Rückgabe: fremde, nicht abgesagte, nicht ausgebuchte, kommende Treffen, früheste zuerst.
 * Feature: F-54
 */
export function pickSuggestedEvents(events: readonly SportEvent[], now: Date, limit = 3): SportEvent[] {
  return events
    .filter((event) => isUpcoming(event, now) && !event.isViewerParticipant && !event.isViewerOrganizer && event.participantCount < event.capacity)
    .sort(byStart)
    .slice(0, limit);
}

/** Reiter unter „Meine Treffen“. */
export type MyEventsTab = 'participating' | 'organizing' | 'past';

/**
 * Prüft, ob ein Treffen vergangen ist: sein Ende ist erreicht.
 * Eingaben: Treffen, aktueller Zeitpunkt. Rückgabe: wahr ab dem Ende; laufende Treffen sind nicht vergangen.
 * Feature: F-56
 */
export function isPastEvent(event: SportEvent, now: Date): boolean {
  return Date.parse(event.endsAt) <= now.getTime();
}

/**
 * Wählt die Treffen eines Reiters: „Ich nehme teil“ und „Ich organisiere“ nach Rolle ohne vergangene Treffen,
 * „Vergangen“ alle vergangenen Treffen beider Rollen, neueste zuerst.
 * Eingaben: eigene Treffen, Reiter, aktueller Zeitpunkt. Rückgabe: neue Liste.
 * Feature: F-56, F-24
 */
export function selectTabEvents(events: readonly SportEvent[], tab: MyEventsTab, now: Date): SportEvent[] {
  if (tab === 'past') return events.filter((event) => isPastEvent(event, now)).sort((first, second) => byStart(second, first));
  const split = splitViewerEvents(events.filter((event) => !isPastEvent(event, now)));
  return tab === 'organizing' ? split.organizing : split.participating;
}
