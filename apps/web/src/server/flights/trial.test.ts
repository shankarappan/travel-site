import { describe, expect, it } from 'vitest';
import { FlightTrial, legacyNonrefundableTerms, servicingTerms } from './trial';

describe('local flight checkout', () => {
  const input = { origin: 'AKL', date: '2030-05-12', adults: 1, scenario: 'normal' };
  const create = () => new FlightTrial(() => Date.UTC(2030, 4, 1));
  it.each([1, 2])('confirms one order for %i adults across duplicate submits', (adults) => {
    const t = create(),
      { id } = t.search({ ...input, adults });
    expect(t.advance(id, 'pay').paymentRef).toBeUndefined();
    expect(t.advance(id, 'reprice').totalMinor).toBe(12900 * adults);
    const first = { ...t.advance(id, 'pay') };
    expect(first.stage).toBe('confirmed');
    expect(first.bookingRef).toBeTruthy();
    expect(t.advance(id, 'pay')).toEqual(first);
  });
  it('requires acceptance of the revised price', () => {
    const t = create(),
      c = t.search({ ...input, scenario: 'changed' });
    expect(t.advance(c.id, 'reprice').totalMinor).toBe(14900);
    expect(c.paymentRef).toBeUndefined();
    expect(c.offer.total.amountMinor).toBe(12900);
    expect(t.advance(c.id, 'pay').stage).toBe('confirmed');
  });
  it('expires even after reprice', () => {
    let now = Date.UTC(2030, 4, 1);
    const t = new FlightTrial(() => now),
      c = t.search(input);
    t.advance(c.id, 'reprice');
    now += 900000;
    expect(t.advance(c.id, 'pay').stage).toBe('expired');
    expect(c.paymentRef).toBeUndefined();
  });
  it('declines without ordering', () => {
    const t = create(),
      c = t.search({ ...input, scenario: 'declined' });
    t.advance(c.id, 'reprice');
    expect(t.advance(c.id, 'pay').stage).toBe('declined');
    expect(c.bookingRef).toBeUndefined();
  });
  it('recovers the supplier order after timeout without paying or ordering again', () => {
    const t = create(),
      c = t.search({ ...input, scenario: 'timeout' });
    t.advance(c.id, 'reprice');
    const pending = { ...t.advance(c.id, 'pay') };
    expect(pending.stage).toBe('pending');
    expect(pending.paymentRef).toBeTruthy();
    expect(pending.bookingRef).toBeUndefined();
    expect(t.advance(c.id, 'pay')).toEqual(pending);
    const recovered = { ...t.advance(c.id, 'reconcile') };
    expect(recovered.stage).toBe('confirmed');
    expect(recovered.paymentRef).toBe(pending.paymentRef);
    expect(t.advance(c.id, 'reconcile')).toEqual(recovered);
  });
  it('keeps legacy nonrefundable fare terms on non-servicing scenarios', () => {
    const t = create(),
      c = t.search(input);
    expect(c.offer.fareRulesSummary).toBe(legacyNonrefundableTerms);
  });
});

describe('local servicing scenario', () => {
  const input = { origin: 'AKL', date: '2030-05-12', adults: 1, scenario: 'servicing' as const };
  const create = () => new FlightTrial(() => Date.UTC(2030, 4, 1));

  it('separates payment and order confirmation from ticket issuance', () => {
    const t = create(),
      c = t.search(input);
    expect(c.offer.fareRulesSummary).toBe(servicingTerms);
    t.advance(c.id, 'reprice');
    const paid = t.advance(c.id, 'pay');
    expect(paid.stage).toBe('confirmed');
    expect(paid.paymentRef).toBeTruthy();
    expect(paid.bookingRef).toBeTruthy();
    expect(paid.ticketRef).toBeUndefined();
    expect(paid.termsAcceptedAt).toBeTruthy();
    expect(t.advance(c.id, 'issue_ticket').ticketRef).toBeTruthy();
    expect(c.stage).toBe('ticketed');
    expect(c.ticketEvidence).toMatch(/^EVD-TICKET-/);
    const again = { ...t.advance(c.id, 'issue_ticket') };
    expect(again.ticketRef).toBe(c.ticketRef);
    expect(again.ticketEvidence).toBe(c.ticketEvidence);
  });

  it('applies a replay-safe schedule change with traveller acknowledgement', () => {
    const t = create(),
      c = t.search(input);
    t.advance(c.id, 'reprice');
    t.advance(c.id, 'pay');
    t.advance(c.id, 'issue_ticket');
    const changed = t.advance(c.id, 'schedule_change');
    expect(changed.stage).toBe('schedule_changed');
    expect(changed.scheduleChange?.departAt).toBe('2030-05-12T14:40');
    expect(changed.scheduleChange?.arriveAt).toBe('2030-05-12T15:45');
    expect(changed.offer.segments[0]?.departAt).toBe('2030-05-12T09:00');
    const evidence = changed.scheduleChange?.evidence;
    const replay = t.advance(c.id, 'schedule_change');
    expect(replay.scheduleChange?.evidence).toBe(evidence);
    expect(replay.scheduleChange?.departAt).toBe('2030-05-12T14:40');
    expect(t.advance(c.id, 'acknowledge').stage).toBe('acknowledged');
    expect(t.advance(c.id, 'acknowledge').stage).toBe('acknowledged');
  });

  it('runs cancellation and original-route refund as separate monotonic steps', () => {
    const t = create(),
      c = t.search({ ...input, adults: 2 });
    t.advance(c.id, 'reprice');
    t.advance(c.id, 'pay');
    t.advance(c.id, 'issue_ticket');
    t.advance(c.id, 'schedule_change');
    t.advance(c.id, 'acknowledge');
    expect(t.advance(c.id, 'request_cancel').stage).toBe('cancel_requested');
    expect(t.advance(c.id, 'accept_cancel').stage).toBe('cancel_accepted');
    expect(t.advance(c.id, 'refund_process').stage).toBe('cancel_accepted');
    const initiated = t.advance(c.id, 'refund_initiate');
    expect(initiated.stage).toBe('refund_initiated');
    expect(initiated.refund).toEqual({
      originalPaymentRef: c.paymentRef,
      grossMinor: 25800,
      nonrefundableFeeMinor: 4500,
      netMinor: 21300,
      reference: initiated.refund!.reference,
    });
    expect(initiated.refund!.reference).toMatch(/^RFD-/);
    expect(t.advance(c.id, 'refund_initiate').refund?.reference).toBe(initiated.refund!.reference);
    expect(t.advance(c.id, 'refund_settle').stage).toBe('refund_initiated');
    expect(t.advance(c.id, 'refund_process').stage).toBe('refund_processed');
    expect(t.advance(c.id, 'refund_settle').stage).toBe('settled');
    expect(c.refund?.grossMinor).toBe(25800);
    expect(c.refund?.nonrefundableFeeMinor).toBe(4500);
    expect(c.refund?.netMinor).toBe(21300);
  });
});
