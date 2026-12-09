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

The Docker container itself was not started: runtime/database verification used the native isolated PostgreSQL cluster on `127.0.0.1:55432`. No container-runtime claim is made.

## Delivery and operational notes

- Public repository: <https://github.com/Aahana-0204/sweety-glucose-tracker>, branch `main`.
- Frontend: <http://127.0.0.1:5173>; API health: <http://127.0.0.1:4000/api/health>.
- Application/test databases: `sweety_db` / `sweety_test_db`.
- Demo login: `demo@sweety.local` / `SweetyDemo123!` (synthetic local account).
- See README for the start commands; the Windows helper restarts the isolated database after reboot.
- No public application hosting, password reset, email verification, per-user timezones, or server-side JWT revocation is implemented. These are documented limitations, not assignment requirements.
- Machine disk/memory pressure interrupted some intermediate installation/test runs; dependencies were repaired, checks rerun, and clean Linux CI independently passed. Download/browser caches were placed on D: for this workspace; no unrelated files or databases were deleted.
- An intermediate dependency-relocation mistake and its restoration remain visible in the genuine Git history. Final source is present in the requested project root.

## Live hosting follow-up

- [x] Bind the production server to the host-provided port on `0.0.0.0`.
- [x] Add explicitly configured reverse-proxy trust for client IP rate limiting.
- [x] Verify production interface/proxy behavior in backend tests (73 backend tests passed).
- [x] Prepare a non-root full-stack Docker image and secret-excluding build context.
- [x] Add a container-build CI job and reusable deployment smoke check.
- [ ] Verify personal hosting account ownership; company and `caumangratani` accounts are excluded.
- [ ] Deploy the application and persistent PostgreSQL using that personal account.
- [ ] Configure the exact HTTPS origin, production secrets, health check, and demo data.
- [ ] Verify the live application and document its public URL.

Hosting account discovery found an expired Railway session and an excluded Vercel identity. Personal Railway login is required before cloud resources can be created. Docker is not currently available in the local terminal, so the new image will be verified by the container CI job and the actual hosting build, rather than claimed as locally tested.
