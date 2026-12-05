import type { DuffelRequest, DuffelResponse, DuffelTransport } from './duffel-transport';
import { createInjectedDuffelTransport } from './duffel-transport';

/** Offline Duffel-shaped payload for local fixture transport only. */
export function buildFixtureOffer(input: {
  origin: string;
  destination: string;
  date: string;
  adults: number;
  offerId?: string;
  totalAmount?: string;
  expiresAt?: string;
  departAt?: string;
  arriveAt?: string;
}) {
  const offerId =
    input.offerId ??
    `off_fixture_${input.origin}_${input.destination}_${input.date}_${input.adults}`;
  const departAt = input.departAt ?? `${input.date}T09:00:00`;
  const arriveAt = input.arriveAt ?? `${input.date}T10:05:00`;
  return {
    id: offerId,
    total_amount: input.totalAmount ?? String(129 * input.adults),
    total_currency: 'NZD',
    expires_at: input.expiresAt ?? '2099-01-01T00:00:00Z',
    owner: { name: 'Fixture Air', iata_code: 'FX' },
    conditions: {
      refund_before_departure: { allowed: false },
      change_before_departure: { allowed: false },
    },
    available_services: [],
    passengers: Array.from({ length: input.adults }, (_, index) => ({
      id: `pas_fixture_${index + 1}`,
      type: 'adult',
      baggages: [],
    })),
    slices: [
      {
        segments: [
          {
            originating_airport_id: null,
            origin: { iata_code: input.origin },
            destination: { iata_code: input.destination },
            departing_at: departAt,
            arriving_at: arriveAt,
            marketing_carrier: { iata_code: 'FX', name: 'Fixture Air' },
            marketing_carrier_flight_number: '101',
          },
        ],
      },
    ],
  };
}

export function createFixtureDuffelTransport(options?: {
  /** Optional override for GET reprice amount. */
  repriceAmount?: string;
}): DuffelTransport {
  return createInjectedDuffelTransport(async (input: DuffelRequest): Promise<DuffelResponse> => {
    if (input.method === 'POST' && input.path === '/air/offer_requests') {
      const body = input.body as {
        data?: {
          slices?: Array<{ origin?: string; destination?: string; departure_date?: string }>;
          passengers?: unknown[];
        };
      };
      const slice = body?.data?.slices?.[0];
      const adults = body?.data?.passengers?.length ?? 1;
      if (!slice?.origin || !slice.destination || !slice.departure_date) {
        return { status: 400, json: { errors: [{ message: 'invalid fixture request' }] } };
      }
      const offer = buildFixtureOffer({
        origin: slice.origin,
        destination: slice.destination,
        date: slice.departure_date,
        adults,
      });
      return {
        status: 201,
        json: {
          data: {
            id: `orq_fixture_${slice.origin}_${slice.destination}`,
            offers: [offer],
          },
        },
      };
    }

    if (input.method === 'GET' && input.path.startsWith('/air/offers/')) {
      const id = input.path.slice('/air/offers/'.length);
      const match = /^off_fixture_(AKL|WLG)_(AKL|WLG)_(\d{4}-\d{2}-\d{2})_([12])$/.exec(id);
      if (!match) {
        return { status: 404, json: { errors: [{ message: 'offer not found' }] } };
      }
      const refreshed = {
        ...buildFixtureOffer({
          origin: match[1]!,
          destination: match[2]!,
          date: match[3]!,
          adults: Number(match[4]),
        }),
        total_amount: options?.repriceAmount ?? String(129 * Number(match[4])),
      };
      return { status: 200, json: { data: refreshed } };
    }

    return { status: 404, json: { errors: [{ message: 'fixture route not found' }] } };
  });
}
