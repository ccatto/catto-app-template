# Neon DB Ops: keeping idle compute (and cost) near zero

Neon bills per **CU-hour** (compute unit hour). You pay whenever the compute is
**awake**, not just when a query runs. A compute kept warm 24/7 at 1 CU is about
720 CU-hours/month even with zero users; on the Launch plan the cap rises to a
default max of 8 CU, which multiplies that. The goal is simple: let the compute
**suspend when idle** so you pay for a small fraction of the month.

This template already ships the code and infra defaults that make that possible.
The one thing it cannot set for you is the per-project Neon console config, so do
that once per app (see below).

## Do this once per app (Neon console, not in code)

Open your Neon project settings and set:

- **Autoscaling max CU: `1`** (raise later only if you measure a real need). This
  caps the worst-case burn.
- **Autosuspend (scale to zero): `60s`** (or your shortest acceptable value). This
  is what lets the compute suspend between bursts of traffic.

These live per Neon project and are not packageable, so they are not in the repo.
Ship them as part of each app's provisioning checklist.

## What the template already does for you

You get these by default; do not undo them:

1. **DB-free liveness health check.** `apps/backend/src/app.controller.ts` `/health`
   returns a static `{ status: 'ok' }` with no DB query. Platform health loops
   (Fly, k8s) hit this on a short interval; if it touched the DB it would keep Neon
   awake 24/7. Keep `/health` DB-free.
2. **Fly scales to zero.** `apps/backend/fly.toml` sets
   `auto_stop_machines = 'stop'`, `auto_start_machines = true`, and
   `min_machines_running = 0`, so the API itself suspends when idle and nothing is
   left pinging the DB.
3. **Neon serverless adapter.** Prisma uses `@prisma/adapter-neon` (`PrismaNeon`)
   in `apps/backend/src/prisma/prisma.service.ts` and `apps/database/index.ts`
   instead of a long-lived TCP pool, so idle connections do not pin the compute.
4. **In-memory cleanup, not DB cron.** The WebAuthn challenge cleanup
   (`apps/backend/src/auth/webauthn.service.ts`) runs on an in-memory `Map`, so its
   `setInterval` never wakes the DB.

## Rules to keep it cheap

- **Never wire a DB check into the platform health loop.** Liveness stays DB-free.
  If you need a DB readiness probe, expose it as a **separate** route (for example
  `/ready` doing a lightweight `SELECT 1`) and point only manual/deploy checks at
  it, never the short-interval platform health check.
- **Do not add short-interval DB-touching crons or `setInterval`s.** They keep the
  compute awake around the clock. Prefer in-memory work. If a job truly must hit
  the DB, run it infrequently and expect each run to wake the compute.
- **Keep using the Neon serverless adapter.** Do not swap back to a plain
  `PrismaClient` with a persistent pool.

## Optional: a separate readiness route

If you want a DB-backed readiness probe, add it alongside the liveness route and
keep it off the platform health loop:

```ts
// apps/backend/src/app.controller.ts (illustrative)
@Get('ready')
async getReady() {
  await this.prisma.client.$queryRaw`SELECT 1`;
  return { status: 'ready' };
}
```

Wire it only into deploy smoke tests or manual checks. If the platform pings it on
a short interval, you are back to keeping Neon awake 24/7.

## Reference

Full incident writeup that motivated these defaults lives in the
PicklePaddleReviews repo: `docs/NEON-DB-OPS.md`.
