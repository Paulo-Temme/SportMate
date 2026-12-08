// Anzeigetexte einer Halle: Eurobetrag, Richtpreis je Stunde, Zeitfenster je Wochentag, Hinweis zur Verfügbarkeit (F-33, F-34, F-37).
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
 * Zerlegt den Text der Hallenregeln in Listenpunkte (Schnittstelle, noch nicht umgesetzt).
 * Eingaben: Regeltext. Getrennt wird an Zeilenumbrüchen und nach ".", "!" oder "?", wenn Leerraum und ein Großbuchstabe
 * oder eine Ziffer folgen. Rückgabe: getrimmte, nicht leere Punkte; bei leerem oder nur aus Leerraum bestehendem Text
 * eine leere Liste. Fehlerfälle: keine vorgesehen; der Stub wirft bis zur Umsetzung einen Fehler.
 * Feature: F-39
 */
export function listHouseRules(text: string): string[] {
  throw new Error(`noch nicht umgesetzt (Text mit ${text.length} Zeichen)`);
}
