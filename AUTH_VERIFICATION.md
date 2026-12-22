# Auth Verification

Date: 2026-12-21
Scope: full user auth system (API feature tests, web, admin, builds).

Environment notes:
- `php artisan test` runs on SQLite in-memory (`phpunit.xml`). Result: **38 passed (692 assertions)**.
- The local MariaDB dev database (`127.0.0.1:3307`, `biz-launch`) was **not running** in this environment. For the browser walkthrough only, the API ran with a throwaway SQLite file seeded with `DB_CONNECTION=sqlite DB_DATABASE=apps/api/storage/verify.sqlite php artisan migrate:fresh --seed --force` on `php artisan serve --port=8000`. The file was deleted after the run; no dev database data was changed.
- Web dev server (`http://localhost:5173`) and admin dev server (`http://localhost:5174`) were already running via Vite; they served the current source. `pnpm dev:web` / `pnpm dev:admin` were not restarted because Vite's command lock found those existing processes for this project.
- The UI walkthrough was driven by a temporary Node 24 script over headless Chrome (CDP): it registered/logged in, filled the real forms, reloaded pages and read the DOM/localStorage. The script was removed after the run; the table lists each check it evaluated.

## API feature tests

Command for this section: `cd apps/api && php artisan test --filter=AuthTest` (16 passed, 262 assertions), plus `--filter=AdminTest`, `--filter=ApiModulesTest`, `--filter=CommunityTest`, `--filter=DocumentTest`.

| # | Check | Test (file) | Result | Command |
|---|---|---|---|---|
| 1 | Register: success | `test_user_can_register_and_access_profile_with_jwt` (`tests/Feature/AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 2 | Register: duplicate email → 422 | `test_register_rejects_duplicate_email_and_invalid_input` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 3 | Register: bad email / short password / mismatch → 422 | `test_register_rejects_duplicate_email_and_invalid_input` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 4 | Register: response never contains password / remember token | `test_user_can_register_and_access_profile_with_jwt` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 5 | Register: rate limit kicks in (429) | `test_register_is_rate_limited` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 6 | Login: success returns a JWT | `test_login_refresh_and_logout_flow` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 7 | Login: wrong password → 401 | `test_invalid_credentials_are_rejected` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 8 | Login: unknown email → 401 | `test_invalid_credentials_are_rejected` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 9 | Login: rate limit kicks in (429) | `test_login_is_rate_limited` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 10 | `/auth/me`: works with a valid token | `test_user_can_register_and_access_profile_with_jwt` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 11 | `/auth/me`: 401 with no token | `test_me_rejects_missing_bad_and_expired_tokens` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 12 | `/auth/me`: 401 with a bad token | `test_me_rejects_missing_bad_and_expired_tokens` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 13 | `/auth/me`: 401 with an expired token | `test_me_rejects_missing_bad_and_expired_tokens` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 14 | Refresh: valid token gets a new token | `test_login_refresh_and_logout_flow` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 15 | Refresh: old token stops working (blacklist enabled) | `test_login_refresh_and_logout_flow` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 16 | Refresh: expired token can be refreshed; refreshed-away token is rejected | `test_refresh_works_with_an_expired_token`, `test_refresh_requires_a_token` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 17 | Logout: token invalidated; `/auth/me` returns 401 afterwards | `test_login_refresh_and_logout_flow` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 18 | Forgot + reset password: full flow works | `test_forgot_and_reset_password_flow` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 19 | Forgot + reset password: invalid or expired reset token rejected | `test_forgot_and_reset_password_flow`, `test_reset_password_rejects_an_expired_token` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 20 | Update profile works; duplicate email 422; email format 422 | `test_update_profile_and_change_password` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 21 | Change password: wrong current password rejected (422) | `test_update_profile_and_change_password` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 22 | Change password: new password works on login, old password fails | `test_update_profile_and_change_password` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 23 | Admin guard: every `/admin/*` route → 401 without token | `test_admin_routes_require_token_admin_role_and_allow_admins` (`AuthTest.php`, loops all admin routes/methods) | PASS | `php artisan test --filter=AuthTest` |
| 24 | Admin guard: every `/admin/*` route → 403 for a non-admin | `test_admin_routes_require_token_admin_role_and_allow_admins` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 25 | Admin guard: every admin GET route works for an admin | `test_admin_routes_require_token_admin_role_and_allow_admins` (`AuthTest.php`); writes covered by `AdminTest.php` + `CommunityTest.php` | PASS | `php artisan test --filter=AuthTest`, `--filter=AdminTest` |
| 26 | Ownership: user cannot read/change another user's bookings | `test_user_cannot_access_another_users_bookings_documents_or_progress` (`AuthTest.php`); `test_user_can_book_a_package_and_admin_can_manage_it` (`CommunityTest.php`) | PASS | `php artisan test --filter=AuthTest`, `--filter=CommunityTest` |
| 27 | Ownership: user cannot read/change another user's documents | `test_user_cannot_access_another_users_bookings_documents_or_progress` (`AuthTest.php`); access-control cases in `test_document_lifecycle_folders_permissions_and_sharing` (`DocumentTest.php`) | PASS | `php artisan test --filter=AuthTest`, `--filter=DocumentTest` |
| 28 | Ownership: user cannot read/change another user's progress | `test_user_cannot_access_another_users_bookings_documents_or_progress` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 29 | Social login: unsupported provider rejected on redirect and callback | `test_social_provider_redirect_and_unsupported_provider` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 30 | Social login: redirect URL returned for a configured provider (mocked Socialite) | `test_social_provider_redirect_and_unsupported_provider` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |
| 31 | Social login: callback creates user and returns a working token (mocked Socialite) | `test_social_login_creates_user_and_returns_working_token` (`CommunityTest.php`) | PASS | `php artisan test --filter=CommunityTest` |
| 32 | Consistent JSON error shape for 401 / 403 / 422 | `test_error_responses_use_a_consistent_json_shape` (`AuthTest.php`) | PASS | `php artisan test --filter=AuthTest` |

## Frontend checks

Builds (run before and after the walkthrough):

| Check | Command | Result |
|---|---|---|
| Web build + typecheck | `pnpm --filter @bizlaunch/web build` | PASS (exit 0) |
| Admin build + typecheck | `pnpm --filter @bizlaunch/admin build` | PASS (exit 0) |
| Typecheck all | `pnpm typecheck` | PASS (exit 0) |

Browser walkthrough (headless Chrome via CDP against the running dev servers; web `http://localhost:5173`, admin `http://localhost:5174`, API `http://localhost:8000` on seeded throwaway SQLite):

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Web: register from the login page lands back on `/account` | PASS | URL `/account`, token stored |
| 2 | Web: log out clears session and returns to `/login` | PASS | URL `/login?redirect=%2Faccount`, token `null` |
| 3 | Web: log in with email + password returns to `/account` | PASS | Heading "Hello, Verify User", token stored |
| 4 | Web: session survives a page reload | PASS | Reload kept `/account` and the same token |
| 5 | Web: account page has profile and password forms | PASS | `#account-name`, `#account-email`, `#current-password`, `#new-password`, `#confirm-password` present |
| 6 | Web: profile update works from the account page | PASS | "Profile updated." + heading "Hello, Verify Updated" |
| 7 | Web: change password works from the account page | PASS | "Password updated." |
| 8 | Web: log out after the password change works | PASS | Token `null`, `/login` |
| 9 | Web: `/account` while logged out redirects to `/login?redirect=/account` | PASS | URL `http://localhost:5173/login?redirect=%2Faccount` |
| 10 | Web: `/documents` while logged out redirects to `/login?redirect=/documents` | PASS | URL `http://localhost:5173/login?redirect=%2Fdocuments` |
| 11 | Web: `/book` while logged out redirects to `/login?redirect=/book` | PASS | URL `http://localhost:5173/login?redirect=%2Fbook` |
| 12 | Web: login with the changed password works and returns to the requested page | PASS | URL `http://localhost:5173/documents`, heading visible |
| 13 | Web: expired token is refreshed automatically once, request retried | PASS | Expired JWT set in localStorage; reload kept `/documents`; token replaced; exactly 1 non-OPTIONS `POST /auth/refresh` |
| 14 | Web: failed refresh logs the user out and redirects to `/login` | PASS | Invalid token set; reload ended at `/login`, token `null` |
| 15 | Admin: non-admin is refused with a clear message | PASS | Notice: "This account does not have admin access. Sign in with an admin account."; no token stored |
| 16 | Admin: admin can log in | PASS | Admin shell with Dashboard, token stored |
| 17 | Admin: session survives reload | PASS | Admin shell rendered after reload |
| 18 | Admin: expired token is refreshed automatically once, request retried | PASS | Admin shell stayed; token replaced; exactly 1 non-OPTIONS `POST /auth/refresh` |
| 19 | Admin: logout works and clears the token | PASS | Back to login card, token `null` |
| 20 | No uncaught page JS exceptions during the walkthrough | PASS | 0 `Runtime.exceptionThrown` events |

Issues found and fixed during verification:
- The 401 interceptor could trigger a second `/auth/refresh` when several requests sent with the same expired token failed at different times. Fixed in both `apps/web/src/lib/api.ts` and `apps/admin/src/lib/api.ts`: if the failed request used an older token than the one now stored, it retries with the stored token instead of refreshing again (`sentToken !== storedToken` branch). Verified by checks 13 and 18 (`refreshRequests=1`).
- Initial walkthrough count showed `refreshRequests=2`; this was the CORS preflight `OPTIONS` request plus the `POST` to `/auth/refresh`, not two refreshes. The check now counts non-OPTIONS requests only.

Notes / not covered here:
- Real social provider OAuth (Google/GitHub) was not exercised end-to-end: no provider credentials are configured in this environment. Redirect/callback behavior is covered by mocked Socialite feature tests (#29–#31).
- The walkthrough used a scripted browser against a seeded SQLite file because the MariaDB dev database was down. No manual human click-through was done.
- No failures remain; the final `php artisan test` and both builds are green.

## Final gate

| Check | Command | Result |
|---|---|---|
| Full API suite | `cd apps/api && php artisan test` | PASS — 38 passed (692 assertions) |
| Web build | `pnpm --filter @bizlaunch/web build` | PASS — exit 0 |
| Admin build | `pnpm --filter @bizlaunch/admin build` | PASS — exit 0 |
| Typecheck | `pnpm typecheck` | PASS — exit 0 |
