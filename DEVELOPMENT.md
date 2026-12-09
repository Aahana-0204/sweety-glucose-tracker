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
| Jest / Supertest actual PostgreSQL API tests                        | 76 passed                                                                       |
| Jest production cookie/header/proxy security tests                  | 4 passed                                                                        |
| Actual PostgreSQL seed persistence tests                            | 2 passed                                                                        |
| Actual PostgreSQL account update and session revocation tests       | 13 passed                                                                       |
| Vitest / React Testing Library component, utility and refresh tests | 28 passed                                                                       |
| Playwright desktop/mobile acceptance workflows                      | 5 passed                                                                        |
| Total automated tests                                               | **128 passed**                                                                  |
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

GitHub Actions verifies lint, formatting, all 123 backend/component/utility tests, and the production build on Ubuntu with PostgreSQL. Browser tests run locally with the seeded demo database; the personal-data and account workflows can also run against the live host using disposable synthetic accounts. Production security tests mock only credential lookup to inspect cookie/header/proxy behavior without modifying application data; the remaining backend tests use the real dedicated test database.

All five browser workflows passed together in 55.3 seconds, using reduced motion to avoid capturing partially animated charts. The walkthrough refreshes all ten required files in `screenshots/`; additional screenshots show the live site, chart controls, guided form, a new personal account with its actual average calculation, and working account settings. Mobile images capture actual responsive layouts, and desktop screenshots capture full pages.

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
- Demo login: `demo@sweety.local` / `SweetyDemo123!` (synthetic shared account).
- See README for the start commands; the Windows helper restarts the isolated database after reboot.
- Public hosting uses the verified personal Railway Free account. Password reset, email verification, and per-user timezones are not implemented. Password changes now revoke older JWT sessions through a server-checked account version. Free hosting sleeps when idle and has usage limits.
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

The initial full-stack container build and PostgreSQL smoke workflow passed in [GitHub Actions](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48247644454). The first hosted release, Railway deployment `38a9cd50-1c04-4e0f-bb61-82b969cf5804` from commit `590cfdc`, successfully ran database creation, schema setup, and demo seeding, and passed its readiness check. See the interactive-update notes below for the newer release.

Live verification passed against the actual HTTPS URL:

- Frontend and database health; synthetic registration and session authentication.
- Reading creation, update, deletion, report averages/counts, and logout.
- Demo login, Secure/HttpOnly/SameSite cookie attributes, browser refresh persistence.
- Daily/previous-month reports, reading history, mobile layout, and mobile logout.
- No unexpected browser console/runtime errors.
- Actual live desktop and mobile screenshots saved as `11-live-dashboard.png` and `12-live-mobile.png`.

Docker was not available in the local terminal; image execution was verified on Linux CI and the actual host. A recurrence of C: disk pressure was resolved by relocating only this project's stopped local PostgreSQL data to the dedicated D: cache and linking its original path; the local cluster was restarted successfully. No unrelated files, databases, or company resources were changed.

## Interactive journal update

- [x] Historical-day navigation and a seven-day calendar, with accurate selected-day labels.
- [x] Live completion ring, next-available-slot action, and seven-day consistency counts.
- [x] Chart range/slot controls, line/area views, and keyboard-accessible editing from points.
- [x] Reading availability checks, disabled occupied slots, bounded value controls, shortcuts, and preview.
- [x] Server-side slot/exact-value history filters with user isolation and pagination tests.
- [x] Report-period and current-history-page CSV downloads, verified by reading the downloaded files.
- [x] Save/download feedback, skeleton loading, refresh control, keyboard shortcut, reduced-motion support.
- [x] Desktop/mobile browser flows and a viewport check keeping glucose values above mobile navigation.

All changes were made through focused Git commits and regularly pushed milestones. No new dependencies, medical diagnoses, or fabricated glucose readings were introduced. Date/slot uniqueness, the four-reading limit, authentication, user isolation, and all three report interpretations remain enforced.

The earlier interactive release from commit `25f4c4d` passed both the test/build and container smoke jobs in [GitHub Actions](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48274918073). Railway deployment `e67ffcd4-3ad4-4a21-b01c-8a14ecd3eac7` hosted that release using the same verified personal account and persistent database. The data-audit release below supersedes it.

The live browser verification passed chart range/slot/view controls, keyboard editing from a chart point, guided entry and preview, history filtering, actual CSV download contents, reports, mobile layout, and logout. The deployment smoke check also passed frontend, database, authentication, reading CRUD, report calculations, and logout. Live screenshots `11` and `12` were refreshed from this release; `13` and `14` show the interactive chart and guided form.

## Complete data and interaction audit

See [DATA_AND_INTERACTION_AUDIT.md](DATA_AND_INTERACTION_AUDIT.md) for the complete inventory and corrected findings. This release removes the hardcoded login chart, identifies the shared demo, stops reseeding existing accounts, connects summaries to their source records, adds successful-fetch timestamps and automatic refresh, and verifies changes across tabs and login sessions.

The runtime code at commit `7926e21` passed both the clean Linux test/build job and the Docker/PostgreSQL smoke job in [GitHub Actions](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48295387451). Railway deployment `71949962-a16d-4967-9f69-a9d9ea4ff75c` reached `SUCCESS` on the verified personal account. The public URL is unchanged.

The complete personal-data browser workflow then passed against the actual HTTPS deployment in 38.0 seconds, including account creation, correct empty state, summary calculations, entry editing, CSV contents, deletions, date/period persistence, cross-tab updates, and logout/login. The separate interactive/mobile browser check and API/database CRUD/report smoke check also passed. Screenshots 11, 12, 15, and 16 were captured from this live release using synthetic accounts. Hosting bootstrap logs confirmed that the existing demo was preserved.

Local C: pressure recurred during browser verification. Project-generated dependencies and temporary test output were relocated to D:. The dependency move followed npm workspace links and temporarily relocated frontend/backend source too; both were restored from intact copies, the links corrected, and formatting, tests, build, and browser workflows verified. No source changes were lost and no unrelated files were removed.

## Working account settings follow-up

The earlier account identity block was display-only; the audit missed the lack of editable settings. `/account` now provides actual profile and password updates, current-password confirmation, discard, visibility controls, and database-created/updated timestamps. The profile and desktop/mobile navigation open it. Name/email changes retain the same user ID and reading history. Password changes increment the server-checked session version and issue a replacement cookie, invalidating older independent sessions. The shared demo permits name edits while preserving its public login credentials.

All five local browser workflows passed together in 55.3 seconds. The enhanced account workflow also passed against the public HTTPS host in 26.3 seconds, including a profile save from the mobile layout and reload persistence. It verified wrong-password rejection, new credentials at login, an independently revoked older session, and retained readings. The live journal/mobile browser regression and database/API smoke checks passed afterward. Screenshots 17 and 18 were captured from the live account workflow with disposable synthetic data; other affected screenshots were refreshed for the Account navigation.

The deployed runtime is commit `64308f8`, verified by the test/build and container smoke jobs in [GitHub Actions](https://github.com/Aahana-0204/sweety-glucose-tracker/actions/runs/48298864221). Railway deployment `f6339d8d-48fd-4a2a-a47d-a68f6aa44546` reached `SUCCESS` on the same verified personal account. Its additive schema migration preserves existing users/readings and version-zero sessions until expiry or a password change. No personal or shared-demo credentials were changed by verification; tests used their own newly created synthetic accounts.
