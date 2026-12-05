import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it, expect } from 'vitest';
import { FlightRegister } from './register';

it('recovers a paid timeout after restart and handles a replay from another connection', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'synthetic-flights-'));
  const path = join(directory, 'test.sqlite');
  let register = new FlightRegister(path, { config: { mode: 'mock' } });
  try {
    const { id } = await register.search({
      origin: 'AKL',
      date: '2099-04-08',
      adults: 2,
      scenario: 'timeout',
    });
    await register.advance(id, 'reprice');
    await register.details(id, ['Robin Demo', 'Sam Sample'], 1);
    expect((await register.advance(id, 'pay', 25800)).stage).toBe('review');
    const paid = await register.advance(id, 'pay', 28300);
    expect(paid.paymentRef).toBeTruthy();
    expect(paid.bookingRef).toBeUndefined();
    register.close();
    register = new FlightRegister(path, { config: { mode: 'mock' } });
    const second = new FlightRegister(path, { config: { mode: 'mock' } });
    try {
      expect(register.pending()).toEqual([paid]);
      expect(await second.advance(id, 'pay', 28300)).toEqual(paid);
      const confirmed = await register.advance(id, 'reconcile');
      expect(confirmed.stage).toBe('confirmed');
      expect(confirmed.bookingRef).toBeTruthy();
      expect(confirmed.paymentRef).toBe(paid.paymentRef);
      expect(await second.advance(id, 'reconcile')).toEqual(confirmed);
      expect(second.pending()).toEqual([]);
    } finally {
      second.close();
    }
  } finally {
    register.close();
    rmSync(directory, { recursive: true });
  }
});

it('persists servicing ticket, schedule change and monotonic refund steps across restart', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'synthetic-servicing-'));
  const path = join(directory, 'test.sqlite');
  let register = new FlightRegister(path, { config: { mode: 'mock' } });
  try {
    const { id } = await register.search({
      origin: 'WLG',
      date: '2099-06-01',
      adults: 1,
      scenario: 'servicing',
    });
    await register.advance(id, 'reprice');
    const paid = await register.advance(id, 'pay', 12900);
    expect(paid.stage).toBe('confirmed');
    expect(paid.paymentRef).toBeTruthy();
    expect(paid.bookingRef).toBeTruthy();
    expect(paid.ticketRef).toBeUndefined();
    expect(paid.termsAcceptedAt).toBeTruthy();

    const ticketed = await register.advance(id, 'issue_ticket');
    expect(ticketed.stage).toBe('ticketed');
    expect(ticketed.ticketEvidence).toBeTruthy();
    expect((await register.advance(id, 'issue_ticket')).ticketEvidence).toBe(
      ticketed.ticketEvidence,
    );

    const changed = await register.advance(id, 'schedule_change');
    expect(changed.stage).toBe('schedule_changed');
    const evidence = changed.scheduleChange?.evidence;
    expect((await register.advance(id, 'schedule_change')).scheduleChange?.evidence).toBe(evidence);

    register.close();
    register = new FlightRegister(path, { config: { mode: 'mock' } });
    const resumed = register.get(id)!;
    expect(resumed.stage).toBe('schedule_changed');
    expect(resumed.scheduleChange?.evidence).toBe(evidence);
    expect(resumed.offer.segments[0]?.departAt).toBe('2099-06-01T09:00');
    expect(resumed.scheduleChange?.departAt).toBe('2099-06-01T14:40');

    await register.advance(id, 'acknowledge');
    await register.advance(id, 'request_cancel');
    await register.advance(id, 'accept_cancel');
    const initiated = await register.advance(id, 'refund_initiate');
    expect(initiated.stage).toBe('refund_initiated');
    expect(initiated.refund).toMatchObject({
      grossMinor: 12900,
      nonrefundableFeeMinor: 4500,
      netMinor: 8400,
    });
    expect(initiated.refund?.reference).toMatch(/^RFD-/);

    await register.advance(id, 'refund_process');
    const settled = await register.advance(id, 'refund_settle');
    expect(settled.stage).toBe('settled');

    const stages = register.events(id).map((e) => e.stage);
    expect(stages).toEqual([
      'offer',
      'review',
      'confirmed',
      'ticketed',
      'schedule_changed',
      'acknowledged',
      'cancel_requested',
      'cancel_accepted',
      'refund_initiated',
      'refund_processed',
      'settled',
    ]);
    expect(register.operations()).toEqual([]);
  } finally {
    register.close();
    rmSync(directory, { recursive: true });
  }
});
