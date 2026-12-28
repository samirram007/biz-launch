# BizLaunch API

Laravel 13 API-only backend for the BizLaunch frontend. It mirrors the frontend modules and returns camelCase JSON that matches the frontend TypeScript schemas.

## Setup

```bash
composer install
cp .env.example .env
# Set DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME and DB_PASSWORD in .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate:fresh --seed
php artisan serve
```

The default local `.env` uses MariaDB on port `3307`, database `biz-launch`. Tests use SQLite in memory.

Seeded demo login: `demo@bizlaunch.in` / `password` (change it before any shared environment).

Run tests:

```bash
php artisan test
```

## Module architecture

Every module follows the same transaction path:

```
Route -> Controller -> FormRequest -> Facade -> ServiceInterface -> Service
      -> RepositoryInterface -> Repository -> Eloquent Model -> Resource
```

- `app/Modules/<Module>/Contracts` holds service and repository interfaces.
- `app/Modules/<Module>/Services` holds business logic.
- `app/Modules/<Module>/Repositories` holds database queries.
- `app/Modules/<Module>/Facades` exposes the service through a Laravel facade.
- `app/Modules/<Module>/Http/Requests` validates every input.
- `app/Modules/<Module>/Http/Resources` shapes every response.
- `app/Providers/ModuleServiceProvider.php` binds interfaces to implementations.

Modules: `Auth`, `Catalog` (products), `Package` (packages, effort modes, plan builder), `Business`, `Idea`, `Operations`, `Roadmap`, `Demo`, `Support`.

## API endpoints

Base URL: `/api/v1`

### Public

| Method | Path | Frontend module |
|---|---|---|
| GET | `/health` | Service check |
| GET | `/ideas?q=&category=` | Ideas index |
| GET | `/ideas/{sectionId}` | Idea section detail |
| GET | `/products?q=&category=` | Product catalog |
| GET | `/products/{productId}` | Product detail with requirements, delivery steps, related businesses |
| GET | `/businesses?q=&category=&early=1&risk=&effort=&budget=` | 200 business ideas |
| GET | `/businesses/{businessId}` | Business detail with playbook, money math, products, related ideas |
| GET | `/packages` | Packages |
| GET | `/packages/effort-modes` | Effort modes |
| POST | `/packages/recommend` | Effort recommender |
| GET | `/packages/plan-builder` | Plan builder data |
| GET | `/how-we-work` | Transparency, research and operations playbook |
| GET | `/roadmap` | Roadmap phases and milestones |
| GET | `/demo` | Owner dashboard sample project |
| GET | `/answers` | FAQs, community spaces, threads and support channels |
| GET | `/faqs?q=&category=` | Searchable FAQs |
| GET | `/support/channels` | Contact channels |
| POST | `/support/requests` | Contact / support form submission |

`POST /packages/recommend` accepts `hoursPerWeek`, `launchDays`, `budget` (camelCase, matching the frontend) or `hours_per_week`, `launch_days`, `budget`.

### Auth (JWT)

| Method | Path | Auth |
|---|---|---|
| POST | `/auth/register` | No — rate-limited (`register`, 5/min per IP) |
| POST | `/auth/login` | No — rate-limited (`login`, 5/min per email+IP) |
| POST | `/auth/forgot-password` | No — rate-limited (`password-reset`, 6/min per IP) |
| POST | `/auth/reset-password` | No — needs `token`, `email`, `password`, `password_confirmation` |
| POST | `/auth/refresh` | Bearer token in header (expired tokens are accepted) |
| GET | `/auth/me` | Bearer token |
| PUT | `/auth/me` | Bearer token — update `name` and `email` |
| PUT | `/auth/password` | Bearer token — `current_password`, `password`, `password_confirmation` |
| POST | `/auth/logout` | Bearer token |
| GET | `/auth/social/{provider}/redirect` | No (`google`, `github`) |
| GET | `/auth/social/{provider}/callback` | No (`google`, `github`) |

API errors always return JSON: `{ "message": "..." }` for 401/403, and `{ "message": "...", "errors": { "field": ["..."] } }` for 422.

Send the token in the header:

```
Authorization: Bearer <accessToken>
```

### Authenticated progress sync

| Method | Path | Auth |
|---|---|---|
| GET | `/roadmap/progress` | Bearer token |
| PUT | `/roadmap/progress` | Bearer token |
| GET | `/demo/progress` | Bearer token |
| PUT | `/demo/progress` | Bearer token |

Roadmap progress body: `{ "done": ["validate:m1"] }`.

Demo progress body accepts the frontend shape: `{ "doneCount": 5, "selectedId": "crm", "checked": ["idea-to-structure:0"] }`.

### Careers

| Method | Path | Auth |
|---|---|---|
| GET | `/careers/jobs` (`q`, `department`, `location`, `work_mode`, `employment_type`, `page`, `per_page`) | Public |
| GET | `/careers/jobs/{slug}` | Public |
| POST | `/careers/jobs/{slug}/applications` (multipart, rate limited) | Public, Bearer token optional |
| GET | `/careers/applications/mine` | Bearer token |
| POST | `/careers/applications/{reference}/withdraw` | Bearer token |
| GET, POST | `/admin/careers/jobs` | Admin |
| GET, PUT, PATCH, DELETE | `/admin/careers/jobs/{id}` | Admin |
| GET | `/admin/careers/applications` (`job_opening_id`, `status`, `q`, `page`) | Admin |
| GET, PATCH, DELETE | `/admin/careers/applications/{id}` | Admin |
| POST | `/admin/careers/applications/{id}/notes` | Admin |
| GET | `/admin/careers/applications/{id}/resume` | Admin |

## Notes

- CORS allows `FRONTEND_URL` (default `http://localhost:5173`).
- Seed fixtures live in `database/data/` and are loaded from the existing frontend data modules.
- `.env` is ignored by git. Do not commit database passwords or `JWT_SECRET`.
