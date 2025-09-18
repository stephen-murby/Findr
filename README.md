# Findr

Findr is a map-first social network for discovering, hosting and attending events. It is built with Next.js 14, Prisma and PostgreSQL and ships as an installable Progressive Web App.

## Features

- 📍 **Map centric UI** with clustered Leaflet markers, event popovers and viewport-based filtering.
- ⏱️ **Time slider** with past-week toggle to browse events across the next 90 days.
- 🎛️ **Event type filters** stored in the URL for shareable views.
- ✨ **Event management** for authenticated hosts, including location picker with facilities.
- 👥 **Attendance tracking** with optimistic UI and capacity guards.
- ✏️ **Profile editing** to update display name and avatar alongside hosted/attending lists.
- 🔐 **Authentication** via NextAuth with Google, Microsoft and email link providers.
- 📱 **PWA** ready with manifest, icons, offline shell and polite map tile caching.
- 🧪 **Testing & CI** with Vitest unit/component tests and Playwright scaffolding for E2E flows.
- 🐳 **Docker** support for production builds.

## Getting started

### Prerequisites

- Node.js 18+
- pnpm 8+
- PostgreSQL 14+ running locally (or a connection string to a hosted instance)

### Installation

```bash
pnpm install
```

This step also runs `scripts/generate-icons.cjs` to build PWA icons locally so the repo can avoid shipping binary assets.

### Environment variables

Copy `.env.example` to `.env.local` and update values for your environment:

```bash
cp .env.example .env.local
```

You must set:

- `DATABASE_URL` – PostgreSQL connection string.
- `NEXTAUTH_SECRET` – secure random string.
- Provider credentials (`GOOGLE_*`, `MICROSOFT_*`) if enabling OAuth.
- SMTP settings (`EMAIL_SERVER_*`, `EMAIL_FROM`) for the magic-link provider.

Optional:

- `NEXT_PUBLIC_MAPBOX_TOKEN` – if you wish to switch to Mapbox tiles (the app defaults to OpenStreetMap).

### Database

Run migrations and seed demo data (Croyde Bay, Exeter, Bristol, Manchester):

```bash
pnpm prisma migrate dev
pnpm prisma db seed
```

### Development

```bash
pnpm dev
```

Visit `http://localhost:3000`.

### Tests & quality gates

```bash
pnpm lint
pnpm typecheck
pnpm test         # Vitest unit/component tests
pnpm e2e          # Playwright E2E (requires app running and seeded auth)
```

> **Note:** The Playwright flow is scaffolded and marked as skipped by default because it requires a running dev server plus valid OAuth credentials. Unskip and adapt as part of your deployment pipeline when those credentials are available.

### Building

```bash
pnpm build
pnpm start
```

### Docker

```bash
docker build -t findr .
docker run --env-file .env.local -p 3000:3000 findr
```

## Project structure

```
app/              # Next.js App Router routes (map, events, auth, profile)
components/       # Reusable UI, forms, map wrapper, providers
lib/              # Prisma client, auth config, validators, serializers
prisma/           # Prisma schema, migration and seed data
public/           # Manifest, (generated) icons and other PWA assets
scripts/          # Utility scripts such as the icon generator
tests/            # Vitest unit & component tests, Playwright E2E specs
```

## Testing strategy

- **Unit**: Validation schemas and server utilities with Vitest.
- **Component**: React Testing Library focuses on map/filter UI behaviour.
- **E2E**: Playwright scenario for create → display → attend (skipped placeholder awaiting live credentials).
- **CI**: GitHub Actions workflow runs linting, type checks, unit tests, migrations against a Postgres service, installs Playwright browsers and executes the (skipped) E2E suite.

## PWA considerations

- `manifest.json` plus generated maskable, apple-touch and standard icons (run `pnpm run generate:icons` to recreate).
- `next-pwa` driven service worker with runtime caching for OpenStreetMap tiles and fonts.
- `/offline` route used as fallback messaging when offline.

## Map provider switch

By default the app serves OpenStreetMap tiles. Provide a `NEXT_PUBLIC_MAPBOX_TOKEN` env var and adjust the `EventMap` tile layer URL to use Mapbox styles if required (the component has been designed so that change remains isolated).

## Assumptions & notes

- Email magic links require a working SMTP server (e.g. Resend, Postmark or an internal relay).
- Attendance limits rely on database constraints; Prisma validations prevent overbooking in race conditions.
- The seeded demo data includes a "Croyde Weekend Sessions" LIVE_MUSIC event happening this weekend near Croyde Bay (Devon, UK) for the acceptance test scenario.
- Playwright automation is scaffolded to integrate once OAuth test credentials are available.

## Quick commands

```bash
# setup
pnpm install
pnpm prisma migrate dev
pnpm prisma db seed
pnpm dev

# test
pnpm test
pnpm e2e
```

## Support for future agents

Key entry points:

- `components/home/home-shell.tsx` owns map filters, time window state and fetch logic.
- API routes under `app/api/*` are backed by shared validation (Zod) and the `serializeEvent` helper.
- Forms reuse the `EventForm` component with thin wrappers for create/update flows.
- PWA icons are generated on install via `scripts/generate-icons.cjs`; adjust the generator if you need new sizes or branding.

Happy exploring! 🌊
