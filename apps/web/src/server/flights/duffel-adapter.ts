import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { FlightSupplierConfig } from './config';
import { FlightSupplierError } from './config';
import { DuffelAirClient } from './duffel-client';
import { createFixtureDuffelTransport } from './duffel-fixture';
import { createNetworkDuffelTransport, type DuffelTransport } from './duffel-transport';
import { demoNames, type Checkout } from './trial';

const searchInput = z.object({
  origin: z.enum(['AKL', 'WLG']),
  adults: z.coerce.number().int().min(1).max(2),
  scenario: z
    .enum(['normal', 'changed', 'expired', 'declined', 'timeout', 'servicing'])
    .default('normal'),
  date: z.string().date(),
  departure: z.enum(['any', 'morning', 'afternoon']).default('any'),
});

export type DuffelOrderMode = 'quote_only' | 'local_fixture';

export function resolveDuffelOrderMode(config: FlightSupplierConfig): DuffelOrderMode {
  if (config.mode !== 'duffel-test' || !config.duffel) {
    throw new FlightSupplierError('config', 'Duffel adapter requires duffel-test mode.');
  }
  // Remote network mode stops at quote review — no supplier order calls.
  // Offline fixture may exercise mocked local payment/confirmation only.
  return config.duffel.transport === 'fixture' ? 'local_fixture' : 'quote_only';
}

export function createDuffelTransport(
  config: FlightSupplierConfig,
  injected?: DuffelTransport,
): DuffelTransport {
  if (injected) return injected;
  if (config.mode !== 'duffel-test' || !config.duffel) {
    throw new FlightSupplierError('config', 'Duffel transport requires duffel-test mode.');
  }
  if (config.duffel.transport === 'fixture') return createFixtureDuffelTransport();
  return createNetworkDuffelTransport(config.duffel.accessToken ?? '');
}

export class DuffelFlightAdapter {
  private client: DuffelAirClient;
  private orderMode: DuffelOrderMode;

  constructor(
    private readonly config: FlightSupplierConfig,
    transport?: DuffelTransport,
    private readonly now: () => number = Date.now,
  ) {
    this.orderMode = resolveDuffelOrderMode(config);
    this.client = new DuffelAirClient(createDuffelTransport(config, transport));
  }

  async search(raw: unknown): Promise<Checkout> {
    const input = searchInput.parse(raw);
    // Mock payment/servicing scenarios stay on the Trial Air mock supplier only.
    if (input.scenario !== 'normal') {
      throw new FlightSupplierError(
        'mock_only',
        'Mock sandbox scenarios (including servicing) require FLIGHT_SUPPLIER_MODE=mock.',
      );
    }

    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Pacific/Auckland',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(this.now());
    if (input.date <= today) throw new Error('Choose a future departure date.');

    const destination = input.origin === 'AKL' ? 'WLG' : 'AKL';
    const offer = await this.client.createOfferRequest({
      origin: input.origin,
      destination,
      date: input.date,
      adults: input.adults,
      nowMs: this.now(),
      departure: input.departure,
    });

    const checkout: Checkout = {
      id: randomUUID(),
      search: input,
      offer,
      stage: 'offer',
      totalMinor: offer.total.amountMinor,
      names: demoNames.slice(0, input.adults),
      bags: 0,
      bagMinor: 0,
      supplier: 'duffel-test',
      supplierOfferId: offer.offerId,
      searchedTotalMinor: offer.total.amountMinor,
      orderMode: this.orderMode,
      supplierNotice:
        this.orderMode === 'quote_only'
          ? 'Duffel test · quote review only. No supplier order will be created.'
          : 'Duffel offline fixture · local confirmation only. Not a Duffel order.',
    };
    return checkout;
  }

  async reprice(checkout: Checkout): Promise<Checkout> {
    if (checkout.supplier !== 'duffel-test' || !checkout.supplierOfferId) {
      throw new FlightSupplierError('reprice', 'Checkout is not a Duffel test offer.');
    }
    if (this.now() >= Date.parse(checkout.offer.expiresAt)) {
      checkout.stage = 'expired';
      return checkout;
    }

    const destination = checkout.search.origin === 'AKL' ? 'WLG' : 'AKL';
    const offer = await this.client.getOffer(checkout.supplierOfferId, {
      origin: checkout.search.origin,
      destination,
      date: checkout.search.date,
      adults: checkout.search.adults,
      nowMs: this.now(),
      departure: checkout.search.departure,
    });

    // Preserve the listed search total on offer.total so the page can show a fare change.
    // Carrier, times, duration and conditions come from the refreshed Duffel offer.
    const listedMinor = checkout.offer.total.amountMinor;
    checkout.offer = {
      ...offer,
      total: { currency: 'NZD', amountMinor: listedMinor },
    };
    checkout.supplierOfferId = offer.offerId;
    checkout.totalMinor = offer.total.amountMinor;
    checkout.bags = 0;
    checkout.bagMinor = 0;
    checkout.stage = 'review';
    return checkout;
  }

  /**
   * Order-safe pay: fixture transport may confirm locally; network mode never
   * calls Duffel order APIs and never fabricates a Duffel confirmation.
   */
  pay(checkout: Checkout, acceptedTotal?: number): Checkout {
    if (checkout.stage !== 'review') return checkout;
    if (acceptedTotal !== undefined && checkout.totalMinor !== acceptedTotal) return checkout;
    if (this.now() >= Date.parse(checkout.offer.expiresAt)) {
      checkout.stage = 'expired';
      return checkout;
    }

    if (this.orderMode === 'quote_only' || checkout.orderMode === 'quote_only') {
      throw new FlightSupplierError(
        'quote_only',
        'Remote Duffel test mode stops at quote review. No supplier order is created.',
      );
    }

    checkout.paymentRef = 'MOCK-LOCAL-' + randomUUID();
    checkout.bookingRef = 'LOCAL-FIXTURE-' + randomUUID();
    checkout.stage = 'confirmed';
    checkout.supplierNotice =
      'Local fixture confirmation only. Mock payment and local reference — not a Duffel order.';
    return checkout;
  }
}
