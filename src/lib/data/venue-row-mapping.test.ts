import { describe, expect, it } from 'vitest';
import { validVenueInput } from '../../../tests/fixtures/sample-venues';
import { mapVenueRow, toSaveVenueParams, type VenueRow } from './venue-row-mapping';

const row: VenueRow = {
  id: '6f1d0c1e-0000-4000-8000-000000000001',
  operator_id: 'konto-sam',
  operator_name: null,
  is_demo: false,
  name: 'Testhalle Sam (Testdaten)',
  address: 'Gutenbergstraße 1, 24941 Flensburg',
  latitude: 54.7801,
  longitude: 9.4402,
  sports: ['Volleyball', 'Badminton'],
  capacity: 24,
  price_per_hour_cents: 3000,
  cancellation_terms: 'Kostenlos stornierbar bis 48 Stunden vorher.',
  house_rules: 'Hallenschuhe mit heller Sohle.',
  operator: { display_name: 'Sam' },
  venue_opening_hours: [
    { weekday: 3, opens_at: '17:00:00', closes_at: '22:00:00' },
    { weekday: 1, opens_at: '17:00:00', closes_at: '22:00:00' },
  ],
};

describe('F-43 AK7: Abbildung zwischen Tabellenzeilen und Hallen', () => {
  it('F-43 AK7: bildet eine Zeile mit Zeitfenstern sortiert und Sicht der Betreiberin ab', () => {
    expect(mapVenueRow(row, 'konto-sam')).toEqual({
      id: '6f1d0c1e-0000-4000-8000-000000000001',
      operatorId: 'konto-sam',
      operatorName: 'Sam',
      isDemo: false,
      isViewerOperator: true,
      name: 'Testhalle Sam (Testdaten)',
      address: 'Gutenbergstraße 1, 24941 Flensburg',
      latitude: 54.7801,
      longitude: 9.4402,
      sports: ['Volleyball', 'Badminton'],
      equipment: [],
      capacity: 24,
      pricePerHourCents: 3000,
      cancellationTerms: 'Kostenlos stornierbar bis 48 Stunden vorher.',
      houseRules: 'Hallenschuhe mit heller Sohle.',
      openingHours: [
        { weekday: 1, opensAt: '17:00', closesAt: '22:00' },
        { weekday: 3, opensAt: '17:00', closesAt: '22:00' },
      ],
    });
  });

  it('F-43 AK7: Testhalle ohne Konto nutzt den hinterlegten Namen, Gäste sind nie Betreiber', () => {
    const demo = mapVenueRow({ ...row, operator_id: null, operator_name: 'Demo-Betreiber (Testdaten)', operator: null, is_demo: true }, null);
    expect(demo).toMatchObject({ operatorId: '', operatorName: 'Demo-Betreiber (Testdaten)', isDemo: true, isViewerOperator: false });
  });

  it('F-43 AK7: baut die Parameter für save_venue, neu ohne Kennung', () => {
    expect(toSaveVenueParams(validVenueInput, null)).toEqual({
      p_venue_id: null,
      p_name: 'Testhalle Sam (Testdaten)',
      p_address: 'Gutenbergstraße 1, 24941 Flensburg',
      p_latitude: 54.7801,
      p_longitude: 9.4402,
      p_sports: ['Volleyball', 'Badminton'],
      p_equipment: [],
      p_capacity: 24,
      p_price_per_hour_cents: 3000,
      p_cancellation_terms: 'Kostenlos stornierbar bis 48 Stunden vorher.',
      p_house_rules: 'Hallenschuhe mit heller Sohle.',
      p_opening_hours: [{ weekday: 1, opens_at: '17:00', closes_at: '22:00' }],
    });
    expect(toSaveVenueParams(validVenueInput, 'halle-1').p_venue_id).toBe('halle-1');
  });

  it('F-43 AK11: liest die Spalte equipment, fehlt sie, gilt eine leere Liste', () => {
    const withEquipment = { ...row, equipment: ['Umkleiden', 'Kletterwand'] } as VenueRow;
    expect(mapVenueRow(withEquipment, null).equipment).toEqual(['Umkleiden', 'Kletterwand']);
    expect(mapVenueRow(row, null).equipment).toEqual([]);
  });

  it('F-43 AK9: trimmt die Ausstattungspunkte vor dem Senden als p_equipment', () => {
    const params = toSaveVenueParams({ ...validVenueInput, equipment: ['  Umkleiden  ', 'Kletterwand '] }, null);
    expect(params.p_equipment).toEqual(['Umkleiden', 'Kletterwand']);
  });

  it('F-43 AK11: sendet die Ausstattung als p_equipment', () => {
    expect(toSaveVenueParams({ ...validVenueInput, equipment: ['Fußballtore', 'Kletterwand'] }, null)).toMatchObject({ p_equipment: ['Fußballtore', 'Kletterwand'] });
  });
});
