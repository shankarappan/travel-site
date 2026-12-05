# Aotearoa Trails

New Zealand-first intelligent travel platform (modular monolith).

## Quick start

```bash
pnpm install
pnpm build
pnpm test
pnpm --filter @travel/web dev
```

Admin app: `pnpm --filter @travel/admin dev` (port 3001).

## Documentation

- [Architecture](./docs/architecture.md)
- [MVP checklist](./docs/mvp-checklist.md)
- [ADR 0001 — Modular monolith](./docs/adr/0001-modular-monolith.md)
- [Master prompt](./docs/product/cursor-master-prompt.md)

## Packages

| Package | Purpose |
| --- | --- |
| `@travel/domain` | Entities, money, order state machine |
| `@travel/api-contracts` | Zod schemas shared by channels |
| `@travel/providers` | Supplier adapter interfaces |
| `@travel/ai` | Prompt registry and tool schemas |
| `@travel/observability` | Env validation + structured logging |
| `@travel/consent` | Append-only consent ledger + send policy helpers |
| `@travel/ui` | Design tokens and accessible UI primitives |
## Local domestic flight trial

For a shareable flight-only sandbox, build and start the web app with `PUBLIC_FLIGHT_PREVIEW=true` on a single Node instance. Set `FLIGHT_SANDBOX_DIR` to a writable, isolated directory for the preview's SQLite database. The preview uses synthetic flights and payments. The local operations queue, account APIs and other non-stay APIs are outside the public trial.

Use the existing web app in development mode. From the repository root, use Node 22 and pnpm 10.33.3, install with `pnpm install --frozen-lockfile`, then run `pnpm --filter '@travel/web^...' build` and `pnpm --filter @travel/web dev`. Use a clean local environment without supplier, payment or database credentials. Open http://localhost:3000/flights for flights or /search for the existing stays trial.

Choose Auckland–Wellington or the reverse, a future departure and one or two synthetic adults. Search, check the current fare, then explicitly accept the displayed NZD total. The scenario selector exercises a fare increase, expiry, decline or timeout. For timeout, refresh the checkout URL and reconcile the existing supplier order. A payment reference alone never confirms travel.

Run `pnpm --filter @travel/web test` for checkout and recovery tests. Use Node 22.13+ (built-in SQLite). The development server creates a private local directory, `.flight-sandbox/`, in its working directory. Checkout snapshots, mock payment references, simulated supplier orders and stage transitions persist there across restarts. Start from the same working directory to recover existing checkouts. Earlier in-memory sessions must start a new search. This store uses no external database settings.

For an operational rehearsal, choose the timeout scenario, pay once, and save the checkout URL. Open `/flights/operations` in the same local app. Find the paid pending booking and check its supplier record. Refresh the saved checkout URL to see the confirmed reference. A repeat lookup never submits another order. The operator queue is unauthenticated and development-only. Bind the trial to loopback (`next dev -H 127.0.0.1`) and use synthetic data only.

### Local servicing walkthrough (sandbox)

Use the same development server and `.flight-sandbox/` SQLite store. On `/flights`, open Sandbox settings and choose the `servicing` scenario (legacy scenarios keep the synthetic nonrefundable fare: no changes or refunds).

1. Search Auckland–Wellington (or reverse), check the current fare, and read the synthetic servicing terms shown before payment. Paying records terms acceptance, a mock payment reference, and an order confirmation. It does **not** issue a ticket.
2. Open `/flights/operations`. The order appears in the servicing queue as confirmed without a ticket. Choose **Issue ticket (delayed)** — ticket and evidence references are stored. Replaying the same action does not create a second ticket.
3. Choose **Apply schedule change**. Departure moves to 14:40 and arrival to 15:45 with schedule evidence. Replaying keeps the same evidence and times.
4. Open the traveller checkout URL. Acknowledge the updated times, then request cancellation of the original route.
5. Back in operations: accept cancellation, then advance refund as separate steps — initiate, process, confirm settlement. Each step is monotonic. The traveller view shows gross, nonrefundable fee (NZD 45.00), net, refund reference, and the original mock payment reference.

Run `pnpm --filter @travel/web test` to cover checkout recovery and the servicing path. No supplier, payment provider, or external database is required.

With the local dev server running, Chrome installed, and Playwright available to Node, run `node scripts/test-flight-servicing.cjs` for the two-browser-tab rehearsal. Set `FLIGHT_TRIAL_PORT` for a different loopback port and `PLAYWRIGHT_MODULE` for an existing external Playwright installation. The rehearsal creates one synthetic booking and takes it through settlement. Cancellation can also be requested directly after order confirmation.

### Optional Duffel test adapter (local only)

Default supplier mode remains `mock` (Trial Air), including the servicing walkthrough above. To exercise Duffel against the same `/flights` page without changing that default:

| Control | Values | Notes |
| --- | --- | --- |
| `FLIGHT_SUPPLIER_MODE` | `mock` (default), `duffel-test` | Explicit server config only. Misconfiguration surfaces on `/flights`; there is no silent mock fallback. |
| `FLIGHT_DUFFEL_TRANSPORT` | `network` (default for duffel-test), `fixture` | `fixture` is offline / injected responses for local rehearsal and tests. |
| `FLIGHT_DUFFEL_ACCESS_TOKEN` | must start with `duffel_test_` | Required only for `network` transport. Live keys are rejected. |

Network behaviour (when enabled):

- Host is fixed to `https://api.duffel.com` with `Duffel-Version: v2`. Redirects are rejected.
- Search uses `POST /air/offer_requests` (one-way slice, adult passengers, economy, `return_offers=true`).
- Reprice uses `GET /air/offers/{id}`.
- Only one-way **nonstop** offers matching the requested AKL↔WLG route, date, adult count, **NZD**, and unexpired window are shown. Carrier, times, duration and fare/baggage wording come from Duffel; the sandbox does not invent ancillary inclusions.
- **Remote `network` mode stops at quote review.** No Duffel order endpoints are called and no Duffel confirmation is fabricated.
- **`fixture` transport** may accept a mock local payment and a `LOCAL-FIXTURE-…` confirmation clearly labelled as local only — still not a Duffel order.
- Servicing scenarios stay on `mock` mode only.

Deterministic coverage lives in `apps/web/src/server/flights/duffel.test.ts` (injected transport, mapping filters, quote-only vs fixture confirmation, config guards). Run with `pnpm --filter @travel/web test`.

Before launch, settle supplier access and route coverage, merchant and NZD settlement arrangements, fare terms, servicing and refund ownership. Implement durable transactional order/payment storage, access control and operational reconciliation before using external systems.

