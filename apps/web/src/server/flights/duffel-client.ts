import { FlightSupplierError } from './config';
import { requireOfferPayload, type DuffelSearchCriteria } from './duffel-map';
import type { DuffelTransport } from './duffel-transport';
import type { FlightOffer } from '@travel/providers';

export class DuffelAirClient {
  constructor(private readonly transport: DuffelTransport) {}

  async createOfferRequest(
    criteria: Omit<DuffelSearchCriteria, 'nowMs'> & { nowMs: number },
  ): Promise<FlightOffer> {
    const response = await this.transport.request({
      method: 'POST',
      path: '/air/offer_requests',
      query: { return_offers: 'true' },
      body: {
        data: {
          slices: [
            {
              origin: criteria.origin,
              destination: criteria.destination,
              departure_date: criteria.date,
            },
          ],
          passengers: Array.from({ length: criteria.adults }, () => ({ type: 'adult' })),
          cabin_class: 'economy',
        },
      },
    });

    if (response.status >= 400) {
      throw new FlightSupplierError('search', 'Duffel offer request failed.');
    }

    return requireOfferPayload(response.json, criteria);
  }

  async getOffer(offerId: string, criteria: DuffelSearchCriteria): Promise<FlightOffer> {
    if (!offerId || offerId.includes('/')) {
      throw new FlightSupplierError('reprice', 'Invalid Duffel offer id.');
    }

    const response = await this.transport.request({
      method: 'GET',
      path: `/air/offers/${offerId}`,
    });

    if (response.status === 404) {
      throw new FlightSupplierError('expired', 'This Duffel offer is no longer available.');
    }
    if (response.status >= 400) {
      throw new FlightSupplierError('reprice', 'Duffel offer refresh failed.');
    }

    return requireOfferPayload(response.json, criteria);
  }
}
