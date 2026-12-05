import type { FlightOffer } from '@travel/providers';
import { FlightSupplierError } from './config';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export type DuffelSearchCriteria = {
  origin: 'AKL' | 'WLG';
  destination: 'AKL' | 'WLG';
  date: string;
  adults: number;
  nowMs: number;
  departure?: 'any' | 'morning' | 'afternoon';
};

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function moneyToMinor(amount: string, currency: string): number {
  if (currency !== 'NZD') {
    throw new FlightSupplierError('unsupported', 'Only NZD Duffel offers are supported.');
  }
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
  if (!match) {
    throw new FlightSupplierError('unsupported', 'Duffel offer amount could not be read.');
  }
  const whole = Number(match[1]);
  const frac = (match[2] ?? '').padEnd(2, '0');
  const minor = whole * 100 + Number(frac || '0');
  if (!Number.isSafeInteger(minor)) throw new FlightSupplierError('unsupported', 'Invalid amount.');
  return minor;
}

function departureDate(iso: string): string {
  // Duffel uses ISO8601; take calendar date in the timestamp as supplied.
  return iso.slice(0, 10);
}

function conditionsSummary(offer: Record<string, unknown>): string {
  const conditions = asRecord(offer.conditions);
  const refund = asRecord(conditions?.refund_before_departure);
  const change = asRecord(conditions?.change_before_departure);
  const parts: string[] = [];
  if (typeof refund?.allowed === 'boolean') {
    parts.push(
      refund.allowed === true
        ? 'Refund before departure may be allowed per Duffel conditions.'
        : 'Refund before departure not allowed per Duffel conditions.',
    );
  }
  if (typeof change?.allowed === 'boolean') {
    parts.push(
      change.allowed === true
        ? 'Change before departure may be allowed per Duffel conditions.'
        : 'Change before departure not allowed per Duffel conditions.',
    );
  }
  if (parts.length === 0) return 'Fare conditions as returned by Duffel for this offer.';
  return parts.join(' ');
}

function baggageSummary(offer: Record<string, unknown>): string {
  const available = asArray(offer.available_services).some((service) => {
    const row = asRecord(service);
    return row?.type === 'baggage';
  });
  // Do not invent included cabin/checked bag claims. Surface only what the offer states.
  const segment = asRecord(asArray(asRecord(asArray(offer.slices)[0])?.segments)[0]);
  const passengers = asArray(segment?.passengers);
  const includedBits: string[] = [];
  for (const passenger of passengers) {
    const bags = asArray(asRecord(passenger)?.baggages);
    for (const bag of bags) {
      const row = asRecord(bag);
      if (!row) continue;
      const type = typeof row.type === 'string' ? row.type : 'bag';
      const quantity = typeof row.quantity === 'number' ? row.quantity : 0;
      if (quantity > 0) includedBits.push(`${quantity}× ${type}`);
    }
  }
  if (includedBits.length > 0) {
    return `Included baggage per Duffel offer: ${includedBits.join(', ')}.`;
  }
  if (available)
    return 'Paid baggage may be available per Duffel offer services. Not sold in this sandbox.';
  return 'Baggage per Duffel fare conditions. No ancillary claims added by this sandbox.';
}

export function extractOffers(payload: unknown): Record<string, unknown>[] {
  const root = asRecord(payload);
  const data = asRecord(root?.data) ?? root;
  if (data?.live_mode === true) return [];
  const offers = asArray(data?.offers);
  if (offers.length > 0) {
    return offers.map((offer) => asRecord(offer)).filter(Boolean) as Record<string, unknown>[];
  }
  if (data && typeof data.id === 'string' && asArray(data.slices).length > 0) {
    return [data];
  }
  return [];
}

export function mapSupportedOffer(
  raw: Record<string, unknown>,
  criteria: DuffelSearchCriteria,
): FlightOffer | undefined {
  const id = typeof raw.id === 'string' ? raw.id : undefined;
  const currency = typeof raw.total_currency === 'string' ? raw.total_currency : undefined;
  const amount = typeof raw.total_amount === 'string' ? raw.total_amount : undefined;
  const expiresAt = typeof raw.expires_at === 'string' ? raw.expires_at : undefined;
  if (!id || !currency || !amount || !expiresAt) return undefined;
  if (currency !== 'NZD') return undefined;
  if (
    raw.live_mode === true ||
    !Number.isFinite(Date.parse(expiresAt)) ||
    Date.parse(expiresAt) <= criteria.nowMs
  )
    return undefined;

  const slices = asArray(raw.slices);
  if (slices.length !== 1) return undefined;
  const slice = asRecord(slices[0]);
  const segments = asArray(slice?.segments);
  if (segments.length !== 1) return undefined;
  const segment = asRecord(segments[0]);
  if (!segment) return undefined;
  if (asArray(segment.stops).length) return undefined;

  const origin = asRecord(segment.origin);
  const destination = asRecord(segment.destination);
  const from =
    (typeof origin?.iata_code === 'string' && origin.iata_code) ||
    (typeof segment.origin === 'string' ? segment.origin : undefined);
  const to =
    (typeof destination?.iata_code === 'string' && destination.iata_code) ||
    (typeof segment.destination === 'string' ? segment.destination : undefined);
  const departAt = typeof segment.departing_at === 'string' ? segment.departing_at : undefined;
  const arriveAt = typeof segment.arriving_at === 'string' ? segment.arriving_at : undefined;
  if (!from || !to || !departAt || !arriveAt) return undefined;
  if (from !== criteria.origin || to !== criteria.destination) return undefined;
  if (departureDate(departAt) !== criteria.date) return undefined;
  const hour = Number(departAt.slice(11, 13));
  if (
    (criteria.departure === 'morning' && hour >= 12) ||
    (criteria.departure === 'afternoon' && hour < 12)
  )
    return undefined;
  if (
    !Number.isFinite(Date.parse(departAt)) ||
    !Number.isFinite(Date.parse(arriveAt)) ||
    Date.parse(arriveAt) <= Date.parse(departAt)
  )
    return undefined;

  const passengers = asArray(raw.passengers);
  if (passengers.length !== criteria.adults) return undefined;

  const carrier = asRecord(segment.marketing_carrier);
  if (passengers.some((p) => asRecord(p)?.type && asRecord(p)?.type !== 'adult')) return undefined;
  const carrierCode = typeof carrier?.iata_code === 'string' ? carrier.iata_code : '';
  const number =
    typeof segment.marketing_carrier_flight_number === 'string'
      ? segment.marketing_carrier_flight_number
      : '';
  const flightNumber = `${carrierCode}${number}`.trim() || 'UNKNOWN';
  const owner = asRecord(raw.owner);
  const operating = asRecord(segment.operating_carrier);
  const provider =
    (typeof owner?.name === 'string' && owner.name) ||
    (typeof carrier?.name === 'string' && carrier.name) ||
    'Duffel';

  let totalMinor: number;
  try {
    totalMinor = moneyToMinor(amount, currency);
  } catch {
    return undefined;
  }

  return {
    offerId: id,
    provider:
      typeof operating?.name === 'string' && operating.name !== provider
        ? provider + ' · Operated by ' + operating.name
        : provider,
    segments: [{ from, to, departAt, arriveAt, flightNumber }],
    total: { currency: 'NZD', amountMinor: totalMinor },
    baggageSummary: baggageSummary(raw),
    fareRulesSummary: conditionsSummary(raw),
    expiresAt,
  };
}

export function selectSupportedOffers(
  payload: unknown,
  criteria: DuffelSearchCriteria,
): FlightOffer[] {
  return extractOffers(payload)
    .map((offer) => mapSupportedOffer(offer, criteria))
    .filter((offer): offer is FlightOffer => Boolean(offer));
}

export function requireOfferPayload(payload: unknown, criteria: DuffelSearchCriteria): FlightOffer {
  const offers = selectSupportedOffers(payload, criteria);
  const first = offers[0];
  if (!first) {
    throw new FlightSupplierError(
      'empty',
      'No matching one-way nonstop NZD Duffel test offers for this route, date and adults.',
    );
  }
  return first;
}

/** Narrow JSON helper retained for fixture authors / tests. */
export type DuffelJson = Json;
