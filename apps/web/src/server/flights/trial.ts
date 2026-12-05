import type { FlightOffer } from '@travel/providers';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export const scenarios = [
  'normal',
  'changed',
  'expired',
  'declined',
  'timeout',
  'servicing',
] as const;
export const demoNames = ['Alex Example', 'Sam Sample', 'Robin Demo', 'Casey Trial'] as const;
const searchInput = z.object({
  origin: z.enum(['AKL', 'WLG']),
  adults: z.coerce.number().int().min(1).max(2),
  scenario: z.enum(scenarios),
  date: z.string().date(),
  departure: z.enum(['any', 'morning', 'afternoon']).default('any'),
});
type Search = z.infer<typeof searchInput>;
export type Stage =
  | 'offer'
  | 'review'
  | 'expired'
  | 'declined'
  | 'pending'
  | 'confirmed'
  | 'ticketed'
  | 'schedule_changed'
  | 'acknowledged'
  | 'cancel_requested'
  | 'cancel_accepted'
  | 'refund_initiated'
  | 'refund_processed'
  | 'settled';

export type ScheduleChange = {
  previousDepartAt: string;
  previousArriveAt: string;
  departAt: string;
  arriveAt: string;
  evidence: string;
};

export type RefundRecord = {
  originalPaymentRef: string;
  grossMinor: number;
  nonrefundableFeeMinor: number;
  netMinor: number;
  reference: string;
};

export type CheckoutSupplier = 'mock' | 'duffel-test';
export type CheckoutOrderMode = 'mock' | 'quote_only' | 'local_fixture';

export type Checkout = {
  id: string;
  search: Search;
  offer: FlightOffer;
  stage: Stage;
  totalMinor: number;
  names: string[];
  bags: number;
  bagMinor: number;
  paymentRef?: string;
  bookingRef?: string;
  ticketRef?: string;
  ticketEvidence?: string;
  scheduleChange?: ScheduleChange;
  refund?: RefundRecord;
  termsAcceptedAt?: string;
  /** Defaults to mock for legacy sandbox snapshots. */
  supplier?: CheckoutSupplier;
  /** Duffel offer id used for GET /air/offers/{id} reprice. */
  supplierOfferId?: string;
  searchedTotalMinor?: number;
  /** quote_only = remote Duffel stops before any order call; local_fixture = offline only. */
  orderMode?: CheckoutOrderMode;
  /** Safe traveller-facing note about supplier/order limits. */
  supplierNotice?: string;
};

const legacyFareRules = 'Synthetic economy fare. No changes or refunds.';
const servicingFareRules =
  'Synthetic servicing fare. After supplier acceptance, your mock payment is refundable less NZD 45.00 per booking, including bookings with bags. Tickets issue separately.';
const servicingNonrefundableFeeMinor = 4500;

const refundStages = [
  'cancel_accepted',
  'refund_initiated',
  'refund_processed',
  'settled',
] as const;

class TrialAirline {
  readonly checkedBagMinor = 2500;
  constructor(private orders = new Map<string, string>()) {}

  offer(input: Search, expires: number): FlightOffer {
    const to = input.origin === 'AKL' ? 'WLG' : 'AKL';
    return {
      offerId: [input.origin, to, input.date, input.adults].join('-'),
      provider: 'Trial Air',
      segments: [
        {
          from: input.origin,
          to,
          departAt: input.date + 'T09:00',
          arriveAt: input.date + 'T10:05',
          flightNumber: 'TEST101',
        },
      ],
      total: { currency: 'NZD', amountMinor: 12900 * input.adults },
      baggageSummary: 'Cabin bag included',
      fareRulesSummary: input.scenario === 'servicing' ? servicingFareRules : legacyFareRules,
      expiresAt: new Date(expires).toISOString(),
    };
  }

  reprice(c: Checkout) {
    return (
      c.offer.total.amountMinor + (c.search.scenario === 'changed' ? 2000 * c.search.adults : 0)
    );
  }

  book(id: string, timeout: boolean) {
    if (!this.orders.has(id)) this.orders.set(id, 'TEST-' + randomUUID());
    return timeout ? undefined : this.lookup(id);
  }

  lookup(id: string) {
    return this.orders.get(id);
  }
}

export class FlightTrial {
  private airline: TrialAirline;
  constructor(
    private now = Date.now,
    private checkouts = new Map<string, Checkout>(),
    orders = new Map<string, string>(),
  ) {
    this.airline = new TrialAirline(orders);
  }

  search(raw: unknown) {
    const input = searchInput.parse(raw);
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Pacific/Auckland',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(this.now());
    if (input.date <= today) throw new Error('Choose a future departure date.');
    const offer = this.airline.offer(
      input,
      this.now() + (input.scenario === 'expired' ? 0 : 900000),
    );
    const checkout: Checkout = {
      id: randomUUID(),
      search: input,
      offer,
      stage: 'offer',
      totalMinor: offer.total.amountMinor,
      names: demoNames.slice(0, input.adults),
      bags: 0,
      bagMinor: this.airline.checkedBagMinor,
    };
    this.checkouts.set(checkout.id, checkout);
    return checkout;
  }

  get(id: string) {
    return this.checkouts.get(id);
  }

  details(id: string, names: string[], bags: number) {
    const c = this.get(id);
    if (!c || !['review', 'offer'].includes(c.stage)) return;
    const validNames = z.array(z.enum(demoNames)).length(c.search.adults).parse(names);
    if (new Set(validNames).size !== names.length)
      throw new Error('Choose a different synthetic name for each adult.');
    z.number().int().min(0).max(c.search.adults).parse(bags);
    c.totalMinor += (bags - c.bags) * c.bagMinor;
    c.names = validNames;
    c.bags = bags;
  }

  advance(id: string, action: string) {
    const c = this.get(id);
    if (!c) throw new Error('Checkout unavailable');
    if (c.search.departure === 'afternoon') return c;

    if (action === 'reconcile' && c.stage === 'pending') {
      c.bookingRef = this.airline.lookup(id);
      if (c.bookingRef) c.stage = 'confirmed';
      return c;
    }

    if (c.search.scenario === 'servicing') {
      this.service(c, id, action);
      return c;
    }

    if (c.stage !== 'offer' && c.stage !== 'review') return c;
    if (this.now() >= Date.parse(c.offer.expiresAt)) c.stage = 'expired';
    else if (action === 'reprice' && c.stage === 'offer') {
      c.totalMinor = this.airline.reprice(c) + c.bags * c.bagMinor;
      c.stage = 'review';
    } else if (action === 'pay' && c.stage === 'review') {
      if (c.search.scenario === 'declined') c.stage = 'declined';
      else {
        c.paymentRef = 'MOCK-' + randomUUID();
        c.stage = 'pending';
        c.bookingRef = this.airline.book(id, c.search.scenario === 'timeout');
        if (c.bookingRef) c.stage = 'confirmed';
      }
    }
    return c;
  }

  private service(c: Checkout, id: string, action: string) {
    if (c.stage === 'offer' || c.stage === 'review') {
      if (this.now() >= Date.parse(c.offer.expiresAt)) {
        c.stage = 'expired';
        return;
      }
      if (action === 'reprice' && c.stage === 'offer') {
        c.totalMinor = this.airline.reprice(c) + c.bags * c.bagMinor;
        c.stage = 'review';
        return;
      }
      if (action === 'pay' && c.stage === 'review') {
        // Payment and order confirmation are distinct from ticket issuance.
        c.termsAcceptedAt = new Date(this.now()).toISOString();
        c.paymentRef = 'MOCK-' + randomUUID();
        c.bookingRef = this.airline.book(id, false);
        c.stage = 'confirmed';
        return;
      }
    }

    if (action === 'issue_ticket') {
      if (c.stage !== 'confirmed' || !c.bookingRef) return;
      if (c.ticketRef) return;
      c.ticketRef = 'TKT-' + randomUUID();
      c.ticketEvidence = 'EVD-TICKET-' + randomUUID();
      c.stage = 'ticketed';
      return;
    }

    if (action === 'schedule_change') {
      // Replay-safe: a second call keeps the same evidence and times.
      if (c.scheduleChange) {
        if (c.stage === 'ticketed') c.stage = 'schedule_changed';
        return;
      }
      if (c.stage !== 'ticketed' || !c.ticketRef) return;
      const segment = c.offer.segments[0];
      if (!segment) return;
      const previousDepartAt = segment.departAt;
      const previousArriveAt = segment.arriveAt;
      const date = c.search.date;
      const departAt = date + 'T14:40';
      const arriveAt = date + 'T15:45';
      c.scheduleChange = {
        previousDepartAt,
        previousArriveAt,
        departAt,
        arriveAt,
        evidence: 'EVD-SKDCHG-' + randomUUID(),
      };
      c.stage = 'schedule_changed';
      return;
    }

    if (action === 'acknowledge') {
      if (c.stage !== 'schedule_changed' || !c.scheduleChange) return;
      c.stage = 'acknowledged';
      return;
    }

    if (action === 'request_cancel') {
      if (!['confirmed', 'ticketed', 'schedule_changed', 'acknowledged'].includes(c.stage)) return;
      c.stage = 'cancel_requested';
      return;
    }

    if (action === 'accept_cancel') {
      if (c.stage !== 'cancel_requested') return;
      c.stage = 'cancel_accepted';
      return;
    }

    if (action === 'refund_initiate') {
      if (c.stage !== 'cancel_accepted' || c.refund || !c.paymentRef) return;
      const grossMinor = c.totalMinor;
      const nonrefundableFeeMinor = Math.min(servicingNonrefundableFeeMinor, grossMinor);
      c.refund = {
        originalPaymentRef: c.paymentRef,
        grossMinor,
        nonrefundableFeeMinor,
        netMinor: grossMinor - nonrefundableFeeMinor,
        reference: 'RFD-' + randomUUID(),
      };
      c.stage = 'refund_initiated';
      return;
    }

    if (action === 'refund_process') {
      if (c.stage !== 'refund_initiated' || !c.refund) return;
      c.stage = 'refund_processed';
      return;
    }

    if (action === 'refund_settle') {
      if (c.stage !== 'refund_processed' || !c.refund) return;
      c.stage = 'settled';
    }
  }
}

export const servicingTerms = servicingFareRules;
export const legacyNonrefundableTerms = legacyFareRules;
export const refundStepOrder = refundStages;
