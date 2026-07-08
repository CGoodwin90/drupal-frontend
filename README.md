# drupal-frontend

Next.js 15 (App Router) frontend for the decoupled Drupal site. Fetches
content from Drupal's built-in JSON:API and renders a server-side article
listing on the homepage.

## Architecture

```
drupal-base/          ← Drupal 11 backend (JSON:API)
drupal-frontend/      ← this repo (Next.js 15 frontend)
```

## Prerequisites

- Node.js 22+
- The `drupal-base` Drupal backend running and accessible
- Drupal installed with the Standard profile and the `jsonapi` module enabled

## Local development

### Option A — Integrated with Lando (recommended)

Both services start together via a single `lando start` from `drupal-base`:

```bash
cd ../drupal-base
lando start
```

The frontend will be available at **http://drupal-frontend.lndo.site**

The Lando `frontend` service mounts this directory (`../drupal-frontend`) and
runs `npm run dev` automatically. Use `lando npm <args>` from `drupal-base`
to run npm commands inside the container.

### Option B — Standalone

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local and set NEXT_PUBLIC_DRUPAL_BASE_URL

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Drupal backend setup

The first time you set up the backend:

```bash
cd ../drupal-base

# Start Lando
lando start

# Install Drupal with the Standard profile (gives you the Article content type)
lando drush si standard --account-name=admin --account-pass=admin -y

# Enable JSON:API (ships in Drupal 11 core, just needs activating)
lando drush en jsonapi -y

# Export configuration so it's tracked in git
lando drush cex -y
```

Then create a few Article nodes in the Drupal admin
(`http://drupal-base.lndo.site/node/add/article`) and they will appear on
the Next.js homepage automatically.

## Project structure

```
app/
  layout.tsx      Root HTML layout (header + footer)
  page.tsx        Homepage — server component, fetches + renders articles
  globals.css     Minimal reset styles
lib/
  drupal.ts       JSON:API fetch helpers
types/
  drupal.ts       TypeScript types for JSON:API responses
.env.local.example  Environment variable template
```

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_DRUPAL_BASE_URL` | Base URL of the Drupal backend, no trailing slash |

## Production

Set `NEXT_PUBLIC_DRUPAL_BASE_URL` to your production Drupal URL in your
hosting environment. Make sure the Drupal `services.yml` `allowedOrigins`
list includes your production frontend URL.
