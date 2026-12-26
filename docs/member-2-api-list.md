# Member 2 API inventory

## MVP contracts — User & Internal (23 operations)

22 User operations (`/api/v1/user/...`) + 1 Internal scheduler operation (`/api/v1/internal/...`) covering Cleaning Settings, Whitelist/Blacklist Sender Rules, Automatic Cleaning & Email Reporting, Cleaning History & Details, and Dashboard & Statistics.

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 1 | cleaning-settings | user | GET | `/api/v1/user/cleaning-settings` | Read cleaning settings for active/target mailbox | MVP | M1 Auth & Mailbox identity |
| 2 | cleaning-settings | user | PUT | `/api/v1/user/cleaning-settings` | Replace full cleaning settings (categories, schedule, toggles, filters) | MVP | M1 Auth & Mailbox identity |
| 3 | cleaning-settings | user | PATCH | `/api/v1/user/cleaning-settings` | Partially update cleaning settings (e.g. quick toggle automation/report) | MVP | M1 Auth & Mailbox identity |
| 4 | cleaning-settings | user | POST | `/api/v1/user/cleaning-settings/reset` | Reset cleaning settings to safe defaults | MVP | M1 Auth & Mailbox identity |
| 5 | sender-rules | user | GET | `/api/v1/user/sender-rules` | List whitelist/blacklist rules with pagination & filters | MVP | M1 Auth & Mailbox identity |
| 6 | sender-rules | user | POST | `/api/v1/user/sender-rules` | Add a sender email or domain to whitelist or blacklist | MVP | M1 Auth & Mailbox identity |
| 7 | sender-rules | user | GET | `/api/v1/user/sender-rules/{ruleId}` | Read a single sender rule | MVP | M1 Auth & Mailbox identity |
| 8 | sender-rules | user | PATCH | `/api/v1/user/sender-rules/{ruleId}` | Update rule type (whitelist/blacklist), note, or enabled state | MVP | M1 Auth & Mailbox identity |
| 9 | sender-rules | user | DELETE | `/api/v1/user/sender-rules/{ruleId}` | Delete a sender rule | MVP | M1 Auth & Mailbox identity |
| 10 | sender-rules | user | POST | `/api/v1/user/sender-rules/batch` | Bulk add up to 100 whitelist/blacklist rules | MVP | M1 Auth & Mailbox identity |
| 11 | sender-rules | user | POST | `/api/v1/user/sender-rules/batch-delete` | Bulk delete up to 100 sender rules | MVP | M1 Auth & Mailbox identity |
| 12 | automation | user | GET | `/api/v1/user/automation/status` | Read automation status, next run, active job, and mailbox readiness | MVP | M1 Mailbox OAuth state |
| 13 | automation | user | PUT | `/api/v1/user/automation/state` | Quick toggle to enable or disable automatic cleaning | MVP | M1 Mailbox OAuth state |
| 14 | automation | user | POST | `/api/v1/user/automation/runs` | Trigger an asynchronous cleaning run using saved settings & rules | MVP | M1 Mail Processing pipeline |
| 15 | automation | user | POST | `/api/v1/user/automation/runs/{runId}/cancel` | Cancel a queued or in-progress cleaning run | MVP | M1 Mail Processing pipeline |
| 16 | reporting | user | GET | `/api/v1/user/cleaning-history/{runId}/report-email` | Check report email delivery status and attempts for a run | MVP | Email delivery adapter |
| 17 | reporting | user | POST | `/api/v1/user/cleaning-history/{runId}/report-email` | Send or resend the post-cleaning email report for a run | MVP | Email delivery adapter |
| 18 | automation | internal | POST | `/api/v1/internal/automation/dispatch` | Scheduler hook to dispatch due automatic cleaning jobs | MVP | M1 OAuth Token & Mail Processing |
| 19 | history | user | GET | `/api/v1/user/cleaning-history` | List cleaning history runs with pagination, filters & field selection | MVP | M1 Auth & Mailbox identity |
| 20 | history | user | GET | `/api/v1/user/cleaning-history/{runId}` | Read full details of a cleaning run (breakdown, AI vs rule stats) | MVP | M1 Auth & Mailbox identity |
| 21 | history | user | GET | `/api/v1/user/cleaning-history/{runId}/emails` | List processed emails in a cleaning run (category, confidence, action) | MVP | M1 Auth & Mailbox identity |
| 22 | dashboard | user | GET | `/api/v1/user/dashboard/overview` | Read dashboard KPIs, automation status, rule savings, and recent runs | MVP | M1 Mailbox OAuth state |
| 23 | dashboard | user | GET | `/api/v1/user/dashboard/statistics` | Read time-series cleaning statistics, category & sender breakdowns | MVP | M1 Auth & Mailbox identity |

## MVP contracts — Admin (17 operations)

17 Admin operations (`/api/v1/admin/...`, requires `ADMIN` role via Member 1 RBAC) covering System Settings & Maintenance Mode, Manage Jobs & Retry Failed Jobs, Monitor Gmail/Gemini API Usage, System Email Notifications, System Logs, and Admin Dashboard & Statistics.

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 24 | admin-system-settings | admin | GET | `/api/v1/admin/system-settings` | Read global default cleaning policies, system limits, and maintenance mode | MVP | M1 Admin RBAC |
| 25 | admin-system-settings | admin | PUT | `/api/v1/admin/system-settings` | Replace global default cleaning policies and system limits | MVP | M1 Admin RBAC & Audit Logs |
| 26 | admin-system-settings | admin | PATCH | `/api/v1/admin/system-settings/maintenance-mode` | Toggle/update Maintenance Mode and scheduler pause state | MVP | M1 Admin RBAC & Audit Logs |
| 27 | admin-jobs | admin | GET | `/api/v1/admin/jobs` | List all cleaning jobs with status, start/end times, failure reason, and retry eligibility | MVP | M1 Admin RBAC |
| 28 | admin-jobs | admin | GET | `/api/v1/admin/jobs/summary` | Read aggregate job counts (scheduled, queued, running, completed, failed, cancelled) | MVP | M1 Admin RBAC |
| 29 | admin-jobs | admin | GET | `/api/v1/admin/jobs/{jobId}` | Read detailed execution metadata and retry history for a job (privacy-safe) | MVP | M1 Admin RBAC |
| 30 | admin-jobs | admin | POST | `/api/v1/admin/jobs/{jobId}/retry` | Safely retry a failed or partial_failure job (requires `Idempotency-Key`) | MVP | M1 OAuth & Audit Logs |
| 31 | admin-jobs | admin | POST | `/api/v1/admin/jobs/batch-retry` | Bulk retry up to 50 failed jobs (requires `Idempotency-Key`) | MVP | M1 OAuth & Audit Logs |
| 32 | admin-api-usage | admin | GET | `/api/v1/admin/api-usage/summary` | Read Gmail API & Gemini API usage summary (requests, quota %, tokens, cost, rule savings) | MVP | M1 Gmail/Gemini client telemetry |
| 33 | admin-api-usage | admin | GET | `/api/v1/admin/api-usage/trends` | Read time-series Gmail & Gemini API usage trends (hour/day/week) | MVP | M1 Gmail/Gemini client telemetry |
| 34 | admin-system-notifications | admin | GET | `/api/v1/admin/system-notifications` | List maintenance/incident system email notification broadcasts | MVP | M1 Admin RBAC |
| 35 | admin-system-notifications | admin | POST | `/api/v1/admin/system-notifications` | Send maintenance/incident email broadcast to target users (requires `Idempotency-Key`) | MVP | M1 User directory & Mail adapter |
| 36 | admin-system-notifications | admin | GET | `/api/v1/admin/system-notifications/{notificationId}` | Read delivery counts and failure summary for a system email broadcast | MVP | M1 Admin RBAC |
| 37 | admin-system-logs | admin | GET | `/api/v1/admin/system-logs` | List operational activity and error logs across services/workers | MVP | M1 Admin RBAC |
| 38 | admin-system-logs | admin | GET | `/api/v1/admin/system-logs/{logId}` | Read sanitized technical details for a single system log entry | MVP | M1 Admin RBAC |
| 39 | admin-dashboard | admin | GET | `/api/v1/admin/dashboard/overview` | Read admin dashboard overview (User stats, Job stats, Automation status, API usage) | MVP | M1 User stats & API telemetry |
| 40 | admin-dashboard | admin | GET | `/api/v1/admin/dashboard/statistics` | Read time-series admin statistics (jobs, user success/fail, emails cleaned, storage freed) | MVP | M1 Admin RBAC |

## Internal workflows and outbound APIs

The 40 operations above are served by Member 2. The internal orchestration calls to Member 1 (OAuth token refresh, email scanning, AI classification, moving emails to Trash, audit log recording, and API usage telemetry) and the outbound email report/broadcast adapter are documented in [integration contracts](integration-contracts.md) and [Member 2 integration interfaces](member-2-integrations.md).
