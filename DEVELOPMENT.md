# Development checklist

- [x] Initialize workspace, public repository, and dependency configuration.
- [x] Configure isolated PostgreSQL databases and constrained schema.
- [x] Implement secure authentication and user authorization.
- [x] Implement validated reading CRUD and report calculations.
- [x] Build responsive React pages, forms, tables, and charts.
- [x] Verify backend, frontend, and browser workflows.
- [x] Add reproducible demo data, documentation, and actual screenshots.
- [x] Verify production build, incremental commit history, and milestone GitHub pushes.

Development is AI-assisted. Commits reflect actual implementation milestones.

## Mandatory assignment acceptance

- [x] Registration, normalized unique emails, bcrypt hashing, login, logout.
- [x] JWT HttpOnly cookie sessions, protected pages/APIs, refresh restoration.
- [x] User-specific isolation on list, individual reads, updates, deletes, reports.
- [x] Create, list, edit, and confirmed deletion of glucose readings.
- [x] All four supported time slots in chronological order within each date.
- [x] Required glucose value and whole-number 40–600 validation on both tiers.
- [x] Boundary values 40 and 600 accepted; decimals and invalid inputs rejected.
- [x] Duplicate slots rejected and simultaneous duplicate requests handled safely.
- [x] Four daily readings enforced in the application and database.
- [x] Future and invalid dates rejected; Asia/Kolkata calendar used consistently.
- [x] Daily, month-to-date, and entire previous calendar month reports.
- [x] Correct maximum, minimum, one-decimal average, count, and slot details.
- [x] Leap years, February, January/year transition, inclusive period boundaries.
- [x] Empty reports return null statistics, zero count, and friendly UI feedback.
- [x] Responsive dashboard, loading/success/error states, labeled controls, keyboard dialogs.
- [x] PostgreSQL schema, environment example, repeatable synthetic demo seed.
- [x] Meaningful automated tests and actual application screenshots.
- [x] README installation, architecture, API, assumptions, limitations, future work.
- [x] Parameterized SQL, database constraints, maintained timestamps, cascading ownership.
- [x] Helmet, trusted-origin mutation checks, restricted CORS, request limits, auth rate limits.
- [x] Production Secure cookie flags verified; no committed environment secrets.
- [x] Production frontend build and Express static/deep-link serving verified.

## Verification results

Verified on **9 December 2026** using Node.js 24, PostgreSQL 17, and Chromium through Playwright.

| Check                                                               | Result                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Jest / Supertest actual PostgreSQL API tests                        | 69 passed                                                                       |
| Jest production cookie/header/proxy security tests                  | 4 passed                                                                        |
| Vitest / React Testing Library component tests                      | 14 passed                                                                       |
| Playwright desktop/mobile acceptance workflows                      | 2 passed                                                                        |
| Total automated tests                                               | **89 passed** (including the previously verified component/browser suites)      |
| ESLint                                                              | Passed                                                                          |
| Prettier formatting check                                           | Passed                                                                          |
| Production Vite build                                               | Passed; separate application/vendor/chart bundles                               |
| Production Express static pages, deep links, JS assets, API routing | Passed                                                                          |
| npm dependency audit                                                | **0 vulnerabilities** after patched dependency selection                        |
| Schema setup and repeatable demo seed                               | Passed against actual local PostgreSQL                                          |
| Docker Compose configuration                                        | `docker compose config --quiet` passed                                          |
| Ten required application screenshots                                | Captured from the running synthetic demo                                        |
| Desktop/mobile browser runtime and server-error assertions          | Passed                                                                          |
| Mobile horizontal overflow and dialog navigation                    | Passed                                                                          |
| Lockfile installation                                               | Local `npm ci --dry-run` passed; actual clean `npm ci` passed in GitHub Actions |

GitHub Actions verifies lint, formatting, all 87 backend/component tests, and the production build on Ubuntu with PostgreSQL. A verified passing pre-hosting implementation run is [available here](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48241141185). Browser tests run locally with the seeded demo database. Production security tests mock only credential lookup to inspect cookie/header/proxy behavior without modifying application data; the 69 API tests use the real dedicated test database.

The final browser run passed both workflows in 18.9 seconds. The walkthrough refreshes all ten files in `screenshots/`; the mobile image captures the real device viewport, and desktop screenshots capture full pages.

## Completed bonuses

- [x] Validated server/client pagination and date filtering.
- [x] Responsive Recharts trend charts with actual chronological readings.
- [x] Frontend form tests and browser workflows.
- [x] Optional database-only Docker Compose configuration, syntax verified.

The optional Docker Compose database was not started locally; local database verification used native PostgreSQL on `127.0.0.1:55432`. The full-stack Docker image was subsequently built and run with PostgreSQL in GitHub Actions and deployed successfully on Railway.

## Delivery and operational notes

- Public repository: <https://github.com/Aahana-0204/sweety-glucose-tracker>, branch `main`.
- Frontend: <http://127.0.0.1:5173>; API health: <http://127.0.0.1:4000/api/health>.
- Live frontend: <https://sweety-web-sweety.up.railway.app>; live API: <https://sweety-web-sweety.up.railway.app/api/health>.
- Application/test databases: `sweety_db` / `sweety_test_db`.
- Demo login: `demo@sweety.local` / `SweetyDemo123!` (synthetic local account).
- See README for the start commands; the Windows helper restarts the isolated database after reboot.
- Public hosting uses the verified personal Railway Free account. Password reset, email verification, per-user timezones, and server-side JWT revocation are not implemented. Free hosting sleeps when idle and has usage limits.
- Machine disk/memory pressure interrupted some intermediate installation/test runs; dependencies were repaired, checks rerun, and clean Linux CI independently passed. Download/browser caches were placed on D: for this workspace; no unrelated files or databases were deleted.
- An intermediate dependency-relocation mistake and its restoration remain visible in the genuine Git history. Final source is present in the requested project root.

## Live hosting follow-up

- [x] Bind the production server to the host-provided port on `0.0.0.0`.
- [x] Add explicitly configured reverse-proxy trust for client IP rate limiting.
- [x] Verify production interface/proxy behavior in backend tests (73 backend tests passed).
- [x] Prepare a non-root full-stack Docker image and secret-excluding build context.
- [x] Add a container-build CI job and reusable deployment smoke check.
- [x] Verify personal hosting account ownership; company and `caumangratani` accounts are excluded.
- [x] Deploy the application and persistent PostgreSQL using that personal account.
- [x] Configure the exact HTTPS origin, production secrets, health check, and demo data.
- [x] Verify the live application and document its public URL.

The personal Railway account was authenticated and its $0 Free plan activated through the provider API. The Free plan allows one project, so Sweety's two dedicated services were placed in an isolated `sweety` environment in the existing personal project. The original chatbot service and `production` environment were preserved. PostgreSQL uses a persistent 500 MB volume and the `sweety_db` database; application connections use private networking.

The full-stack container build and PostgreSQL smoke workflow passed in [GitHub Actions](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48247644454). Railway deployment `38a9cd50-1c04-4e0f-bb61-82b969cf5804` successfully ran database creation, schema setup, and demo seeding, and passed its readiness check. The deployed application code is from commit `590cfdc`.

Live verification passed against the actual HTTPS URL:

- Frontend and database health; synthetic registration and session authentication.
- Reading creation, update, deletion, report averages/counts, and logout.
- Demo login, Secure/HttpOnly/SameSite cookie attributes, browser refresh persistence.
- Daily/previous-month reports, reading history, mobile layout, and mobile logout.
- No unexpected browser console/runtime errors.
- Actual live desktop and mobile screenshots saved as `11-live-dashboard.png` and `12-live-mobile.png`.

Docker was not available in the local terminal; image execution was verified on Linux CI and the actual host. A recurrence of C: disk pressure was resolved by relocating only this project's stopped local PostgreSQL data to the dedicated D: cache and linking its original path; the local cluster was restarted successfully. No unrelated files, databases, or company resources were changed.
