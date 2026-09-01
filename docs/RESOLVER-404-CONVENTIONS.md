# Convention: public detail pages 404 (not 500) when the record is gone

**Rule:** a public "get one by slug or id" GraphQL query that an SSR page renders
must be **nullable** and **return `null` on miss** (never throw). The page calls
`notFound()` on null and the branded 404 renders.

## Why this matters

If a stale or renamed detail URL returns **HTTP 500**, search engines treat it as
"temporary, retry later" and keep the dead URL indexed. A gone page should return
**404** so it drops out of the index. The trap that turns not-found into a 500:

1. A code-first query typed **non-null**: `@Query(() => Thing)` compiles to
   `thingBySlug(...): Thing!`.
2. The service **throws `NotFoundException`** (or returns `null` into that non-null
   field), so GraphQL emits an error in `errors[]`.
3. The SSR fetch **re-throws GraphQL errors**, so the Next.js page throws and
   renders a 500 before its `if (!x) notFound()` ever runs.

Making the query nullable and returning `null` means a genuine miss is
`{ data: { thingBySlug: null } }` with no `errors[]`, so the page's `notFound()`
branch runs and produces the branded 404.

## Backend: nullable query, service returns null

```ts
// resolver — public read path
@Query(() => Thing, { nullable: true })
async thingByBrandAndSlug(...args): Promise<Thing | null> {
  return this.svc.findByBrandAndSlug(...args);
}

// service — return null on miss, do NOT throw for the public read path
async findByBrandAndSlug(brandSlug: string, slug: string): Promise<Thing | null> {
  return this.prisma.client.thing.findFirst({ where: { brandSlug, slug }, include });
}
```

## Frontend: notFound() on null

```ts
// app/[locale]/things/[brand]/[slug]/page.tsx
import { notFound } from 'next/navigation';

const thing = await fetchThing(brand, slug); // SSR GraphQL read
if (!thing) notFound();                       // -> branded [locale]/not-found.tsx (404)
```

If you add an SSR fetch helper that re-throws GraphQL errors (a common
`throwOnTransient: true` pattern), keep that behavior — it still protects against
real outages and poisoned-cache blips. The point is that a genuine "not found" is
now `data: { field: null }`, not an error, so it no longer trips the re-throw.

## What NOT to change

- **Admin and mutation paths may keep throwing `NotFoundException`.** They want a
  hard error, not a silent null. This convention is specifically for the **public
  read path** an SSR page renders and a crawler can hit with a stale URL.
- In this template, the example `user(where)` query is auth-guarded and admin-ish,
  so it deliberately still throws on miss. It is not a public by-slug page.

## Related trap: don't let the throttler 500 your SSR reads

All SSR reads share one frontend egress IP, so a global per-IP throttler can starve
them and make every detail page 500 under load. The template's
`GraphqlThrottlerGuard` (`apps/backend/src/common/guards/graphql-throttler.guard.ts`)
already ships a `shouldSkip` exemption hook: add read-heavy public query names to
`EXEMPT_OPERATIONS` (by GraphQL operation name) or `EXEMPT_FIELDS` (by field name)
so they are not rate-limited alongside auth mutations.

## Verify

```bash
# stale/bogus slug -> 404 (not 500)
curl -s -o /dev/null -w "%{http_code}\n" https://<app>/<locale>/<things>/<brand>/<bogus-slug>
# real slug -> 200
# GraphQL for a missing slug -> {"data":{"thingByBrandAndSlug":null}} with no errors[]
```
