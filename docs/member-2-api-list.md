# Member 2 API inventory

## MVP contracts (Configuration & Automation)

23 operations covering Cleaning Settings, Whitelist/Blacklist Sender Rules, Automatic Cleaning & Email Reporting, Cleaning History & Details, and Dashboard & Statistics.

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 1 | cleaning-settings | user | GET | `/api/v1/cleaning-settings` | Read cleaning settings for active/target mailbox | MVP | M1 Auth & Mailbox identity |
| 2 | cleaning-settings | user | PUT | `/api/v1/cleaning-settings` | Replace full cleaning settings (categories, schedule, toggles, filters) | MVP | M1 Auth & Mailbox identity |
| 3 | cleaning-settings | user | PATCH | `/api/v1/cleaning-settings` | Partially update cleaning settings (e.g. quick toggle automation/report) | MVP | M1 Auth & Mailbox identity |
| 4 | cleaning-settings | user | POST | `/api/v1/cleaning-settings/reset` | Reset cleaning settings to safe defaults | MVP | M1 Auth & Mailbox identity |
| 5 | sender-rules | user | GET | `/api/v1/sender-rules` | List whitelist/blacklist rules with pagination & filters | MVP | M1 Auth & Mailbox identity |
| 6 | sender-rules | user | POST | `/api/v1/sender-rules` | Add a sender email or domain to whitelist or blacklist | MVP | M1 Auth & Mailbox identity |
| 7 | sender-rules | user | GET | `/api/v1/sender-rules/{ruleId}` | Read a single sender rule | MVP | M1 Auth & Mailbox identity |
| 8 | sender-rules | user | PATCH | `/api/v1/sender-rules/{ruleId}` | Update rule type (whitelist/blacklist), note, or enabled state | MVP | M1 Auth & Mailbox identity |
| 9 | sender-rules | user | DELETE | `/api/v1/sender-rules/{ruleId}` | Delete a sender rule | MVP | M1 Auth & Mailbox identity |
| 10 | sender-rules | user | POST | `/api/v1/sender-rules/batch` | Bulk add up to 100 whitelist/blacklist rules | MVP | M1 Auth & Mailbox identity |
| 11 | sender-rules | user | POST | `/api/v1/sender-rules/batch-delete` | Bulk delete up to 100 sender rules | MVP | M1 Auth & Mailbox identity |
| 12 | automation | user | GET | `/api/v1/automation/status` | Read automation status, next run, active job, and mailbox readiness | MVP | M1 Mailbox OAuth state |
| 13 | automation | user | PUT | `/api/v1/automation/state` | Quick toggle to enable or disable automatic cleaning | MVP | M1 Mailbox OAuth state |
| 14 | automation | user | POST | `/api/v1/automation/runs` | Trigger an asynchronous cleaning run using saved settings & rules | MVP | M1 Mail Processing pipeline |
| 15 | automation | user | POST | `/api/v1/automation/runs/{runId}/cancel` | Cancel a queued or in-progress cleaning run | MVP | M1 Mail Processing pipeline |
| 16 | reporting | user | GET | `/api/v1/cleaning-history/{runId}/report-email` | Check report email delivery status and attempts for a run | MVP | Email delivery adapter |
| 17 | reporting | user | POST | `/api/v1/cleaning-history/{runId}/report-email` | Send or resend the post-cleaning email report for a run | MVP | Email delivery adapter |
| 18 | automation | internal | POST | `/api/v1/internal/automation/dispatch` | Scheduler hook to dispatch due automatic cleaning jobs | MVP | M1 OAuth Token & Mail Processing |
| 19 | history | user | GET | `/api/v1/cleaning-history` | List cleaning history runs with pagination, filters & field selection | MVP | M1 Auth & Mailbox identity |
| 20 | history | user | GET | `/api/v1/cleaning-history/{runId}` | Read full details of a cleaning run (breakdown, AI vs rule stats) | MVP | M1 Auth & Mailbox identity |
| 21 | history | user | GET | `/api/v1/cleaning-history/{runId}/emails` | List processed emails in a cleaning run (category, confidence, action) | MVP | M1 Auth & Mailbox identity |
| 22 | dashboard | user | GET | `/api/v1/dashboard/overview` | Read dashboard KPIs, automation status, rule savings, and recent runs | MVP | M1 Mailbox OAuth state |
| 23 | dashboard | user | GET | `/api/v1/dashboard/statistics` | Read time-series cleaning statistics, category & sender breakdowns | MVP | M1 Auth & Mailbox identity |

## Internal workflows and outbound APIs

The 23 operations above are served by Member 2. The internal orchestration calls to Member 1 (OAuth token refresh, email scanning, AI classification, and moving emails to Trash) and the outbound email report adapter are documented in [integration contracts](integration-contracts.md) and [Member 2 integration interfaces](member-2-integrations.md).
