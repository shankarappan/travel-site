import {
  DUFFEL_API_BASE,
  DUFFEL_API_VERSION,
  DUFFEL_TEST_KEY_PREFIX,
  FlightSupplierError,
} from './config';

export type DuffelHttpMethod = 'GET' | 'POST';

export type DuffelRequest = {
  method: DuffelHttpMethod;
  /** Absolute API path beginning with /air/ */
  path: string;
  query?: Record<string, string>;
  body?: unknown;
};

export type DuffelResponse = {
  status: number;
  json: unknown;
};

export interface DuffelTransport {
  request(input: DuffelRequest): Promise<DuffelResponse>;
}

export type FetchLike = (
  input: string | URL,
  init?: RequestInit,
) => Promise<Pick<Response, 'status' | 'ok' | 'json' | 'text' | 'headers'>>;

function assertAirPath(path: string) {
  if (!path.startsWith('/air/')) {
    throw new FlightSupplierError('unsupported', 'Only Duffel /air endpoints are allowed.');
  }
}

function buildUrl(path: string, query?: Record<string, string>) {
  assertAirPath(path);
  const url = new URL(path, DUFFEL_API_BASE);
  if (url.origin !== DUFFEL_API_BASE) {
    throw new FlightSupplierError('config', 'Duffel requests must use https://api.duffel.com.');
  }
  if (query) {
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  }
  return url;
}

/** Live Duffel HTTPS transport. Requires a test key; rejects redirects. */
export function createNetworkDuffelTransport(
  accessToken: string,
  fetchImpl: FetchLike = fetch,
): DuffelTransport {
  if (!accessToken.startsWith(DUFFEL_TEST_KEY_PREFIX)) {
    throw new FlightSupplierError(
      'config',
      'Duffel network transport requires a duffel_test_ access token.',
    );
  }

  return {
    async request(input) {
      const url = buildUrl(input.path, input.query);
      if (
        !(input.method === 'POST' && url.pathname === '/air/offer_requests') &&
        !(input.method === 'GET' && /^\/air\/offers\/off_[A-Za-z0-9_-]+$/.test(url.pathname))
      ) {
        throw new FlightSupplierError('unsupported', 'Only offer search and refresh are enabled.');
      }
      let response: Awaited<ReturnType<FetchLike>>;
      try {
        response = await fetchImpl(url, {
          method: input.method,
          redirect: 'error',
          signal: AbortSignal.timeout(20000),
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Duffel-Version': DUFFEL_API_VERSION,
          },
          body: input.body === undefined ? undefined : JSON.stringify(input.body),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '';
        if (/redirect/i.test(message)) {
          throw new FlightSupplierError('http', 'Duffel redirect responses are rejected.');
        }
        throw new FlightSupplierError('http', 'Duffel network request failed.');
      }

      if (response.status >= 300 && response.status < 400) {
        throw new FlightSupplierError('http', 'Duffel redirect responses are rejected.');
      }

      let json: unknown = null;
      try {
        json = await response.json();
      } catch {
        json = null;
      }

      // Non-OK bodies are returned for the client to map (e.g. 404 → expired). Redirects already rejected.
      return { status: response.status, json };
    },
  };
}

/** Deterministic injected transport for offline fixture and unit tests. */
export function createInjectedDuffelTransport(
  handler: (input: DuffelRequest) => DuffelResponse | Promise<DuffelResponse>,
): DuffelTransport {
  return {
    async request(input) {
      assertAirPath(input.path);
      return handler(input);
    },
  };
}
