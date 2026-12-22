<div align="center">

# tjhorwood.com

**Personal website and portfolio for Taylor Horwood**

[![Live Site](https://img.shields.io/badge/Live-tjhorwood.com-0a66c2?style=for-the-badge)](https://tjhorwood.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)

</div>

A modern portfolio experience focused on clean design, motion, and technical storytelling.
The site introduces Taylor as a Site Reliability Engineer and full stack developer, with dedicated pages for projects, experience, and contact.

## Highlights

- Personal landing page with rotating role tags and quick contact actions
- About page with skills, tools, databases, and career timeline
- Projects gallery with detailed project pages and technology tags
- Blog and gear sections ready for future content
- Resume download and social links

## Live Content Structure

- `/` - Intro, profile, and CTA links
- `/about` - Background, technical stack, and work history
- `/projects` - Featured project portfolio
- `/blog` - Placeholder for upcoming posts
- `/gear` - Placeholder for recommended gear

## Tech Stack

- Next.js App Router (React 19)
- Tailwind CSS v4
- Framer Motion + custom animation components
- Radix UI primitives
- Payload CMS for content-driven pages and media
- Biome for formatting and linting
- Docker Compose + Helm manifests for deployment

## Local Development

```bash
pnpm install
pnpm dev
```

App runs on `http://localhost:3031`.

## Scripts

```bash
pnpm dev           # local dev server (port 3031)
pnpm build         # production build
pnpm start         # run production server
pnpm lint          # biome check
pnpm format        # biome format
pnpm docker:build  # docker compose build
pnpm docker:deploy # docker compose up -d
```

## Environment

Copy `.env.example` to `.env` and replace every placeholder before running a production build or deployment. Production startup fails closed when `PAYLOAD_SECRET` is missing.

Key settings:

- `DATABASE_URI` / `POSTGRES_*` for Payload's Postgres database
- `PAYLOAD_SECRET` for Payload auth/session signing
- `NEXT_PUBLIC_SITE_URL` for public canonical URLs
- `S3_*` and `GARAGE_*` for Garage-backed Payload media storage

## Analytics (Umami)

The public frontend uses Umami; the Payload admin layout is not tracked.

1. Open `https://analytics.tjhorwood.com` (internal alias: `https://umami.lab.tjhorwood.com`), add/select
   the `tjhorwood.com` website. Its public website UUID (not an API key) is
   `fb1e9a81-69ec-4017-b1fe-9cfe326775e9`, also provided in `.env.example`.
2. Set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` before `pnpm build`. A blank value disables
   tracking. For Docker builds, pass it explicitly:
   ```bash
   # Set BUILD_PAYLOAD_SECRET to a fresh, disposable build-only secret (not production).
   docker build --secret id=payload_secret,env=BUILD_PAYLOAD_SECRET --build-arg NEXT_PUBLIC_UMAMI_WEBSITE_ID="$NEXT_PUBLIC_UMAMI_WEBSITE_ID" -t "registry.tjhorwood.com/tjhorwood/tjhorwood:umami-$(git rev-parse --short=12 HEAD)" .
   ```
   Next.js embeds this public value in the client bundle. Changing only a running
   container's environment does not update it; rebuild the image first.
3. The public tracker URL is explicitly `https://analytics.tjhorwood.com/script.js`,
   with `data-host-url="https://analytics.tjhorwood.com"` for the collector.
   Configure public DNS/ingress for the HTTPS script and cross-origin `/api/send`.
   The public dashboard uses Umami authentication; its internal alias remains available.
   No same-origin `/umami` fallback is configured. BuildKit mounts the disposable
   build secret only during compilation; production still needs its own runtime
   `PAYLOAD_SECRET`. Local `.env*` files are excluded from the Docker context.
4. After deployment, check browser Network for the script and successful collector
   requests, navigate between public routes, then confirm pageviews in Umami.
   Repeat with DNT/GPC enabled and confirm neither endpoint is requested.

Tracking loads only in production on `tjhorwood.com` and `www.tjhorwood.com`.
Localhost, previews, development/test builds, DNT and GPC opt-outs do not request
its script. Umami's native automatic pageviews/history integration handles SPA
navigation; do not add a second route-change tracker. No visitor identification
or custom conversion tracking is configured. DNT is also enabled on the tracker
as defense in depth; privacy preferences are checked before loading it.

Run `pnpm test:analytics` for tracker configuration/privacy regression tests.
This migration changes this site's tracker only; it does not retire shared Matomo
infrastructure or alter other sites' analytics.

## Deployment

### Docker Compose

The frontend follows `registry.tjhorwood.com/tjhorwood/tjhorwood:latest` by explicit
request. The current release also has the stable tag `v1.0.3`
(source revision `7c8c1c942ace2f24c40d9e136c8eb0a4f7592e64`). It contains the
public analytics URL and website ID at build time. Deploy only the frontend:

```bash
docker compose -f compose.yml config --quiet
docker compose -f compose.yml pull frontend
docker compose -f compose.yml up -d --no-deps --no-build --pull never frontend
```

Do not recreate Postgres/Garage or remove volumes for an analytics-only release.
Before deployment, tag the previous frontend image `tjhorwood-frontend:rollback-before-umami`.
For rollback, restore the previous Compose image and recreate only the frontend.
Verify the running image ID, HTTP readiness and the browser's actual `script#umami-analytics`
(`defer`, `src`, `data-website-id`), plus successful `/api/send` requests.

## Contact

- Website: [tjhorwood.com](https://tjhorwood.com)
- GitHub: [@tjhorwood](https://github.com/tjhorwood)
- LinkedIn: [taylor-horwood](https://linkedin.com/in/tjhorwood)
- Email: [contact@tjhorwood.com](mailto:contact@tjhorwood.com)
