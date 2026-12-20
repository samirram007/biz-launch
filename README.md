# BizLaunch

pnpm workspace monorepo containing the website, the admin panel, and the Laravel API.

## Layout

```
apps/
  web/    @bizlaunch/web    public website, React + Vite (http://localhost:5173)
  admin/  @bizlaunch/admin  admin panel, React + Vite (http://localhost:5174)
  api/    @bizlaunch/api    Laravel 13 API (http://localhost:8000)
```

## Setup

```bash
pnpm install                      # JS deps for every app
cd apps/api && composer install   # PHP deps for the API
```

Copy `.env.example` to `.env` in each of `apps/web`, `apps/admin` and `apps/api`. The frontends read `VITE_API_URL`.

## Commands (run from the repo root)

```bash
pnpm dev:web       # website
pnpm dev:admin     # admin panel
pnpm dev:api       # php artisan serve
pnpm build         # build every app
pnpm typecheck
pnpm sitemap       # regenerate apps/web/public/sitemap.xml from apps/api/database/data
pnpm test:api      # php artisan test
```

Run a command for a single app with `pnpm --filter <name> <script>`, for example `pnpm --filter @bizlaunch/admin build`.

See `apps/api/README.md` for API endpoints and backend setup.
