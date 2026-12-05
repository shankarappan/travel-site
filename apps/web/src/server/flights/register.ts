import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  FlightSupplierError,
  readFlightSupplierConfig,
  flightSandboxEnabled,
  type FlightSupplierConfig,
} from './config';
import { DuffelFlightAdapter } from './duffel-adapter';
import type { DuffelTransport } from './duffel-transport';
import { FlightTrial, type Checkout, type Stage } from './trial';

const operatorStages: Stage[] = [
  'pending',
  'confirmed',
  'ticketed',
  'schedule_changed',
  'cancel_requested',
  'cancel_accepted',
  'refund_initiated',
  'refund_processed',
];

export type FlightRegisterOptions = {
  config?: FlightSupplierConfig;
  duffelTransport?: DuffelTransport;
  now?: () => number;
};

// Each synchronous transaction concerns just one checkout. Mock supplier records
// are separate evidence, including when the simulated order response was lost.
export class FlightRegister {
  private db: DatabaseSync;
  private options: FlightRegisterOptions;

  constructor(file: string, options: FlightRegisterOptions = {}) {
    this.options = options;
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS checkout(id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, stage TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS supplier_order(checkout_id TEXT PRIMARY KEY, reference TEXT UNIQUE NOT NULL);
      CREATE TABLE IF NOT EXISTS booking_event(id INTEGER PRIMARY KEY, checkout_id TEXT NOT NULL, stage TEXT NOT NULL, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    `);
  }
  close() {
    this.db.close();
  }
  private config(): FlightSupplierConfig {
    return this.options.config ?? readFlightSupplierConfig();
  }
  private duffel(): DuffelFlightAdapter {
    return new DuffelFlightAdapter(
      this.config(),
      this.options.duffelTransport,
      this.options.now ?? Date.now,
    );
  }
  get(id: string): Checkout | undefined {
    const row = this.db.prepare('SELECT snapshot FROM checkout WHERE id=?').get(id);
    return row ? JSON.parse(String(row.snapshot)) : undefined;
  }
  pending(): Checkout[] {
    return this.db
      .prepare("SELECT snapshot FROM checkout WHERE stage='pending' ORDER BY rowid")
      .all()
      .map((row) => JSON.parse(String(row.snapshot)));
  }
  /** Local sandbox queue: paid pending, delayed ticketing, and refund steps. */
  operations(): Checkout[] {
    const placeholders = operatorStages.map(() => '?').join(',');
    return this.db
      .prepare(`SELECT snapshot FROM checkout WHERE stage IN (${placeholders}) ORDER BY rowid`)
      .all(...operatorStages)
      .map((row) => JSON.parse(String(row.snapshot)));
  }
  events(id: string): { stage: string; at: string }[] {
    return this.db
      .prepare('SELECT stage, at FROM booking_event WHERE checkout_id=? ORDER BY id')
      .all(id)
      .map((row) => ({ stage: String(row.stage), at: String(row.at) }));
  }
  private transact<T>(work: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  private save(c: Checkout, previous?: string) {
    this.db
      .prepare(
        'INSERT INTO checkout VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot,stage=excluded.stage',
      )
      .run(c.id, JSON.stringify(c), c.stage);
    if (previous !== c.stage)
      this.db
        .prepare('INSERT INTO booking_event(checkout_id,stage) VALUES(?,?)')
        .run(c.id, c.stage);
  }
  async search(raw: unknown) {
    const config = this.config();
    if (config.mode === 'duffel-test') {
      // Network/fixture I/O stays outside the SQLite lock; failures do not fall back to mock.
      const checkout = await this.duffel().search(raw);
      return this.transact(() => {
        this.save(checkout);
        return checkout;
      });
    }
    return this.transact(() => {
      const c = new FlightTrial(this.options.now ?? Date.now).search(raw);
      c.supplier = 'mock';
      c.orderMode = 'mock';
      this.save(c);
      return c;
    });
  }
  private update(id: string, operation: (trial: FlightTrial, c: Checkout) => void) {
    return this.transact(() => {
      const c = this.get(id);
      if (!c) throw new Error('Checkout unavailable');
      const previous = c.stage;
      const row = this.db
        .prepare('SELECT reference FROM supplier_order WHERE checkout_id=?')
        .get(id);
      const orders = new Map<string, string>();
      if (row) orders.set(id, String(row.reference));
      operation(new FlightTrial(this.options.now ?? Date.now, new Map([[id, c]]), orders), c);
      const reference = orders.get(id);
      if (!row && reference)
        this.db.prepare('INSERT INTO supplier_order VALUES(?,?)').run(id, reference);
      this.save(c, previous);
      return c;
    });
  }
  async advance(id: string, action: string, acceptedTotal?: number) {
    const existing = this.get(id);
    if (!existing) throw new Error('Checkout unavailable');

    if (existing.supplier === 'duffel-test') {
      const active = this.config();
      if (
        active.mode !== 'duffel-test' ||
        (active.duffel?.transport === 'fixture') !== (existing.orderMode === 'local_fixture')
      )
        throw new FlightSupplierError(
          'config',
          'This checkout requires its original Duffel transport.',
        );
      if (action === 'pay' && existing.stage === 'confirmed') return existing;
      if (action === 'reprice' && existing.stage === 'offer') {
        const priced = await this.duffel().reprice(structuredClone(existing));
        return this.transact(() => {
          const c = this.get(id);
          if (!c || c.stage !== 'offer') throw new Error('Checkout unavailable');
          const previous = c.stage;
          Object.assign(c, priced);
          this.save(c, previous);
          return c;
        });
      }
      if (action === 'pay' && existing.stage === 'review') {
        return this.transact(() => {
          const c = this.get(id);
          if (!c || c.stage !== 'review') throw new Error('Checkout unavailable');
          const previous = c.stage;
          this.duffel().pay(c, acceptedTotal);
          // Local fixture confirmation is not a Duffel supplier_order row.
          this.save(c, previous);
          return c;
        });
      }
      if (action === 'reconcile') {
        // Remote Duffel test never creates supplier orders; nothing to reconcile.
        return existing;
      }
      throw new FlightSupplierError(
        'unsupported',
        'This action is not available for Duffel test checkouts.',
      );
    }

    return this.update(id, (trial, c) => {
      if (action === 'pay' && c.stage === 'review' && c.totalMinor !== acceptedTotal) return;
      trial.advance(id, action);
    });
  }
  async details(id: string, names: string[], bags: number) {
    const existing = this.get(id);
    if (existing?.supplier === 'duffel-test') {
      // Duffel sandbox does not sell mock ancillaries; names only.
      return this.update(id, (trial) => trial.details(id, names, 0));
    }
    return this.update(id, (trial) => trial.details(id, names, bags));
  }
}

let local: FlightRegister | undefined;
export function localRegister() {
  if (!flightSandboxEnabled()) throw new Error('Flight sandbox unavailable');
  if (!local) {
    const dir = process.env.FLIGHT_SANDBOX_DIR || join(process.cwd(), '.flight-sandbox');
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    local = new FlightRegister(join(dir, 'bookings.sqlite'));
  }
  return local;
}
