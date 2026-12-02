# RideRadar

RideRadar is a React, TypeScript, Vite and Express website for comparing ride-fare information across Indian ride apps. It includes Google Maps-style place search, precise pickup/drop selection, route information, sourced fare rules, app handoff links, realistic 3D vehicle scenes, dark/light mode, and graceful fallbacks when WebGL is unavailable.

## Technology

- React 19 and TypeScript
- Vite 7
- Express 5
- Tailwind CSS 4
- Three.js, React Three Fiber and Drei
- Framer Motion and Lucide icons
- pnpm 11

This is a Node.js project. A Python `requirements.txt` or `pyproject.toml` is not used; `package.json` and `pnpm-lock.yaml` are the equivalent dependency manifests.

## Requirements

- Node.js 22 or newer
- pnpm 11.25.0, enabled through Corepack
- A Maps proxy/service configuration for search, reverse geocoding and directions

Enable pnpm with:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

## Run locally

```bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

The development server runs at `http://localhost:3000` by default.

For a production-style local run:

```bash
pnpm build
pnpm start
```

## Environment variables

The server reads these variables at runtime:

| Variable | Required for | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `MANUS_API_URL` | Maps features | Base URL for the configured Maps proxy/service. |
| `MANUS_API_KEY` | Maps server routes | Server-side Maps proxy key. Never expose this in browser code. |
| `MANUS_API_BROWSER_KEY` | Interactive map | Browser-safe key used to load the interactive Maps JavaScript API. |

Copy `.env.example` to `.env` and fill in values supplied by your hosting platform or Maps provider. Never commit `.env` or real API keys.

## Useful commands

```bash
pnpm dev                    # Development server with Vite HMR
pnpm typecheck              # TypeScript check only
pnpm build                  # Typecheck and create dist/
pnpm start                  # Serve the production build
```

## Project structure

```text
src/pages/       Page-level routes and product sections
src/components/  Shared UI, maps, 3D scenes and animations
src/data/        Sourced fare rules, providers and vehicle metadata
src/lib/         API and ride-app handoff helpers
server/          Express server, Maps proxy and SPA serving
public/          Static favicon and route manifest
assets-src/      Local source 3D models for development/reference
scripts/         Reproducible asset-generation scripts
Dockerfile       Multi-stage production container build
```

## Maps and hosted assets

The production project uses the Manus Maps proxy and Manus Storage paths for generated 3D, image and GIF assets. Those paths are intentionally kept out of browser code where credentials are involved. If you run the project outside Manus, configure equivalent public asset URLs in `src/data/liveries.ts`, `src/components/Highway.tsx`, `src/pages/Home.tsx`, and the Maps routes in `server/index.mjs`, or replace them with local files under `public/`.

## GitHub and deployment

The repository is ready to push to GitHub:

```bash
git init
git add .
git commit -m "Initial RideRadar project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

RideRadar is a server-backed app, so the deployment platform must support a Node.js server or Docker container. The included `Dockerfile` listens on the `PORT` environment variable and exposes `/api/health` for health checks. A static-only hosting configuration is not sufficient because Maps requests are proxied through Express.

## Data and limitations

Fare values are sourced and labeled with effective dates and source links. RideRadar does not scrape private ride-app sessions or invent live quotes. Provider handoff behavior depends on each app's documented deep-link and prefill support.

## License

Add the license that matches your intended distribution before publishing the repository publicly.
