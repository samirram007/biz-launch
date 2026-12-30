# BizLaunch Frontend Monorepo

The repo root is the pnpm workspace for the frontend apps. The Laravel API lives separately in `api/`.

## Apps

- `apps/web` — public website (`http://localhost:5173`)
- `apps/admin` — admin panel (`http://localhost:5174`)

Both apps use `VITE_API_URL` from their `.env` file. Copy `.env.example` to `.env` in each app.

## Commands

Run these from the repo root:

```bash
pnpm install
pnpm dev:web
pnpm dev:admin
pnpm build
pnpm typecheck
pnpm sitemap
```

Filter a single app with pnpm:

```bash
pnpm --filter @bizlaunch/web dev
pnpm --filter @bizlaunch/admin build
```
