import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DUFFEL_API_BASE,
  DUFFEL_API_VERSION,
  DUFFEL_TEST_KEY_PREFIX,
  FlightSupplierError,
  readFlightSupplierConfig,
} from './config';
import { DuffelFlightAdapter } from './duffel-adapter';
import { DuffelAirClient } from './duffel-client';
import { buildFixtureOffer, createFixtureDuffelTransport } from './duffel-fixture';
import { selectSupportedOffers } from './duffel-map';
import {
  createInjectedDuffelTransport,
  createNetworkDuffelTransport,
  type DuffelRequest,
} from './duffel-transport';
import { FlightRegister } from './register';

describe('flight supplier config', () => {
  it('defaults to mock and leaves servicing on the mock path', () => {
    expect(readFlightSupplierConfig({})).toEqual({ mode: 'mock' });
  });

  it('requires a test-key prefix for network duffel-test', () => {
    expect(() =>
      readFlightSupplierConfig({
        FLIGHT_SUPPLIER_MODE: 'duffel-test',
        FLIGHT_DUFFEL_TRANSPORT: 'network',
        FLIGHT_DUFFEL_ACCESS_TOKEN: 'live_secret',
      }),
    ).toThrow(FlightSupplierError);
    expect(
      readFlightSupplierConfig({
        FLIGHT_SUPPLIER_MODE: 'duffel-test',
        FLIGHT_DUFFEL_TRANSPORT: 'fixture',
      }),
    ).toEqual({ mode: 'duffel-test', duffel: { transport: 'fixture' } });
  });
});

describe('duffel network transport guards', () => {
  it('rejects non-test keys and builds fixed-host versioned requests without following redirects', async () => {
    expect(() => createNetworkDuffelTransport('not_a_test_key')).toThrow(FlightSupplierError);

    const calls: Array<{ url: string; init: RequestInit | undefined }> = [];
    const transport = createNetworkDuffelTransport(
      DUFFEL_TEST_KEY_PREFIX + 'sandbox',
      async (url, init) => {
        calls.push({ url: String(url), init });
        return {
          status: 200,
          ok: true,
          headers: new Headers(),
          async json() {
            return { data: { offers: [] } };
          },
          async text() {
            return '';
          },
        };
      },
    );

    await transport.request({
      method: 'POST',
      path: '/air/offer_requests',
      query: { return_offers: 'true' },
      body: { data: {} },
    });

    expect(calls).toHaveLength(1);
    await expect(transport.request({ method: 'POST', path: '/air/orders' })).rejects.toMatchObject({
      code: 'unsupported',
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url.startsWith(DUFFEL_API_BASE + '/air/offer_requests')).toBe(true);
    expect(calls[0]?.init?.redirect).toBe('error');
    expect(calls[0]?.init?.headers).toMatchObject({
      Authorization: `Bearer ${DUFFEL_TEST_KEY_PREFIX}sandbox`,
      'Duffel-Version': DUFFEL_API_VERSION,
    });
  });

  it('rejects redirect statuses from the injected fetch layer', async () => {
    const transport = createNetworkDuffelTransport(
      DUFFEL_TEST_KEY_PREFIX + 'sandbox',
      async () => ({
        status: 302,
        ok: false,
        headers: new Headers({ location: 'https://evil.example' }),
        async json() {
          return {};
        },
        async text() {
          return '';
        },
      }),
    );
    await expect(
      transport.request({ method: 'GET', path: '/air/offers/off_x' }),
    ).rejects.toBeInstanceOf(FlightSupplierError);
  });
});

describe('duffel offer mapping', () => {
  const criteria = {
    origin: 'AKL' as const,
    destination: 'WLG' as const,
    date: '2030-05-12',
    adults: 1,
    nowMs: Date.UTC(2030, 0, 1),
  };

  it('keeps only one-way nonstop matching route/date/adults NZD unexpired offers', () => {
    const good = buildFixtureOffer({
      origin: 'AKL',
      destination: 'WLG',
      date: '2030-05-12',
      adults: 1,
      offerId: 'off_good',
    });
    const connecting = {
      ...good,
      id: 'off_connecting',
      slices: [
        {
          segments: [
            good.slices[0]!.segments[0]!,
            {
              ...good.slices[0]!.segments[0]!,
              origin: { iata_code: 'WLG' },
              destination: { iata_code: 'CHC' },
            },
          ],
        },
      ],
    };
    const usd = { ...good, id: 'off_usd', total_currency: 'USD' };
    const expired = {
      ...good,
      id: 'off_expired',
      expires_at: '2020-01-01T00:00:00Z',
    };
    const wrongRoute = buildFixtureOffer({
      origin: 'WLG',
      destination: 'AKL',
      date: '2030-05-12',
      adults: 1,
      offerId: 'off_wrong',
    });

    const selected = selectSupportedOffers(
      { data: { offers: [connecting, usd, expired, wrongRoute, good] } },
      criteria,
    );
    expect(selected).toHaveLength(1);
    expect(selected[0]?.offerId).toBe('off_good');
    expect(selected[0]?.provider).toBe('Fixture Air');
    expect(selected[0]?.segments[0]?.flightNumber).toBe('FX101');
    expect(selected[0]?.baggageSummary).toContain('No ancillary claims');
  });
});

describe('injected duffel transport trial', () => {
  it('searches and reprices through deterministic injected responses without mock fallback', async () => {
    const offer = buildFixtureOffer({
      origin: 'AKL',
      destination: 'WLG',
      date: '2030-05-12',
      adults: 2,
      offerId: 'off_inject',
      totalAmount: '258.00',
    });
    const requests: DuffelRequest[] = [];
    const transport = createInjectedDuffelTransport(async (request) => {
      requests.push(request);
      if (request.method === 'POST' && request.path === '/air/offer_requests') {
        expect(request.body).toMatchObject({
          data: {
            cabin_class: 'economy',
            slices: [{ origin: 'AKL', destination: 'WLG', departure_date: '2030-05-12' }],
          },
        });
        expect((request.body as { data: { passengers: unknown[] } }).data.passengers).toHaveLength(
          2,
        );
        return { status: 201, json: { data: { id: 'orq_1', offers: [offer] } } };
      }
      if (request.method === 'GET' && request.path === '/air/offers/off_inject') {
        return {
          status: 200,
          json: { data: { ...offer, total_amount: '270.00' } },
        };
      }
      return { status: 500, json: { errors: [{ message: 'unexpected' }] } };
    });

    const adapter = new DuffelFlightAdapter(
      {
        mode: 'duffel-test',
        duffel: { transport: 'network', accessToken: DUFFEL_TEST_KEY_PREFIX + 'x' },
      },
      transport,
      () => Date.UTC(2030, 4, 1),
    );
    // Force quote_only via config transport network even with injected handler.
    const checkout = await adapter.search({
      origin: 'AKL',
      date: '2030-05-12',
      adults: 2,
      scenario: 'normal',
    });
    expect(checkout.supplier).toBe('duffel-test');
    expect(checkout.orderMode).toBe('quote_only');
    expect(checkout.offer.total.amountMinor).toBe(25800);
    expect(checkout.bagMinor).toBe(0);
    expect(checkout.supplierNotice).toMatch(/quote review only/i);

    const priced = await adapter.reprice(checkout);
    expect(priced.stage).toBe('review');
    expect(priced.offer.total.amountMinor).toBe(25800);
    expect(priced.totalMinor).toBe(27000);
    expect(priced.offer.segments[0]?.departAt).toBe('2030-05-12T09:00:00');
    expect(requests.map((r) => r.method + ' ' + r.path)).toEqual([
      'POST /air/offer_requests',
      'GET /air/offers/off_inject',
    ]);

    expect(() => adapter.pay(priced, 27000)).toThrow(FlightSupplierError);
    expect(priced.bookingRef).toBeUndefined();
    expect(priced.stage).toBe('review');
  });

  it('allows clearly labelled local-only confirmation on fixture transport', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'duffel-fixture-'));
    const path = join(directory, 'test.sqlite');
    const register = new FlightRegister(path, {
      config: { mode: 'duffel-test', duffel: { transport: 'fixture' } },
      duffelTransport: createFixtureDuffelTransport({ repriceAmount: '140.00' }),
      now: () => Date.UTC(2030, 4, 1),
    });
    try {
      const { id } = await register.search({
        origin: 'WLG',
        date: '2030-08-01',
        adults: 1,
        scenario: 'normal',
      });
      const review = await register.advance(id, 'reprice');
      expect(review.stage).toBe('review');
      expect(review.totalMinor).toBe(14000);
      expect(review.orderMode).toBe('local_fixture');

      const paid = await register.advance(id, 'pay', 14000);
      expect(paid.stage).toBe('confirmed');
      expect(paid.paymentRef).toMatch(/^MOCK-LOCAL-/);
      expect(paid.bookingRef).toMatch(/^LOCAL-FIXTURE-/);
      expect(paid.supplierNotice).toMatch(/not a Duffel order/i);
    } finally {
      register.close();
      rmSync(directory, { recursive: true });
    }
  });

  it('refreshes an offline offer after reopening the register without a shared transport', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'duffel-reopen-'));
    const path = join(directory, 'test.sqlite');
    const options = {
      config: { mode: 'duffel-test', duffel: { transport: 'fixture' } } as const,
      now: () => Date.UTC(2030, 4, 1),
    };
    let reg = new FlightRegister(path, options);
    try {
      const c = await reg.search({ origin: 'AKL', adults: 2, date: '2030-06-12' });
      reg.close();
      reg = new FlightRegister(path, options);
      expect((await reg.advance(c.id, 'reprice')).totalMinor).toBe(25800);
      const paid = await reg.advance(c.id, 'pay', 25800);
      expect((await reg.advance(c.id, 'pay', 25800)).bookingRef).toBe(paid.bookingRef);
    } finally {
      reg.close();
      rmSync(directory, { recursive: true });
    }
  });

  it('surfaces supplier failures without falling back to Trial Air mock offers', async () => {
    const transport = createInjectedDuffelTransport(async () => {
      throw new FlightSupplierError('search', 'Duffel offer request failed.');
    });
    const adapter = new DuffelFlightAdapter(
      { mode: 'duffel-test', duffel: { transport: 'fixture' } },
      transport,
      () => Date.UTC(2030, 4, 1),
    );
    await expect(
      adapter.search({ origin: 'AKL', date: '2030-05-12', adults: 1, scenario: 'normal' }),
    ).rejects.toMatchObject({ code: 'search' });

    const client = new DuffelAirClient(transport);
    await expect(
      client.createOfferRequest({
        origin: 'AKL',
        destination: 'WLG',
        date: '2030-05-12',
        adults: 1,
        nowMs: Date.UTC(2030, 4, 1),
      }),
    ).rejects.toBeInstanceOf(FlightSupplierError);
  });

  it('rejects servicing searches while duffel-test is configured', async () => {
    const adapter = new DuffelFlightAdapter(
      { mode: 'duffel-test', duffel: { transport: 'fixture' } },
      createFixtureDuffelTransport(),
      () => Date.UTC(2030, 4, 1),
    );
    await expect(
      adapter.search({ origin: 'AKL', date: '2030-05-12', adults: 1, scenario: 'servicing' }),
    ).rejects.toMatchObject({ code: 'mock_only' });
  });
});
