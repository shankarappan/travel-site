import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { scenarios, demoNames, type Stage } from '../../server/flights/trial';
import { localRegister } from '../../server/flights/register';
import {
  FlightSupplierError,
  flightSandboxEnabled,
  publicFlightPreview,
  readFlightSupplierConfig,
  supplierErrorMessage,
  type FlightSupplierConfig,
} from '../../server/flights/config';
import { Submit } from './submit';
import { RouteChart } from './route-chart';
import { PlaneTakeoff, ArrowRight, Clock3, UsersRound, CalendarDays, Search } from 'lucide-react';
import './journey.css';

export const dynamic = 'force-dynamic';
function localOnly() {
  if (!flightSandboxEnabled()) notFound();
}
function readConfigSafe(): { config?: FlightSupplierConfig; configError?: string } {
  try {
    return { config: readFlightSupplierConfig() };
  } catch (error) {
    if (error instanceof FlightSupplierError) {
      return { configError: error.code };
    }
    return { configError: 'config' };
  }
}
function formatDuration(departAt: string, arriveAt: string) {
  const ms = Date.parse(arriveAt) - Date.parse(departAt);
  if (!Number.isFinite(ms) || ms <= 0) return 'Nonstop';
  const mins = Math.round(ms / 60000);
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}
function clock(iso: string) {
  const match = /T(\d{2}:\d{2})/.exec(iso);
  return match?.[1] ?? iso.slice(11, 16);
}
async function search(previous: string, form: FormData) {
  'use server';
  localOnly();
  let id: string;
  try {
    const input = Object.fromEntries(form);
    if (publicFlightPreview() && input.scenario === 'servicing') input.scenario = 'normal';
    const fresh = await localRegister().search(input);
    id = fresh.id;
    const old = localRegister().get(previous);
    if (old) {
      const names = [...old.names, ...demoNames.filter((name) => !old.names.includes(name))].slice(
        0,
        fresh.search.adults,
      );
      await localRegister().details(id, names, Math.min(old.bags, fresh.search.adults));
    }
  } catch (error) {
    if (error instanceof FlightSupplierError) {
      redirect(
        '/flights?supplier_error=' +
          encodeURIComponent(error.code) +
          '&id=' +
          encodeURIComponent(previous) +
          '&edit=route',
      );
    }
    redirect('/flights?invalid=1&id=' + encodeURIComponent(previous) + '&edit=route');
  }
  redirect('/flights?id=' + id);
}
async function saveDetails(id: string, form: FormData) {
  'use server';
  localOnly();
  try {
    await localRegister().details(id, form.getAll('name').map(String), Number(form.get('bags')));
  } catch {
    redirect('/flights?id=' + id + '&edit=details&error=1');
  }
  redirect('/flights?id=' + id);
}
async function advance(id: string, reviewedTotal: number, action: string) {
  'use server';
  localOnly();
  const checkout = localRegister().get(id);
  if (!checkout) redirect('/flights?missing=1');
  if (action === 'pay' && checkout.totalMinor !== reviewedTotal)
    redirect('/flights?id=' + id + '&updated=1');
  try {
    await localRegister().advance(id, action, reviewedTotal);
  } catch (error) {
    if (error instanceof FlightSupplierError) {
      redirect('/flights?id=' + id + '&supplier_error=' + encodeURIComponent(error.code));
    }
    throw error;
  }
  redirect('/flights?id=' + id);
}
const money = (minor: number) => 'NZD ' + (minor / 100).toFixed(2);
const titles: Partial<Record<Stage, string>> = {
  offer: 'Available flight',
  review: 'Review your booking',
  expired: 'Your fare has expired',
  declined: 'Payment declined',
  pending: 'Awaiting supplier confirmation',
  confirmed: 'Order confirmed',
  ticketed: 'Ticket issued',
  schedule_changed: 'Schedule changed',
  acknowledged: 'Schedule acknowledged',
  cancel_requested: 'Cancellation requested',
  cancel_accepted: 'Cancellation accepted',
  refund_initiated: 'Refund initiated',
  refund_processed: 'Refund processed',
  settled: 'Refund settled',
};
const terminalStages: Stage[] = [
  'pending',
  'confirmed',
  'declined',
  'expired',
  'ticketed',
  'schedule_changed',
  'acknowledged',
  'cancel_requested',
  'cancel_accepted',
  'refund_initiated',
  'refund_processed',
  'settled',
];
export default async function Flights({
  searchParams,
}: {
  searchParams: Promise<{
    id?: string;
    updated?: string;
    edit?: string;
    invalid?: string;
    missing?: string;
    error?: string;
    supplier_error?: string;
  }>;
}) {
  localOnly();
  const q = await searchParams,
    c = q.id ? localRegister().get(q.id) : undefined;
  const { config, configError } = readConfigSafe();
  const supplierMode = c?.supplier ?? config?.mode ?? 'mock';
  const orderMode =
    c?.orderMode ??
    (config?.duffel?.transport === 'fixture'
      ? 'local_fixture'
      : config?.mode === 'duffel-test'
        ? 'quote_only'
        : 'mock');
  const duffelCheckout = c?.supplier === 'duffel-test';
  const quoteOnly = duffelCheckout && c.orderMode === 'quote_only';
  const lockedRoute = [
    'pending',
    'confirmed',
    'ticketed',
    'schedule_changed',
    'acknowledged',
    'cancel_requested',
    'cancel_accepted',
    'refund_initiated',
    'refund_processed',
    'settled',
  ];
  const openSearch = !c || (q.edit === 'route' && !lockedRoute.includes(c.stage));
  const back = '/flights?id=' + c?.id;
  const originalFlight = c?.offer.segments[0];
  const flight =
    originalFlight && c?.scheduleChange
      ? {
          ...originalFlight,
          departAt: c.scheduleChange.departAt,
          arriveAt: c.scheduleChange.arriveAt,
        }
      : originalFlight;
  const empty = !duffelCheckout && c?.search.departure === 'afternoon';
  const searchedTotal = c?.searchedTotalMinor ?? c?.offer.total.amountMinor ?? 0;
  const title = openSearch
    ? 'Domestic flights'
    : empty
      ? 'No matching flights'
      : c?.stage === 'confirmed' &&
          c.search.scenario !== 'servicing' &&
          c.supplier !== 'duffel-test'
        ? 'Booking confirmed'
        : c?.stage === 'confirmed' && c.orderMode === 'local_fixture'
          ? 'Local fixture confirmation'
          : (titles[c!.stage] ?? 'Flight checkout');
  const editing = c?.stage === 'review' && q.edit === 'details';
  const servicing = c?.search.scenario === 'servicing' && c.supplier !== 'duffel-test';
  const terms = c && (
    <>
      <p>
        {c.offer.baggageSummary}
        {!duffelCheckout && <> Checked bag {money(c.bagMinor)} each.</>}
      </p>
      <p>{c.offer.fareRulesSummary}</p>
      {c.supplierNotice && <p className="flightNotice">{c.supplierNotice}</p>}
    </>
  );
  const dateLabel =
    c &&
    new Intl.DateTimeFormat('en-NZ', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(c.search.date));
  const tomorrow = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Pacific/Auckland',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(Date.now() + 86400000);
  const statusCopy = () => {
    if (!c) return '';
    if (c.stage === 'pending')
      return 'Your mock payment was received. Your booking is not yet confirmed. Check the existing order below before making any other booking.';
    if (c.stage === 'declined')
      return 'Your mock payment was declined. No booking was made. Review the search and sandbox payment scenario to try again.';
    if (c.stage === 'expired')
      return 'This quote can no longer be paid. Check availability again for a fresh fare.';
    if (c.stage === 'confirmed' && c.orderMode === 'local_fixture')
      return (
        'Local fixture confirmation only. Mock payment ' +
        c.paymentRef +
        '. Local reference ' +
        c.bookingRef +
        '. This is not a Duffel order.'
      );
    if (c.stage === 'confirmed' && servicing)
      return (
        'Payment and order are confirmed. Ticket not yet issued. Order reference: ' +
        c.bookingRef +
        '. An operator issues the ticket from /flights/operations.'
      );
    if (c.stage === 'confirmed')
      return 'Trial Air confirmed your booking. Reference: ' + c.bookingRef;
    if (c.stage === 'ticketed')
      return (
        'Ticket issued. Evidence: ' +
        c.ticketEvidence +
        '. Ticket: ' +
        c.ticketRef +
        '. Waiting for any schedule update from operations.'
      );
    if (c.stage === 'schedule_changed' && c.scheduleChange)
      return (
        'Schedule changed. New departure ' +
        clock(c.scheduleChange.departAt) +
        ', arrival ' +
        clock(c.scheduleChange.arriveAt) +
        '. Evidence: ' +
        c.scheduleChange.evidence +
        '. Acknowledge the updated times below.'
      );
    if (c.stage === 'acknowledged')
      return 'You acknowledged the updated times. You may request cancellation of the original route.';
    if (c.stage === 'cancel_requested')
      return 'Cancellation requested. Waiting for supplier acceptance via operations.';
    if (c.stage === 'cancel_accepted')
      return 'Supplier accepted the cancellation. Original-route refund steps continue in operations.';
    if (c.stage === 'refund_initiated' && c.refund)
      return (
        'Refund initiated on the original route. Gross ' +
        money(c.refund.grossMinor) +
        ', nonrefundable fee ' +
        money(c.refund.nonrefundableFeeMinor) +
        ', net ' +
        money(c.refund.netMinor) +
        '. Reference: ' +
        c.refund.reference
      );
    if (c.stage === 'refund_processed' && c.refund)
      return (
        'Refund processed. Net ' +
        money(c.refund.netMinor) +
        '. Reference: ' +
        c.refund.reference +
        '. Settlement confirmation is still pending.'
      );
    if (c.stage === 'settled' && c.refund)
      return (
        'Settlement confirmed. Gross ' +
        money(c.refund.grossMinor) +
        ', nonrefundable fee ' +
        money(c.refund.nonrefundableFeeMinor) +
        ', net ' +
        money(c.refund.netMinor) +
        '. Reference: ' +
        c.refund.reference
      );
    return '';
  };
  const supplierLabel =
    supplierMode === 'duffel-test'
      ? orderMode === 'local_fixture'
        ? 'Duffel fixture · local only'
        : 'Duffel test · quote only'
      : 'Sandbox';
  return (
    <section className={'flightJourney ' + (openSearch ? 'flightEntry' : 'flightBooking')}>
      <header className="flightMast">
        <div className="mastCopy">
          <p className="eyebrow">
            <PlaneTakeoff size={19} /> New Zealand · One way
          </p>
          <h1>{editing ? 'Edit travellers and bags' : title}</h1>
          <p className="mastRoute">
            {openSearch
              ? 'Auckland and Wellington'
              : c?.search.origin === 'AKL'
                ? 'Auckland to Wellington'
                : 'Wellington to Auckland'}{' '}
            <span>{supplierLabel}</span>
          </p>
        </div>
        <RouteChart />
      </header>
      {openSearch ? (
        <form className="flightPanel" action={search.bind(null, c?.id ?? '')}>
          {(q.missing || (q.id && !c)) && (
            <p role="alert">This checkout is unavailable. Search for a fresh fare.</p>
          )}
          {q.invalid && (
            <p role="alert">Enter a future departure date and choose one or two adults.</p>
          )}
          {(q.supplier_error || configError) && (
            <p role="alert">{supplierErrorMessage(q.supplier_error || configError)}</p>
          )}
          <div className="flightFields">
            <label>
              <PlaneTakeoff /> Route
              <select name="origin" defaultValue={c?.search.origin}>
                <option value="AKL">Auckland → Wellington</option>
                <option value="WLG">Wellington → Auckland</option>
              </select>
            </label>
            <label>
              <CalendarDays /> Departure date
              <input
                type="date"
                name="date"
                min={tomorrow}
                defaultValue={c?.search.date}
                required
              />
            </label>
            <label>
              <UsersRound /> Adults
              <select name="adults" defaultValue={c?.search.adults}>
                <option>1</option>
                <option>2</option>
              </select>
            </label>
            <label>
              <Clock3 /> Departure time
              <select name="departure" defaultValue={c?.search.departure}>
                <option value="any">Any time</option>
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
              </select>
            </label>
          </div>
          <div className="flightActions">
            {c && <Link href={back}>Cancel edits</Link>}
            <Submit busy="Searching flights…">
              <Search size={18} aria-hidden /> Search flights
            </Submit>
          </div>
          {config?.mode === 'mock' ? (
            <details className="flightSettings">
              <summary>Sandbox settings</summary>
              <label>
                Test scenario
                <select name="scenario" defaultValue={c?.search.scenario ?? 'normal'}>
                  {scenarios
                    .filter((scenario) => !publicFlightPreview() || scenario !== 'servicing')
                    .map((scenario) => (
                      <option key={scenario}>{scenario}</option>
                    ))}
                </select>
              </label>
            </details>
          ) : (
            <input type="hidden" name="scenario" value="normal" />
          )}
        </form>
      ) : (
        c &&
        flight && (
          <>
            {empty ? (
              <div className="flightPanel">
                <p>
                  Trial Air has no afternoon departures on this route. Choose morning or any time to
                  see the available flight.
                </p>
                <Link href={back + '&edit=route'}>Change search</Link>
              </div>
            ) : (
              <>
                {q.supplier_error && (
                  <p className="flightPanel" role="alert">
                    {supplierErrorMessage(q.supplier_error)}
                  </p>
                )}
                {c.stage === 'review' && (
                  <div className="flightTotal">
                    {q.updated && (
                      <p role="alert">
                        Your checkout total changed since you opened this page. Review it again
                        before paying.
                      </p>
                    )}
                    Current total · {c.search.adults} {c.search.adults === 1 ? 'adult' : 'adults'}{' '}
                    <strong>{money(c.totalMinor)}</strong>
                  </div>
                )}
                {terminalStages.includes(c.stage) && (
                  <div className="flightPanel" role="status">
                    {statusCopy()}
                  </div>
                )}
                <div className="flightPanel">
                  <div className="flightLine">
                    <h2>{dateLabel}</h2>
                    {['offer', 'review', 'expired', 'declined'].includes(c.stage) && (
                      <Link href={back + '&edit=route'}>Change itinerary</Link>
                    )}
                  </div>
                  <div className="flightSchedule">
                    <div>
                      <strong>{clock(flight.departAt)}</strong>
                      {flight.from}
                    </div>
                    <div className="flightDuration">
                      <ArrowRight aria-hidden size={24} />
                      {formatDuration(flight.departAt, flight.arriveAt)}
                      <br />
                      Nonstop
                    </div>
                    <div>
                      <strong>{clock(flight.arriveAt)}</strong>
                      {flight.to}
                    </div>
                  </div>
                  <p>
                    {c.offer.provider} · {flight.flightNumber} · NZ local time
                  </p>
                  {c.scheduleChange && (
                    <p className="flightNotice">
                      Previous times {clock(c.scheduleChange.previousDepartAt)}–
                      {clock(c.scheduleChange.previousArriveAt)}. Updated times shown above.
                    </p>
                  )}
                </div>
                {editing ? (
                  <form className="flightPanel" action={saveDetails.bind(null, c.id)}>
                    <h2>
                      {duffelCheckout ? 'Synthetic travellers' : 'Synthetic travellers and extras'}
                    </h2>
                    {q.error && (
                      <p role="alert">Choose a different synthetic name for each adult.</p>
                    )}
                    {c.names.map((name, i) => (
                      <label key={i}>
                        Adult {i + 1}
                        <select name="name" defaultValue={name}>
                          {demoNames.map((n) => (
                            <option key={n}>{n}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                    {!duffelCheckout && (
                      <label>
                        Checked bags · {money(c.bagMinor)} each
                        <select name="bags" defaultValue={c.bags}>
                          {c.names.map((_, i) => (
                            <option key={i}>{i}</option>
                          ))}
                          <option>{c.names.length}</option>
                        </select>
                      </label>
                    )}
                    <div className="flightActions">
                      <Link href={back}>Cancel edits</Link>
                      <Submit busy="Saving…">Save changes</Submit>
                    </div>
                  </form>
                ) : (
                  <>
                    {c.stage !== 'offer' && (
                      <div className="flightPanel">
                        <div className="flightLine">
                          <h2>{duffelCheckout ? 'Travellers' : 'Travellers and bags'}</h2>
                          {c.stage === 'review' && (
                            <Link href={back + '&edit=details'}>
                              {duffelCheckout ? 'Edit names' : 'Edit names and extras'}
                            </Link>
                          )}
                        </div>
                        <p>{c.names.join(' · ')}</p>
                        {!duffelCheckout && (
                          <p>
                            {c.bags} checked bags · {money(c.bags * c.bagMinor)}
                          </p>
                        )}
                      </div>
                    )}
                    <div className="flightPanel">
                      <h2>Economy fare</h2>
                      {terms}
                      {c.stage === 'review' && quoteOnly && (
                        <div className="flightNotice" role="note">
                          <p>
                            Remote Duffel test mode stops at quote review. Fare, times, carrier and
                            conditions come from Duffel. This sandbox does not create Duffel orders
                            or invent confirmations.
                          </p>
                        </div>
                      )}
                      {c.stage === 'review' && c.orderMode === 'local_fixture' && (
                        <div className="flightNotice" role="note">
                          <p>
                            Offline Duffel fixture transport. Paying records a mock local payment
                            and local confirmation reference only — not a Duffel order.
                          </p>
                        </div>
                      )}
                      {c.stage === 'review' && servicing && (
                        <div className="flightNotice" role="note">
                          <p>
                            Synthetic terms before payment. Paying confirms the mock order only.
                            Ticket issuance is a later operator step. If you cancel after order
                            confirmation, the supplier must accept your request. Any mock refund
                            shows gross, a NZD 45.00 nonrefundable fee, net, and a reference against
                            the original payment. Legacy nonrefundable fares still apply to other
                            sandbox scenarios.
                          </p>
                        </div>
                      )}
                      {c.totalMinor - c.bags * c.bagMinor !== searchedTotal && (
                        <p className="flightNotice">
                          The supplier updated the flight fare from {money(searchedTotal)} to{' '}
                          {money(c.totalMinor - c.bags * c.bagMinor)} when we checked availability.
                          Review the new total before paying.
                        </p>
                      )}
                      <div className="flightLine">
                        <span>
                          Total including fees · {c.search.adults}{' '}
                          {c.search.adults === 1 ? 'adult' : 'adults'}
                        </span>
                        <strong>{money(c.totalMinor)}</strong>
                      </div>
                      <p>
                        Flight fare per adult:{' '}
                        {money((c.totalMinor - c.bags * c.bagMinor) / c.search.adults)}
                      </p>
                      {c.refund && (
                        <div className="flightNotice">
                          <p>Original-route refund</p>
                          <p>Gross · {money(c.refund.grossMinor)}</p>
                          <p>Nonrefundable fee · {money(c.refund.nonrefundableFeeMinor)}</p>
                          <p>Net · {money(c.refund.netMinor)}</p>
                          <p>Reference · {c.refund.reference}</p>
                          <p>Original mock payment · {c.refund.originalPaymentRef}</p>
                        </div>
                      )}
                      {c.stage === 'offer' && (
                        <form action={advance.bind(null, c.id, c.totalMinor, 'reprice')}>
                          <Submit busy="Checking fare and booking status…">
                            Check current fare
                          </Submit>
                        </form>
                      )}
                      {c.stage === 'review' && quoteOnly && (
                        <p role="status">
                          Quote ready. Remote Duffel test mode does not accept payment or place
                          supplier orders from this page.
                        </p>
                      )}
                      {c.stage === 'review' && !quoteOnly && (
                        <form action={advance.bind(null, c.id, c.totalMinor, 'pay')}>
                          <Submit busy="Checking fare and booking status…">
                            {c.orderMode === 'local_fixture'
                              ? 'Accept fare and pay ' + money(c.totalMinor) + ' (local fixture)'
                              : 'Accept fare and pay ' + money(c.totalMinor) + ' (mock)'}
                          </Submit>
                        </form>
                      )}
                      {c.stage === 'pending' && (
                        <form action={advance.bind(null, c.id, c.totalMinor, 'reconcile')}>
                          <Submit busy="Checking supplier…">Check existing supplier order</Submit>
                        </form>
                      )}
                      {c.stage === 'schedule_changed' && (
                        <form action={advance.bind(null, c.id, c.totalMinor, 'acknowledge')}>
                          <Submit busy="Recording acknowledgement…">
                            Acknowledge updated times
                          </Submit>
                        </form>
                      )}
                      {servicing &&
                        ['confirmed', 'ticketed', 'schedule_changed', 'acknowledged'].includes(
                          c.stage,
                        ) && (
                          <form action={advance.bind(null, c.id, c.totalMinor, 'request_cancel')}>
                            <Submit busy="Submitting cancellation…">
                              Request cancellation (original route)
                            </Submit>
                          </form>
                        )}
                    </div>
                  </>
                )}
              </>
            )}
            {(c.stage === 'confirmed' || c.stage === 'settled') && (
              <Link href="/flights">Start a new search</Link>
            )}
            {!publicFlightPreview() && servicing && c.stage !== 'offer' && c.stage !== 'review' && (
              <Link href="/flights/operations">Open booking operations</Link>
            )}
          </>
        )
      )}
    </section>
  );
}
