# SunSide — Vercel deployment

This is a self-contained export of the SunSide app (sun-side seating planner)
prepared to deploy on Vercel as a **single project**: the React/Vite frontend
and the API run together under one domain, with the API implemented as
Vercel Serverless Functions instead of a persistent Express server.

This folder is independent of the main Replit `pnpm_workspace` project — it
has its own `package.json` and does not depend on the workspace packages.

## Structure

```
vercel-export/
├── api/                      # Serverless functions (each file = one endpoint)
│   ├── healthz.ts            # GET  /api/healthz
│   ├── geocode.ts            # GET  /api/geocode?q=...
│   ├── trip/analyze.ts       # POST /api/trip/analyze
│   └── _lib/                 # Shared logic, not deployed as routes
│       ├── schemas.ts        # Zod request/response validation
│       ├── sunMath.ts        # Sun position / bearing / seating-side math
│       ├── weather.ts        # Open-Meteo weather lookup
│       └── routing.ts        # OSRM / OpenRouteService routing lookup
├── src/                      # React frontend (components, pages, hooks)
│   └── api-client/           # Generated-style API client (fetch wrappers + React Query hooks)
├── index.html
├── vite.config.ts
└── vercel.json                # Rewrites: /api/* → functions, everything else → index.html
```

All API calls from the frontend use **relative paths** (e.g. `fetch('/api/geocode?...')`),
so they automatically work against whatever domain Vercel assigns — no
hardcoded backend URL.

## Environment variables

Copy `.env.example` to `.env` for local development:

```sh
cp .env.example .env
```

- `ORS_API_KEY` — optional. Improves road-routing accuracy (Car/Bus/Microbus)
  when OSRM's free public router is unavailable. The app works fully without it.
- `TEMP_HOT_THRESHOLD` / `TEMP_WARM_THRESHOLD` — optional temperature
  thresholds (°C) for the weather "Hot / Warm / Cool" badge. Defaults: 32 / 22.

**On Vercel**, these variables must be added under your project's
**Settings → Environment Variables** in the Vercel dashboard — `.env` files
are not deployed.

## Local development

Install dependencies once:

```sh
npm install
```

Run the frontend + serverless functions together (recommended — this is what
production will actually run):

```sh
npx vercel dev
```

The first run will ask you to link the folder to a Vercel project (choose
"no" if you just want to test locally without linking yet, or link it if
you're about to deploy). This serves the Vite frontend and the `/api/*`
functions on the same local port.

Alternatively, for frontend-only iteration with hot reload, run:

```sh
npm run dev
```

This starts plain `vite` and proxies `/api/*` requests to `http://localhost:3000`
(see `vite.config.ts`) — so run `npx vercel dev` in a second terminal if you
want working API calls while using this faster dev server.

## Deploying to Vercel

1. Push this folder to a GitHub repo (or push it as the root of its own repo).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Vite for the frontend and the `api/` folder for
   serverless functions — no extra configuration needed beyond what's in
   `vercel.json`.
4. Add the environment variables listed above under **Settings → Environment
   Variables** (all optional, but recommended for best routing accuracy).
5. Deploy. Both the site and the API will be served from the same
   `*.vercel.app` domain.

Alternatively, deploy from the CLI:

```sh
npx vercel        # preview deployment
npx vercel --prod # production deployment
```

## Notes

- There is no `app.listen(...)` anywhere in this export — Vercel runs each
  file in `api/` as its own isolated function per request, there is no
  long-running server process.
- The app is fully stateless — no database. Sun position, weather, and
  routing are all computed per-request against free public APIs (Nominatim,
  Open-Meteo, OSRM / OpenRouteService, and the `suncalc` library).
"# sunside" 
