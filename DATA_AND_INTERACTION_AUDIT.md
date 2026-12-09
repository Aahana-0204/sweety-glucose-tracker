# Data and interaction audit

Audited 9 December 2026. Every React page, shared component, event handler, data service, and demo-seeding path was inspected. Labels, units, branding, and the four required slot definitions remain fixed configuration; user measurements, counts, averages, dates, progress, and chart points come from saved account data.

## Findings corrected

- Removed the login page's hardcoded decorative chart and its unused styling. No fabricated graph is presented before sign-in.
- Labeled the shared synthetic demo in the page banner, sidebar, account identity, and footer. The demo is no longer described as a private personal account.
- Connected **Create my own journal** to verified logout and registration. A fresh personal account has zero readings and no chart points.
- Changed seeding to create the demo and its initial records in one transaction only when the account is new. Deploying or running the seed again no longer recreates deleted demo readings, fills future days, or changes existing credentials/values.
- Connected all four summary cards to their actual source entries. Average details show the real sum, count, and rounded result; highest/lowest details include matching entries and ties. Empty summaries do not pretend to contain measurements.
- Added background refresh, focus/online refresh, and cross-tab change signals. Refresh retains the last successful data and chart selections; changing a date or filter hides the previous selection immediately and ignores late responses.
- Displayed actual successful-fetch timestamps. Removed the decorative footer status dot; no unverified health indicator remains.
- Made dashboard dates and report dates/periods survive reloads through URL parameters.
- Connected empty charts and tables to entry forms for the selected date. Entry fields cannot change while a save is pending, and invalid dates do not claim that slots are available.
- Made the logo navigate home, corrected historical consistency headings to show actual date boundaries/counts, and made the chart's two-month scope explicitly selectable.
- Synchronized login/logout across tabs by reloading account state. Signals contain only an event identifier, never health data or credentials.
- Follow-up correction: the original audit covered the account identity block but missed the absence of editable settings. `/account` now saves profile/password changes, displays real database timestamps, supports discard and password visibility, and is reachable from the profile and desktop/mobile navigation. Current-password verification, unique email constraints, protected demo credentials, and password-triggered session revocation are enforced on the server.

## Page-by-page inventory

| Surface                      | Actual data source                                                              | Working behavior                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Login and registration       | Authentication API and database users                                           | Registration, validation, password visibility, session cookies, login/logout, route protection; no numerical sample chart    |
| Account shell                | Authenticated `/api/auth/me`, current Kolkata date                              | Correct account identity, demo labeling/exit, navigation, refresh, responsive logout, new-reading shortcut and dialog        |
| Account settings             | Authenticated user row and `PATCH /api/auth/me`                                 | Save name/email/password, confirm current password, discard drafts, show/hide passwords, real timestamps, session revocation |
| Dashboard date browser       | Daily report and previous/current calendar-month records for the signed-in user | Previous/next date, Today, recent-day buttons, completion dots, date query persistence                                       |
| Slot cards and hero          | Selected daily report and available slots                                       | Actual value or empty marker; add/edit; next available slot; complete-day report link                                        |
| Highest/lowest/average/count | SQL aggregates and the same report's saved detail rows                          | Click through to matching entries; inspect calculation; edit an entry; correct empty state                                   |
| Chart                        | Chronologically sorted saved measurements                                       | 7/30-day and calendar-month scopes, slot filtering, line/area views, tooltip, keyboard/mouse editing, empty-state entry      |
| Seven-day consistency        | Counts of actual records per date                                               | Actual recorded/complete-day totals, bars, date navigation, report link                                                      |
| Recent readings              | Authenticated paginated reading endpoint                                        | Actual latest records, edit, full-history navigation, empty-state entry                                                      |
| Reading history              | Server-side date/slot/value predicates and user ID                              | Search, clear filters, date/slot changes, pagination, edit/delete/confirmation, page CSV                                     |
| Reports                      | Daily, month-to-date, or previous calendar month SQL report                     | Date/period selection, shortcuts, actual aggregates, chart and table, edit, report CSV, persisted selection                  |
| Reading form                 | Availability endpoint, save endpoint, database constraints                      | Date shortcuts, occupied-slot checks, integer bounds, stepper, preview, pending-save protection, errors and retry            |
| Shared feedback              | Actual request/save/export outcomes                                             | Fetch timestamps, skeleton/error/retry states, save/delete/download notices, dismissal, responsive dialogs, reduced motion   |
| Unknown route                | Router fallback                                                                 | Return to the dashboard or sign-in                                                                                           |

## Verification

- 95 backend tests: 76 PostgreSQL API tests, four production security tests, two PostgreSQL seed-persistence tests, and 13 account/session security tests.
- 28 frontend tests, including refresh signals, blocked-storage fallback, timer cleanup, stale-response protection, and retained data during refresh.
- Five browser workflows cover the journal and account settings. The personal-data workflow starts from the demo, creates an empty account, saves and edits values, inspects every summary, verifies the actual average, checks another tab, downloads and reads a CSV, persists report/date selections, deletes entries, verifies updated totals, and logs out/in across tabs. The account workflow saves name/email, rejects wrong passwords, changes a password, revokes an independent older session, signs in with the new credentials, retains readings, and checks mobile layout.
- The personal-data workflow uses its own uniquely named synthetic account. It never edits or deletes the shared demo's readings or another user's records.
- Screenshots 15 and 16 show values entered during that workflow and the actual calculation `280 ÷ 2 = 140.0`.
- The same personal-data workflow passed against the public HTTPS deployment. The interactive/mobile browser check and deployment API/database smoke check passed as well; the live screenshots were refreshed afterward.

The application is a journal: entering a measurement is an explicit user action. It does not invent live measurements, import a glucose device, provide medical recommendations, or offer controls for unimplemented features.
