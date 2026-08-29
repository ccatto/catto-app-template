# Getting Started with the Catto App Template

## Prerequisites

- **Node.js**: >= 20.19.0 or >= 22.12.0 or >= 24.0.0
- **Yarn**: 1.22.22 (do NOT use npm — it corrupts the lockfile)
- **PostgreSQL**: 15+ (local or hosted, e.g., Neon)
- **Git**: Latest

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/your-org/your-app.git
cd your-app
yarn install
```

### 2. Set Up Environment Variables

```bash
# Frontend
cp apps/frontend/.env.example apps/frontend/.env.local

# Backend
cp apps/backend/.env.example apps/backend/.env
```

Edit both `.env` files with your database URL, auth secrets, etc.

### 3. Set Up the Database

```bash
# Push the Prisma schema to your database
yarn db:push

# (Optional) Seed with a sample admin user
yarn db:seed

# Open Prisma Studio to inspect data
yarn db:studio
```

### 4. Run Dev Servers

```bash
# Run everything (frontend + backend)
yarn dev

# Or run individually:
yarn dev:frontend    # http://localhost:3000
yarn dev:backend     # http://localhost:4000/graphql
```

## Project Structure

```
your-app/
├── apps/
│   ├── frontend/     # Next.js 16 (web + mobile UI)
│   ├── backend/      # NestJS (GraphQL API)
│   ├── database/     # Prisma ORM
│   └── mobile/       # Capacitor (iOS/Android wrapper)
├── docs/             # Documentation
├── turbo.json        # TurboRepo config
└── package.json      # Root workspace
```

## How To...

### Add a New Feature (Full Stack)

1. **Database**: Add your model to `apps/database/prisma/schema.prisma`, then run `yarn db:push && yarn prisma:generate`
2. **Backend**: Create a new module in `apps/backend/src/modules/your-feature/` with resolver, service, entity, and DTOs
3. **Frontend**: Create pages in `apps/frontend/app/[locale]/...`, add GraphQL queries in `lib/graphql/`, create components in `app/components/`
4. **i18n**: Add translation keys to `messages/en.json` and `messages/es.json`

### Add or Update a @ccatto/* Package

Packages live in the sister repo [`catto-packages`](https://github.com/ccatto/catto-packages):

1. Open `catto-packages` and add or modify the package there.
2. Bump the version in its `package.json` and merge to `main` — CI auto-publishes to npm.
3. Back in this repo, bump the version in `apps/frontend/package.json` or `apps/backend/package.json` and run `yarn install`.

### Add a New Language

1. Create `apps/frontend/messages/XX.json` (copy from `en.json`)
2. Add the locale to `apps/frontend/i18n.ts` (locales array, localeNames, localeFlags)
3. Translate the keys

### Deploy to Fly.io

See the deployment section in CLAUDE.md for commands. General flow:

1. Update version in `package.json`
2. Deploy backend: `fly deploy --config apps/backend/fly.toml`
3. Deploy frontend: `fly deploy` (from root)
4. Run migrations: `npx prisma migrate deploy`

> **Neon cost:** the API is set to scale to zero and the health check is DB-free, so
> Neon compute can suspend when idle. Set your Neon project's **max CU** and
> **autosuspend** once per app. See [NEON-DB-OPS.md](./NEON-DB-OPS.md).

## Go-Live Checklist

Things to remember once your fork is deployed to a real domain (easy to forget):

- [ ] **Set `NEXT_PUBLIC_BASE_URL`** to your production URL (drives canonical, OG, sitemap, robots).
- [ ] **Add a social share image** at `public/og-image.png` (1200x630) and uncomment the `images` lines in `app/[locale]/layout.tsx`.
- [ ] **Get indexed by Google (Search Console):**
  1. Add your deployed URL as a property at <https://search.google.com/search-console>.
  2. Choose the **HTML tag** verification method — Google gives you a token.
  3. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` in your env and deploy. Next.js renders the `<meta name="google-site-verification">` tag automatically (wired in `app/[locale]/layout.tsx`).
  4. Click **Verify** in Search Console.
  5. Under **Sitemaps**, submit `https://yourdomain.com/sitemap.xml`.
- [ ] **Review `robots.ts`** — confirm the `disallow` list matches your private routes.
- [ ] **(Optional) Bing Webmaster Tools** — same idea; add `verification.other` in the layout metadata if you want Bing indexing too.
- [ ] **Favicon set** — replace the default `public/favicon.ico`. Drop `icon.png`, `apple-icon.png` (180x180), and optionally `icon.svg` into `apps/frontend/app/`; Next.js wires them automatically.
- [ ] **Analytics (GA4)** — set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (format `G-XXXXXXXXXX`) and uncomment the GA4 snippet in `app/[locale]/layout.tsx`.
- [ ] **Error tracking (Sentry)** — `yarn add @sentry/nextjs`, run `npx @sentry/wizard@latest -i nextjs`, then set `NEXT_PUBLIC_SENTRY_DSN`.
- [ ] **Neon cost tuning** — in the Neon console, cap **autoscaling max CU** (start at `1`) and set a short **autosuspend** (e.g. `60s`). See [NEON-DB-OPS.md](./NEON-DB-OPS.md).

## Key Commands

| Command | Description |
|---------|-------------|
| `yarn dev` | Run all apps in development |
| `yarn dev:frontend` | Frontend only |
| `yarn dev:backend` | Backend only |
| `yarn build` | Build everything |
| `yarn db:push` | Push Prisma schema to DB |
| `yarn db:studio` | Open Prisma Studio |
| `yarn prisma:generate` | Generate Prisma client |
| `yarn test` | Run all tests |
| `yarn prettier` | Format all code |
| `yarn lint` | Lint all packages |

## Packages Included

| Package | Purpose |
|---------|---------|
| `@ccatto/ui` | Component library (ButtonCatto, CardCatto, etc.) |
| `@ccatto/logger` | Pino logger interface |
| `@ccatto/react-auth` | Frontend auth hooks |
| `@ccatto/react-contact` | Contact form hooks |
| `@ccatto/react-mobile` | Capacitor mobile hooks |
| `@ccatto/react-push` | Push notification hooks |
| `@ccatto/profanity` | Content moderation |
| `@ccatto/shared` | Shared types/utils |
| `@ccatto/nest-auth` | Backend auth module |
| `@ccatto/nest-email` | SendGrid email |
| `@ccatto/nest-payments` | Stripe payments |
| `@ccatto/nest-push` | Firebase push |
| `@ccatto/nest-recaptcha` | reCAPTCHA verification |
| `@ccatto/nest-sms` | Telnyx SMS |

> **Note**: These packages are consumed from npm under the `@ccatto` scope. Source lives in the sister repo [`catto-packages`](https://github.com/ccatto/catto-packages) — to iterate on a package, edit there, bump the version, and merge to `main` to auto-publish.

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS v4, Apollo Client
- **Backend**: NestJS 11, Apollo Server 4, GraphQL
- **Database**: PostgreSQL + Prisma 7
- **Auth**: Better Auth + JWT (dual-auth system)
- **Mobile**: Capacitor 8 (iOS/Android)
- **Monorepo**: Yarn Workspaces + TurboRepo
- **Testing**: Vitest (frontend), Jest (backend)
