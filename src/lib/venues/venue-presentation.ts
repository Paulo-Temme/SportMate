// Anzeigetexte einer Halle: Eurobetrag, Richtpreis je Stunde, Zeitfenster je Wochentag, Hinweis zur Verfügbarkeit, Hallenregeln als Liste (F-33, F-34, F-37, F-39).
import { weekdayLabels, weekdays, type OpeningSlot } from './venue-model';

/** Hinweis an jeder angezeigten freien Zeit: Ohne Kalenderabgleich gibt es keine Garantie (F-33 AK4, FB-25). */
export const availabilityNotice = 'Verfügbarkeit nicht garantiert – der Betreiber bestätigt';

/**
 * Formatiert einen Betrag in Cent, ganze Euro ohne Nachkommastellen.
 * Eingaben: Cent (≥ 0). Rückgabe: Text wie "25 €" oder "37,50 €".
 * Feature: F-34, F-37
 */
export function formatEuro(cents: number): string {
  if (cents % 100 === 0) return `${cents / 100} €`;
  return `${(cents / 100).toFixed(2).replace('.', ',')} €`;
}

/**
 * Beschreibt den Richtpreis je Stunde.
 * Eingaben: Cent je Stunde. Rückgabe: "Richtpreis 25 € pro Stunde" oder "Kostenlos" bei 0.
 * Feature: F-37
 */
export function describeHourlyPrice(pricePerHourCents: number): string {
  return pricePerHourCents === 0 ? 'Kostenlos' : `Richtpreis ${formatEuro(pricePerHourCents)} pro Stunde`;
}

/**
 * Kurzer Richtpreis für die geschlossene Hallenzeile.
 * Eingaben: Cent je Stunde (≥ 0). Rückgabe: "25 € / Std." oder "Kostenlos" bei 0. Fehlerfälle: keine.
 * Feature: F-37
 */
export function describeHourlyPriceShort(pricePerHourCents: number): string {
  return pricePerHourCents === 0 ? 'Kostenlos' : `${formatEuro(pricePerHourCents)} / Std.`;
}

/**
 * Fasst Zeitfenster je Wochentag zu Zeilen zusammen, Wochentage und Zeiten sortiert.
 * Eingaben: Zeitfenster. Rückgabe: Zeilen wie "Mo 08:00–12:00, 19:00–22:00"; Tage ohne Fenster entfallen.
 * Feature: F-37
 */
export function describeOpeningHours(slots: readonly OpeningSlot[]): string[] {
  return weekdays
    .map((weekday) => {
      const ranges = slots
        .filter((slot) => slot.weekday === weekday)
        .sort((first, second) => first.opensAt.localeCompare(second.opensAt))
        .map((slot) => `${slot.opensAt}–${slot.closesAt}`);
      return ranges.length > 0 ? `${weekdayLabels[weekday]} ${ranges.join(', ')}` : '';
    })
    .filter(Boolean);
}

/**
 * Trennstellen der Hallenregeln: Zeilenumbruch oder Satzende mit Leerraum und folgendem Großbuchstaben oder folgender Ziffer.
 * Nach gängigen Abkürzungen ("ca. 10 min") endet kein Satz.
 */
const houseRuleBreak = /\n+|(?<!\b(?:ca|max|min|bzw|ggf|evtl|etc|nr)\.)(?<=[.!?])\s+(?=[\p{Lu}\d])/u;

/**
 * Zerlegt den Text der Hallenregeln in Listenpunkte.
 * Eingaben: Regeltext. Getrennt wird an Zeilenumbrüchen und nach ".", "!" oder "?", wenn Leerraum und ein Großbuchstabe
 * oder eine Ziffer folgen (nach Abkürzungen wie "ca." nicht, so bleibt "ca. 10 min" ein Punkt). Rückgabe: getrimmte, nicht leere Punkte; bei leerem oder
 * nur aus Leerraum bestehendem Text eine leere Liste. Fehlerfälle: keine, jeder Text ist zulässig.
 * Feature: F-39
 */
export function listHouseRules(text: string): string[] {
  return text
    .split(houseRuleBreak)
    .map((rule) => rule.trim())
    .filter(Boolean);
}
