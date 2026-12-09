# Sweety · Blood Glucose Tracker

**Track your glucose. Understand your health.**

A personal glucose journal with a calm, responsive dashboard. Record four daily time slots, maintain your history, and view reports calculated from your own readings. Built for the Kenpath Junior Full Stack Developer – JavaScript & AI assignment.

**Live application:** <https://sweety-web-sweety.up.railway.app>  
**Live API health:** <https://sweety-web-sweety.up.railway.app/api/health>  
**Demo:** `demo@sweety.local` / `SweetyDemo123!`

This is a tracking application, not medical advice, diagnosis, a medical device, or a claim of healthcare regulatory compliance. All demo readings and screenshots use synthetic data. Development was AI-assisted; the Git history records genuine implementation milestones.

![Sweety dashboard](screenshots/03-dashboard.png)

## Features

- Registration, bcrypt password hashing, login, logout, and session restoration.
- JWT sessions in HttpOnly cookies, protected routes, and user-specific database access.
- Add, view, edit, and delete readings with confirmation before deletion.
- Four daily slots: morning fasting, after breakfast, after lunch, after dinner.
- Frontend and backend validation, plus PostgreSQL constraints and concurrency protection.
- Daily, month-to-date, and **previous calendar month** reports with highest, lowest, one-decimal average, count, and individual readings.
- Daily progress, pending/recorded slot cards, recent readings, date filters, pagination, and Recharts trend charts.
- Mobile navigation, keyboard-accessible native dialogs, focus indicators, labeled inputs, and friendly empty/error/loading states.
- Automated API, component, and browser tests; GitHub Actions verification workflow.
- Repeatable demo seed and optional PostgreSQL Docker Compose configuration.
- A browsable daily journal with recent-day buttons, previous/next navigation, a completion ring, next-slot actions, and a seven-day consistency view calculated from actual readings.
- Chart controls for 7 days, 30 days, month-to-date, time-slot filtering, and line/area views. Select a chart point with the mouse or keyboard to edit that reading.
- Guided entry with live slot availability, recorded-slot protection, Today/Yesterday shortcuts, number controls, and an entry preview.
- History filters for date, time slot, and an exact glucose value across all pages; CSV exports for report periods or the current history page.
- Save/download toasts, loading skeletons, a refresh control, keyboard shortcut **N** for a new reading, and motion that respects the system's reduced-motion preference.
- Summary cards open the saved entries behind the highest, lowest, average, and total; average details show the actual sum and divisor.
- Automatic refresh each visible minute, when returning to the app, and after changes in another tab. Successful fetch times are displayed; chart selections survive background refreshes.
- Explicit shared-demo labels and a working **Create my own journal** action. Personal accounts start empty, without seeded readings or decorative chart data.
- Working Account settings for saved name/email changes and optional password changes, verified with the current password. Password changes revoke older sessions while retaining all readings.

### Explore the journal

Choose a date on the dashboard to view that day's slots, summary, and available check-ins. The recent-day buttons and seven-day bars also navigate to a historical day. The next-slot action opens the entry form for the selected date, and the report link preserves that date.

Use the chart's range buttons and slot filter to inspect recorded values, or switch between line and area views. Chart points open the corresponding reading for editing; keyboard users can focus a point and press Enter. Chart filters affect the plotted readings; report summary cards continue to describe the entire selected report period.

The reading form checks which slots are already recorded and selects an available slot. It preserves the current slot during an edit, checks again when saving, and still relies on the backend/database constraints for concurrent requests. Number controls remain inside the 40–600 boundaries and do not silently round decimals.

Use **Export CSV** for every reading in the selected report period, or **Export page** for the currently displayed, filtered history page. The export contains dates, slot labels, and glucose values. Press **N** anywhere outside a text field to open a new reading; the shortcut never submits data.

Dashboard dates and report dates/periods are stored in the URL and survive reloads. Empty charts and reading lists include a **Record a reading** action that opens the correct date. Signing in or out refreshes other open tabs so they cannot keep displaying the previous account's cached page. These cross-tab signals contain no credentials or reading values.

See the [complete data and interaction audit](DATA_AND_INTERACTION_AUDIT.md) for page-by-page data sources, verified behavior, and the changes that removed misleading static content.

### Manage your account

Open **Account** from desktop/mobile navigation or select your profile in the sidebar. Edit your name or email, enter your current password, and select **Save account changes**. To change your password, also enter and confirm a new password. Saved details update the sidebar and survive refresh/login; your reading history stays attached to the same account. **Discard changes** restores the saved values. Joined and last-update dates come from the database.

Changing a password increments the account's session version, revokes older session cookies, and issues a fresh Secure/HttpOnly production cookie for the current browser. Existing installations receive an additive schema migration; pre-migration version-zero sessions remain valid until expiry or a password change. The shared demo allows name edits but protects its public email/password; personal accounts can change all three fields. Email verification and forgotten-password recovery are not implemented.

## Stack and architecture

JavaScript throughout: React, Vite, Tailwind CSS, React Router, Axios, Context, Recharts, and Lucide on the frontend; Node.js, Express, PostgreSQL, `pg`, bcrypt, JWT, dotenv, Helmet, CORS, cookie-parser, and express-rate-limit on the backend. Jest/Supertest, Vitest/Testing Library, and Playwright provide tests; ESLint and Prettier check code quality.

```mermaid
flowchart LR
  A[React browser application] -->|JSON REST API + HttpOnly cookie| B[Express routes and middleware]
  B --> C[Validation and controllers]
  C --> D[Business services]
  D -->|Parameterized SQL| E[(PostgreSQL)]
```

The Vite development server proxies `/api` to Express. In production mode Express serves the built frontend, keeping the browser and API on one origin.

```text
client/src/       React pages, reusable components, auth context, API services
server/src/       Configuration, routes, middleware, validators, controllers, services
database/        Schema, safe setup script, synthetic demo seed
server/tests/    API integration tests against a dedicated PostgreSQL database
client/tests/    Reading form component tests
e2e/             Actual browser workflows and screenshot capture
screenshots/     Eighteen actual application screenshots, including live views
```

## Prerequisites

- Node.js 24 LTS and npm 10+ (Node 22.12+ is also compatible with Vite; verification used Node 24).
- PostgreSQL 16+ running locally, or Docker for the optional database container.
- Git. A browser download is required only for Playwright tests.

## Installation

```sh
git clone https://github.com/Aahana-0204/sweety-glucose-tracker.git
cd sweety-glucose-tracker
npm ci
```

Copy `.env.example` to `.env` at the repository root (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` on macOS/Linux). Replace the database connection details and JWT secret. No frontend environment file is needed because API requests use the same-origin proxy.

The repository's `.npmrc` works around an npm 10 optional-peer resolver crash with Vitest 4. Required runtime and Testing Library peers are explicit dependencies; the lockfile and automated tests verify the installed combination.

Jest's development-only `glob`/`minimatch` dependencies are overridden to patched releases. Backend tests verify compatibility; runtime application dependencies are not affected by these overrides.

Generate a JWT secret:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### PostgreSQL setup

Connect using your own PostgreSQL administrator account:

```sh
psql -U postgres
```

Run the following SQL, substituting a local password. These commands create dedicated databases; they do not delete unrelated data.

```sql
CREATE ROLE sweety LOGIN PASSWORD 'replace-with-a-local-password';
CREATE DATABASE sweety_db OWNER sweety;
CREATE DATABASE sweety_test_db OWNER sweety;
```

Set the root `.env` connection strings to match your host, port, username, and password. URL-encode special characters in connection string passwords. The default examples use port 5432:

```dotenv
DATABASE_URL=postgresql://sweety:YOUR_PASSWORD@localhost:5432/sweety_db
TEST_DATABASE_URL=postgresql://sweety:YOUR_PASSWORD@localhost:5432/sweety_test_db
```

Apply the version-controlled schema and create the demo account:

```sh
npm run db:setup
npm run db:seed
```

Alternatively, apply `database/schema.sql` using `psql -U sweety -d sweety_db -f database/schema.sql`. Schema setup is repeatable and does not delete existing data. Integration tests apply the same schema to `sweety_test_db` automatically.

### Optional Docker database

Set `POSTGRES_PASSWORD` in your untracked `.env`, then run:

```sh
docker compose up -d db
docker compose exec db createdb -U sweety -O sweety sweety_test_db
```

Use host port **5433** in both database URLs. Then run `npm run db:setup` and `npm run db:seed`. Compose starts **only PostgreSQL**; run the Node frontend/backend using the commands below. It uses a dedicated named volume. Do not run `docker compose down -v` unless you intend to delete this application's Docker database data.

### Optional isolated Windows database

If PostgreSQL binaries are installed but administrator credentials are unavailable, this helper starts a separate cluster in the ignored `.local/pgdata` directory on port **55432**, creates only the two Sweety databases, and creates `.env` with a random JWT secret only if it does not already exist:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-local-db.ps1
npm run db:setup
npm run db:seed
```

It never changes the installed PostgreSQL service or existing databases. It binds to `127.0.0.1` and uses trust authentication for local development only; use the password-based setup for shared or deployed environments. Re-run the helper after reboot to restart this isolated cluster. The verified local workspace uses this option.

### Environment variables

| Variable            | Purpose                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`      | Application PostgreSQL connection string                                                             |
| `TEST_DATABASE_URL` | Dedicated integration database; pathname must be `/sweety_test_db`                                   |
| `JWT_SECRET`        | Random secret, at least 32 characters; never commit it                                               |
| `PORT`              | Backend port, default `4000`                                                                         |
| `HOST`              | Optional interface override; defaults to `127.0.0.1` locally and `0.0.0.0` in production             |
| `TRUST_PROXY`       | Trusted reverse-proxy hop count, default `0`; use `1` behind Railway's ingress                       |
| `CLIENT_ORIGIN`     | Comma-separated exact trusted browser origins, default localhost and 127.0.0.1 on port 5173          |
| `NODE_ENV`          | `development`, `test`, or `production`; production enables Secure cookies and built frontend serving |
| `POSTGRES_PASSWORD` | Only for optional Docker database creation                                                           |

## Run locally

```sh
npm run dev
```

- Frontend: <http://127.0.0.1:5173>
- Backend health: <http://127.0.0.1:4000/api/health>
- Database: `sweety_db`; integration database: `sweety_test_db`.
- Demo email: **demo@sweety.local**
- Demo password: **SweetyDemo123!**

These public credentials access a shared synthetic demonstration, clearly labeled throughout the app. When creating a new demo account, the seed creates readings for the previous calendar month through the seed date in Asia/Kolkata, with two slots left pending on that date. The account and its initial readings are created in one transaction. If the demo already exists, the seed makes no changes: edits, deletions, credentials, and future empty days are preserved across deployments. New personal accounts always start empty. Use **Create my own journal** to leave the demo and register your own account.

Start services separately with `npm run dev -w server` and `npm run dev -w client` if preferred. On Windows, if npm reports an undefined shell, restore the missing variable for that terminal: `$env:ComSpec = Join-Path $env:SystemRoot 'System32\cmd.exe'`.

### Production build and serving

```sh
npm run build
```

Set `NODE_ENV=production` and `CLIENT_ORIGIN` to your exact HTTPS application origin, then run `npm start`. Express serves `client/dist` and `/api` on the configured `PORT`, binding to `0.0.0.0` in production. Use an HTTPS reverse proxy in deployment: production cookies are Secure and are intentionally not sent over plain HTTP. Set `TRUST_PROXY` to the actual number of trusted ingress proxies so authentication rate limits distinguish clients correctly. Local development uses the Vite URL above.

### Full-stack container hosting

The root `Dockerfile` builds React and packages the Express application in one Node.js 24 image. It runs as an unprivileged user, applies the non-destructive PostgreSQL schema at startup, then starts Express. PostgreSQL must run as a separate persistent database service; data is never stored in the application container.

Configure these runtime variables on the hosting service:

```dotenv
NODE_ENV=production
DATABASE_URL=YOUR_HOSTED_POSTGRESQL_CONNECTION_STRING
JWT_SECRET=YOUR_NEW_RANDOM_PRODUCTION_SECRET
CLIENT_ORIGIN=https://YOUR_APPLICATION_DOMAIN
TRUST_PROXY=1
```

The platform may supply `PORT` automatically. Use the database's private connection URL when the services share a private network. Configure `/api/health` as the platform health check. Keep database credentials and the production JWT secret in hosting environment variables; `.dockerignore` excludes actual environment files, local data, Git metadata, and generated dependencies.

After deployment, use the application URL to verify the real frontend, database, registration/session flow, reading CRUD, reports, and logout:

```sh
node scripts/smoke-deployment.js https://YOUR_APPLICATION_DOMAIN
```

This creates one uniquely named synthetic test account and removes its test reading. It never modifies existing users' readings. The GitHub Actions container job builds the exact Docker image and runs this check with an isolated PostgreSQL service. To seed a public demonstration, run `node database/seed.js` inside the hosted application's environment against its own database; never upload local medical data.

The live application is hosted in the owner's verified **personal Railway workspace**, on the **Free plan**, with the web application and persistent PostgreSQL in an isolated `sweety` environment. The account's one-project allowance was already occupied, so the two Sweety services use available slots in the existing personal project; its original chatbot service and `production` environment were preserved. No company or `caumangratani` account was used for deployment.

The hosted database is `sweety_db` on PostgreSQL 18, reached through Railway's private network. The service uses `PORT=8080`, an exact HTTPS `CLIENT_ORIGIN`, a new production-only JWT secret, and `/api/health` for readiness. Its pre-deploy command is `node database/bootstrap.js`, which creates the dedicated database if needed, applies the schema, and seeds synthetic demo data in order. Initial database creation requires a hosting database role with creation permission; it never drops existing databases or overwrites readings.

The public deployment passed the API smoke workflow and an actual HTTPS browser check covering demo login, Secure/HttpOnly cookies, refresh persistence, reports, mobile layout, logout, and unexpected console errors. See the live screenshots below. Free hosting can sleep when idle and stops when its usage allowance is exhausted; it does not provide an always-on uptime guarantee. See [Railway's Free plan documentation](https://docs.railway.com/pricing/free-plan).

For this owner's deployment, redeploy explicitly to the Sweety service and environment:

```sh
npx --yes --package @railway/cli@5.79.0 railway up --project 6df11e94-b765-4aa5-83d7-7271ffb638bb --service a8d4cbf9-b2d0-404d-9ff8-3fadfe64b989 --environment d67bf205-5bf6-4cb9-bc8d-c361ad891cfd --detach
```

The current deployment was uploaded through the authenticated personal CLI. Pushing GitHub alone does not redeploy it automatically. Other users should create or select their own personal project and use its identifiers.

## Database design and security

`users` stores a required name, unique lowercase email, bcrypt hash, and maintained timestamps. `readings.user_id` references `users.id` with `ON DELETE CASCADE`. Readings require a calendar date, allowed time slot, and integer glucose value in 40–600. The unique key `(user_id, reading_date, time_slot)` allows only one entry per slot and therefore at most four daily readings. An index on `(user_id, reading_date DESC)` supports user-specific date queries. A database check also rejects future calendar dates.

Every reading query scopes access to the authenticated user. Edit/delete/get attempts against another user's ID return 404. Queries use PostgreSQL parameters. Reading writes lock the owning user row in a transaction so simultaneous requests cannot evade duplicate or daily-limit messages; the database unique constraint provides independent protection.

Passwords use bcrypt with 12 rounds and an 8-character minimum / 72 UTF-8 byte maximum. JWTs expire after eight hours, specify issuer/audience/algorithm, and stay in HttpOnly SameSite=Lax cookies. No tokens are stored in localStorage. Production cookies are Secure. State-changing requests require an exact trusted `Origin` header, including command-line API requests. CORS is restricted, Helmet supplies security headers, JSON bodies are limited to 10 KB, and registration/login share a limit of 30 requests per 15 minutes per IP. Stack traces, hashes, secrets, and database errors are never returned to clients.

## Validation rules

| Rule                                       | User feedback                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------- |
| Glucose value required                     | `Please enter a glucose value.`                                                         |
| Whole number from 40 through 600 inclusive | `Value must be between 40 and 600 mg/dl.`                                               |
| One reading per time slot per date         | `You already have an After lunch reading for this date.` (selected slot is substituted) |
| At most four daily readings                | `You can add only 4 readings per day.`                                                  |
| No future dates                            | `Date cannot be in the future.`                                                         |

The backend additionally validates real ISO calendar dates, time slots, IDs, request fields, pagination, credentials, and request JSON. Editing excludes the current record from duplicate checks. The frontend checks the same rules; server checks remain authoritative.

## Report calculations

All report values come from the authenticated user's rows using PostgreSQL `MAX`, `MIN`, `AVG`, `ROUND`, and `COUNT` in one snapshot with detail rows. Average values are rounded to one decimal and always displayed with one decimal digit.

For reference date **15 October 2026**:

| Report                   | Inclusive period     |
| ------------------------ | -------------------- |
| Daily                    | 15 October 2026 only |
| Month to date            | 1–15 October 2026    |
| Monthly / Previous month | 1–30 September 2026  |

Previous month means the entire preceding calendar month, never the current month or a rolling 30-day window. January crosses into the previous year; leap-year February includes 29 February. Empty reports return `count: 0`, null highest/lowest/average, and an empty readings array. The UI displays an em dash and “No glucose readings recorded for this period yet.” Chart points represent recorded readings; missing readings are never invented.

**Calendar assumption:** Asia/Kolkata determines today. Date values are `YYYY-MM-DD` strings and PostgreSQL `DATE`; the `pg` DATE parser preserves strings. UTC is used only for calendar arithmetic/formatting of an already selected date, preventing local-midnight shifting. Date inputs support 1900 onward.

## API reference

| Method | Path                                                                       | Purpose                                                                     |
| ------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| GET    | `/api/health`                                                              | Check API and database connection                                           |
| POST   | `/api/auth/register`                                                       | `{name,email,password}`; creates session                                    |
| POST   | `/api/auth/login`                                                          | `{email,password}`; creates session                                         |
| POST   | `/api/auth/logout`                                                         | Clear browser session cookie                                                |
| GET    | `/api/auth/me`                                                             | Restore authenticated user                                                  |
| PATCH  | `/api/auth/me`                                                             | Save `{name,email,current_password,new_password?}` and refresh the session  |
| GET    | `/api/readings?date=2026-10-15&slot=after_lunch&value=120&page=1&limit=20` | List own readings; optional date, slot and exact glucose value; limit 1–100 |
| POST   | `/api/readings`                                                            | Create `{reading_date,time_slot,glucose_value}`                             |
| GET    | `/api/readings/:id`                                                        | Get an owned reading                                                        |
| PUT    | `/api/readings/:id`                                                        | Replace owned reading fields                                                |
| DELETE | `/api/readings/:id`                                                        | Delete an owned reading                                                     |
| GET    | `/api/reports/daily?date=2026-10-15`                                       | One day's aggregate and slot details                                        |
| GET    | `/api/reports/month-to-date?date=2026-10-15`                               | First of month through date                                                 |
| GET    | `/api/reports/monthly?date=2026-10-15`                                     | Entire previous calendar month                                              |

Report dates default to Kolkata today. Response envelope: `{success:true,message?,data}`. Errors: `{success:false,message}`. Status codes include 200/201, 400, 401, 403, 404, 409, 413, 429, and 500. List data contains `readings` and `pagination: {page,limit,total,totalPages}`; an empty result has `totalPages: 0` while the UI displays page 1 of 1. Mutations require an `Origin` matching `CLIENT_ORIGIN` and a session cookie for protected endpoints.

## Testing

```sh
npm test
npm run lint
npm run format:check
npm run build
```

`npm test` runs Jest/Supertest integration tests, then Vitest/React Testing Library component tests. You can run each separately using `npm test -w server` or `npm test -w client`.

**Integration tests truncate only `sweety_test_db`.** They refuse a connection URL with any other database pathname. Never put real data in this dedicated test database. The API tests cover authentication, rate limits, cookies, CSRF origin checks, malformed bodies, user isolation, CRUD, invalid inputs, boundaries, duplicate concurrency, database constraints, pagination, report aggregates, leap years, and year transitions.

Browser tests use the development application database, require the seeded demo account, and create a uniquely named synthetic browser-test account. They exercise registration, all four slots, reports, edit/delete/cancel, refresh persistence, logout/protected navigation, pagination, mobile overflow, and real screenshot capture. They do not modify the demo readings.

```sh
npx playwright install chromium
npm run db:seed
npm run test:e2e
```

Playwright starts the frontend/API if they are not already running. Its demo walkthrough regenerates the ten screenshots. GitHub Actions runs lint, formatting, integration/component tests, and the production build with a PostgreSQL service.

## Video walkthrough

[Watch or download the complete walkthrough (MP4)](https://github.com/Aahana-0204/sweety-glucose-tracker/raw/refs/heads/main/docs/video/Sweety_Full_Project_Walkthrough.mp4) — **3 minutes 45 seconds**, approximately **5.4 MB**. English captions and bold click arrows are built into the video. It demonstrates registration, reading validation, all four slots, charts, filters, pagination, CSV exports, report calculations, editing/deletion, account and password changes, mobile navigation, and logout/login using synthetic demonstration data.

The [optional subtitle file](docs/video/Sweety_Full_Project_Walkthrough.srt) is also included. The recording shows the local application; the live HTTPS deployment is linked at the top of this README.

## Screenshots

All images are captured from the running application using synthetic accounts, not generated mockups. Screenshots 15 and 16 show a fresh personal test account whose readings were entered through the UI.

| Screen                 | File                                                                   |
| ---------------------- | ---------------------------------------------------------------------- |
| Login                  | [01-login.png](screenshots/01-login.png)                               |
| Registration           | [02-registration.png](screenshots/02-registration.png)                 |
| Dashboard              | [03-dashboard.png](screenshots/03-dashboard.png)                       |
| Add reading            | [04-add-reading.png](screenshots/04-add-reading.png)                   |
| Readings               | [05-readings.png](screenshots/05-readings.png)                         |
| Daily report           | [06-daily-report.png](screenshots/06-daily-report.png)                 |
| Month-to-date report   | [07-month-to-date-report.png](screenshots/07-month-to-date-report.png) |
| Previous-month report  | [08-monthly-report.png](screenshots/08-monthly-report.png)             |
| Validation feedback    | [09-validation.png](screenshots/09-validation.png)                     |
| Mobile dashboard       | [10-mobile-view.png](screenshots/10-mobile-view.png)                   |
| Live HTTPS dashboard   | [11-live-dashboard.png](screenshots/11-live-dashboard.png)             |
| Live HTTPS mobile      | [12-live-mobile.png](screenshots/12-live-mobile.png)                   |
| Interactive area chart | [13-interactive-chart.png](screenshots/13-interactive-chart.png)       |
| Guided reading entry   | [14-guided-reading.png](screenshots/14-guided-reading.png)             |
| Fresh personal journal | [15-personal-journal.png](screenshots/15-personal-journal.png)         |
| Actual average details | [16-average-calculation.png](screenshots/16-average-calculation.png)   |
| Account settings       | [17-account-settings.png](screenshots/17-account-settings.png)         |
| Mobile account         | [18-account-mobile.png](screenshots/18-account-mobile.png)             |

![Login](screenshots/01-login.png)
![Reports](screenshots/07-month-to-date-report.png)
<img src="screenshots/10-mobile-view.png" alt="Sweety mobile dashboard" width="320" />

## Four-page project overview

For a concise walkthrough of the implementation, use the [Word document](docs/Sweety_Project_Overview_Aahana.docx) or [PDF copy](docs/Sweety_Project_Overview_Aahana.pdf). It includes the required-feature checklist, use-case map, system architecture, data model, reading workflow, tested report calculation, verification results, extras, and scope limits. The diagrams describe the implemented application; the chart uses an automated-test fixture.

## Notes, limits, and future improvements

- PostgreSQL is used because the assignment explicitly requires it, despite its MERN wording.
- The public demo is a shared synthetic account. Create a personal account for your own journal.
- Application timezone is fixed to Asia/Kolkata; individualized timezones are a future improvement.
- JWT logout clears the current browser cookie. Password changes revoke all older sessions through a server-checked account version; a copied token remains valid until expiry or a password change.
- No password reset, email verification, doctor roles, reminders, or medical interpretation is implemented.
- Report detail rows cover the selected period; history uses pagination. Very large histories would benefit from server-side chart aggregation.
- Deployment, HTTPS certificates, backups, monitoring, retention policies, and an independent security assessment remain deployment responsibilities.
- The live demo uses Railway Free hosting, with idle sleep and usage limits. Persistent backups and production monitoring are not configured.
- Docker database configuration is optional; local verification uses native PostgreSQL. Both an actual screen recording and screenshots are supplied.

Practical future work: email verification/password reset, per-user timezone settings, opt-in reminders, explicitly authorized clinician access, and deployment monitoring.

See [DEVELOPMENT.md](DEVELOPMENT.md) for the execution checklist and verification evidence.
