export type FlightSupplierMode = 'mock' | 'duffel-test';
export type DuffelTransportMode = 'network' | 'fixture';

export type DuffelRuntimeConfig = {
  transport: DuffelTransportMode;
  accessToken?: string;
};

export type FlightSupplierConfig = {
  mode: FlightSupplierMode;
  duffel?: DuffelRuntimeConfig;
};

/** Fixed Duffel API surface for the local sandbox. No host override. */
export const DUFFEL_API_BASE = 'https://api.duffel.com';
export const DUFFEL_API_VERSION = 'v2';
export const DUFFEL_TEST_KEY_PREFIX = 'duffel_test_';

export function publicFlightPreview() {
  return process.env.PUBLIC_FLIGHT_PREVIEW === 'true';
}

export function flightSandboxEnabled() {
  return process.env.NODE_ENV === 'development' || publicFlightPreview();
}

export class FlightSupplierError extends Error {
  readonly safeMessage: string;
  readonly code: string;
  constructor(code: string, safeMessage: string) {
    super(safeMessage);
    this.name = 'FlightSupplierError';
    this.code = code;
    this.safeMessage = safeMessage;
  }
}

export function readFlightSupplierConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
): FlightSupplierConfig {
  if (env.PUBLIC_FLIGHT_PREVIEW === 'true') return { mode: 'mock' };
  const rawMode = (env.FLIGHT_SUPPLIER_MODE ?? 'mock').trim();
  if (rawMode !== 'mock' && rawMode !== 'duffel-test') {
    throw new FlightSupplierError('config', 'Flight supplier mode must be mock or duffel-test.');
  }
  if (rawMode === 'mock') return { mode: 'mock' };

  const rawTransport = (env.FLIGHT_DUFFEL_TRANSPORT ?? 'network').trim();
  if (rawTransport !== 'network' && rawTransport !== 'fixture') {
    throw new FlightSupplierError('config', 'Duffel transport must be network or fixture.');
  }

  if (rawTransport === 'fixture') {
    return { mode: 'duffel-test', duffel: { transport: 'fixture' } };
  }

  const accessToken = (env.FLIGHT_DUFFEL_ACCESS_TOKEN ?? '').trim();
  if (!accessToken.startsWith(DUFFEL_TEST_KEY_PREFIX)) {
    throw new FlightSupplierError(
      'config',
      'Duffel network mode requires FLIGHT_DUFFEL_ACCESS_TOKEN with the duffel_test_ prefix.',
    );
  }

  return {
    mode: 'duffel-test',
    duffel: { transport: 'network', accessToken },
  };
}

export function supplierErrorMessage(code: string | undefined): string {
  switch (code) {
    case 'config':
      return 'Duffel test mode is misconfigured. Check FLIGHT_SUPPLIER_MODE and related server settings.';
    case 'search':
      return 'Duffel could not return offers for this search. No mock fallback was used.';
    case 'empty':
      return 'No matching one-way nonstop NZD Duffel test offers for this route, date and adults.';
    case 'reprice':
      return 'Duffel could not refresh this offer. Start a new search.';
    case 'expired':
      return 'This Duffel offer has expired. Search again for a fresh fare.';
    case 'unsupported':
      return 'Only one-way nonstop adult economy NZD offers are supported in this sandbox.';
    case 'mock_only':
      return 'Mock sandbox scenarios (including servicing) require FLIGHT_SUPPLIER_MODE=mock.';
    case 'quote_only':
      return 'Remote Duffel test mode stops at quote review. No supplier order is created.';
    case 'http':
      return 'Duffel returned an error. No mock fallback was used.';
    default:
      return 'Flight supplier request failed. No mock fallback was used.';
  }
}
