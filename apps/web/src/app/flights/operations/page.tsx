import Link from 'next/link';
import { notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { localRegister } from '../../../server/flights/register';
import { publicFlightPreview } from '../../../server/flights/config';
import type { Checkout, Stage } from '../../../server/flights/trial';
import { Submit } from '../submit';
import '../journey.css';

export const dynamic = 'force-dynamic';

const money = (minor: number) => 'NZD ' + (minor / 100).toFixed(2);

const nextAction: Partial<Record<Stage, { action: string; label: string }>> = {
  pending: { action: 'reconcile', label: 'Check supplier record' },
  confirmed: { action: 'issue_ticket', label: 'Issue ticket (delayed)' },
  ticketed: { action: 'schedule_change', label: 'Apply schedule change' },
  cancel_requested: { action: 'accept_cancel', label: 'Accept cancellation' },
  cancel_accepted: { action: 'refund_initiate', label: 'Initiate original-route refund' },
  refund_initiated: { action: 'refund_process', label: 'Process refund' },
  refund_processed: { action: 'refund_settle', label: 'Confirm settlement' },
};

async function operate(id: string, action: string) {
  'use server';
  if (process.env.NODE_ENV !== 'development' || publicFlightPreview()) notFound();
  await localRegister().advance(id, action);
  revalidatePath('/flights/operations');
}

function describe(c: Checkout) {
  if (c.stage === 'pending') return 'Mock payment received · awaiting supplier order confirmation';
  if (c.stage === 'confirmed' && c.search.scenario === 'servicing')
    return 'Order confirmed · ticket not yet issued (payment distinct from ticketing)';
  if (c.stage === 'ticketed') return 'Ticket issued · may apply a replay-safe schedule change';
  if (c.stage === 'schedule_changed')
    return 'Schedule updated · awaiting traveller acknowledgement';
  if (c.stage === 'cancel_requested')
    return 'Traveller requested cancellation · await supplier acceptance';
  if (c.stage === 'cancel_accepted')
    return 'Cancellation accepted · initiate original-route refund';
  if (c.stage === 'refund_initiated') return 'Refund initiated · process next';
  if (c.stage === 'refund_processed') return 'Refund processed · confirm settlement';
  return c.stage;
}

export default function Operations() {
  if (process.env.NODE_ENV !== 'development' || publicFlightPreview()) notFound();
  const queue = localRegister().operations();
  const pending = queue.filter((c) => c.stage === 'pending');
  const servicing = queue.filter((c) => c.search.scenario === 'servicing' && c.stage !== 'pending');
  return (
    <section className="flightJourney flightOperations">
      <header className="flightMast">
        <div className="mastCopy">
          <p className="eyebrow">Local sandbox</p>
          <h1>Booking operations</h1>
          <p className="mastRoute">Check the existing supplier order before retrying a booking.</p>
        </div>
      </header>

      <h2>Paid bookings awaiting supplier confirmation ({pending.length})</h2>
      {pending.length === 0 && <p className="flightPanel">No bookings need reconciliation.</p>}
      {pending.map((c) => (
        <article key={c.id} className="flightPanel">
          <h2>
            {c.offer.segments[0]?.from} → {c.offer.segments[0]?.to} · {c.search.date}
          </h2>
          <p>
            Mock payment received · {money(c.totalMinor)} · {c.paymentRef}
          </p>
          <Link href={'/flights?id=' + c.id}>Open traveller checkout</Link>
          <form action={operate.bind(null, c.id, 'reconcile')}>
            <Submit busy="Checking supplier…">Check supplier record</Submit>
          </form>
        </article>
      ))}

      <h2>Servicing queue ({servicing.length})</h2>
      {servicing.length === 0 && (
        <p className="flightPanel">
          No servicing work. Choose the servicing scenario on /flights, pay to confirm the order,
          then return here to issue the ticket.
        </p>
      )}
      {servicing.map((c) => {
        const step = nextAction[c.stage];
        const segment = c.offer.segments[0];
        return (
          <article key={c.id} className="flightPanel">
            <h2>
              {segment?.from} → {segment?.to} · {c.search.date}
            </h2>
            <p>{describe(c)}</p>
            <p>
              Payment · {c.paymentRef} · Order · {c.bookingRef}
              {c.ticketRef ? ' · Ticket · ' + c.ticketRef : ''}
            </p>
            {c.ticketEvidence && <p>Ticket evidence · {c.ticketEvidence}</p>}
            {c.scheduleChange && (
              <p>
                Schedule evidence · {c.scheduleChange.evidence} ·{' '}
                {c.scheduleChange.previousDepartAt.slice(11, 16)}→
                {c.scheduleChange.departAt.slice(11, 16)} /{' '}
                {c.scheduleChange.previousArriveAt.slice(11, 16)}→
                {c.scheduleChange.arriveAt.slice(11, 16)}
              </p>
            )}
            {c.refund && (
              <p>
                Refund gross {money(c.refund.grossMinor)} · nonrefundable fee{' '}
                {money(c.refund.nonrefundableFeeMinor)} · net {money(c.refund.netMinor)} ·{' '}
                {c.refund.reference} · original payment {c.refund.originalPaymentRef}
              </p>
            )}
            <Link href={'/flights?id=' + c.id}>Open traveller checkout</Link>
            {step && (
              <form action={operate.bind(null, c.id, step.action)}>
                <Submit busy="Updating booking…">{step.label}</Submit>
              </form>
            )}
          </article>
        );
      })}
    </section>
  );
}
