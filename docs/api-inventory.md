# API inventory

The role column gives the effective audience. The Google callback requires a valid browser transaction. Manual cleaning uses the existing run trigger.

## User API

| Domain | Authorization | Method | Endpoint | Description | Priority | Dependencies |
|---|---|---|---|---|---|---|
| Authentication | Public | POST | `/api/v1/user/auth/forgot-password` | Request password reset | MVP | Identity |
| Authentication | Public | POST | `/api/v1/user/auth/login` | Start an application session | MVP | Identity |
| Authentication | USER / ADMIN | POST | `/api/v1/user/auth/logout` | End current session | MVP | Identity |
| Authentication | Public | POST | `/api/v1/user/auth/reset-password` | Reset password | MVP | Identity |
| Authentication | Public | POST | `/api/v1/user/auth/sign-up` | Register a user | MVP | Identity |
| Authentication | Public | POST | `/api/v1/user/auth/verify-email` | Verify account email | MVP | Identity |
| Automation and Reporting | USER | POST | `/api/v1/user/automation/runs/{runId}/cancel` | Cancel a queued or in-progress cleaning run | MVP | Mail Processing pipeline |
| Automation and Reporting | USER | POST | `/api/v1/user/automation/runs` | Trigger an asynchronous cleaning run using saved settings & rules | MVP | Mail Processing pipeline |
| Automation and Reporting | USER | PUT | `/api/v1/user/automation/state` | Quick toggle to enable or disable automatic cleaning | MVP | Mailbox OAuth state |
| Automation and Reporting | USER | GET | `/api/v1/user/automation/status` | Read automation status, next run, active job, and mailbox readiness | MVP | Mailbox OAuth state |
| Cleaning Preview | USER | POST | `/api/v1/user/cleaning-previews` | Preview a cleaning batch | MVP | Settings, sender rules, Gmail, Gemini |
| Cleaning Settings | USER | POST | `/api/v1/user/cleaning-settings/reset` | Reset cleaning settings to safe defaults | MVP | Auth & Mailbox identity |
| Cleaning Settings | USER | GET | `/api/v1/user/cleaning-settings` | Read cleaning settings for active/target mailbox | MVP | Auth & Mailbox identity |
| Cleaning Settings | USER | PATCH | `/api/v1/user/cleaning-settings` | Partially update cleaning settings (e.g. quick toggle automation/report) | MVP | Auth & Mailbox identity |
| Cleaning Settings | USER | PUT | `/api/v1/user/cleaning-settings` | Replace full cleaning settings (categories, schedule, toggles, filters) | MVP | Auth & Mailbox identity |
| User Dashboard | USER | GET | `/api/v1/user/dashboard/overview` | Read dashboard KPIs, automation status, rule savings, and recent runs | MVP | Mailbox OAuth state |
| User Dashboard | USER | GET | `/api/v1/user/dashboard/statistics` | Read time-series cleaning statistics, category & sender breakdowns | MVP | Auth & Mailbox identity |
| Email Categories | USER | GET | `/api/v1/user/email-categories` | List active selectable categories | MVP | Category catalog |
| Gmail Connection | Bound browser transaction | GET | `/api/v1/user/gmail-connection/callback` | Complete Google authorization | MVP | Google OAuth |
| Gmail Connection | USER | POST | `/api/v1/user/gmail-connection/connect` | Connect or reconnect Gmail | MVP | Google OAuth |
| Gmail Connection | USER | POST | `/api/v1/user/gmail-connection/switch` | Switch Gmail account | MVP | Google OAuth |
| Gmail Connection | USER | DELETE | `/api/v1/user/gmail-connection` | Disconnect Gmail | MVP | Google OAuth |
| Gmail Connection | USER | GET | `/api/v1/user/gmail-connection` | View own Gmail connection | MVP | Google OAuth |
| Cleaning History | USER | GET | `/api/v1/user/cleaning-history/{runId}/emails` | List processed emails in a cleaning run (category, confidence, action) | MVP | Auth & Mailbox identity |
| Cleaning History | USER | GET | `/api/v1/user/cleaning-history/{runId}` | Read full details of a cleaning run (breakdown, AI vs rule stats) | MVP | Auth & Mailbox identity |
| Cleaning History | USER | GET | `/api/v1/user/cleaning-history` | List cleaning history runs with pagination, filters & field selection | MVP | Auth & Mailbox identity |
| Profile | USER / ADMIN | POST | `/api/v1/user/profile/password` | Change own password | MVP | Identity |
| Profile | USER / ADMIN | GET | `/api/v1/user/profile` | View own profile | MVP | Identity |
| Profile | USER / ADMIN | PATCH | `/api/v1/user/profile` | Update own profile | MVP | Identity |
| reporting | USER | GET | `/api/v1/user/cleaning-history/{runId}/report-email` | Check report email delivery status and attempts for a run | MVP | Email delivery adapter |
| reporting | USER | POST | `/api/v1/user/cleaning-history/{runId}/report-email` | Send or resend the post-cleaning email report for a run | MVP | Email delivery adapter |
| Sender Rules | USER | POST | `/api/v1/user/sender-rules/batch-delete` | Bulk delete up to 100 sender rules | MVP | Auth & Mailbox identity |
| Sender Rules | USER | POST | `/api/v1/user/sender-rules/batch` | Bulk add up to 100 whitelist/blacklist rules | MVP | Auth & Mailbox identity |
| Sender Rules | USER | DELETE | `/api/v1/user/sender-rules/{ruleId}` | Delete a sender rule | MVP | Auth & Mailbox identity |
| Sender Rules | USER | GET | `/api/v1/user/sender-rules/{ruleId}` | Read a single sender rule | MVP | Auth & Mailbox identity |
| Sender Rules | USER | PATCH | `/api/v1/user/sender-rules/{ruleId}` | Update rule type (whitelist/blacklist), note, or enabled state | MVP | Auth & Mailbox identity |
| Sender Rules | USER | GET | `/api/v1/user/sender-rules` | List whitelist/blacklist rules with pagination & filters | MVP | Auth & Mailbox identity |
| Sender Rules | USER | POST | `/api/v1/user/sender-rules` | Add a sender email or domain to whitelist or blacklist | MVP | Auth & Mailbox identity |

## Admin API

| Domain | Authorization | Method | Endpoint | Description | Priority | Dependencies |
|---|---|---|---|---|---|---|
| Admin API Usage | ADMIN | GET | `/api/v1/admin/api-usage/summary` | Read Gmail API & Gemini API usage summary (requests, quota %, tokens, cost, rule savings) | MVP | Gmail/Gemini client telemetry |
| Admin API Usage | ADMIN | GET | `/api/v1/admin/api-usage/trends` | Read time-series Gmail & Gemini API usage trends (hour/day/week) | MVP | Gmail/Gemini client telemetry |
| Admin Dashboard | ADMIN | GET | `/api/v1/admin/dashboard/overview` | Read admin dashboard overview (User stats, Job stats, Automation status, API usage) | MVP | User stats & API telemetry |
| Admin Dashboard | ADMIN | GET | `/api/v1/admin/dashboard/statistics` | Read time-series admin statistics (jobs, user success/fail, emails cleaned, storage freed) | MVP | Admin RBAC |
| Job Management | ADMIN | POST | `/api/v1/admin/jobs/batch-retry` | Bulk retry up to 50 failed jobs (requires `Idempotency-Key`) | MVP | OAuth & Audit Logs |
| Job Management | ADMIN | GET | `/api/v1/admin/jobs/summary` | Read aggregate job counts (scheduled, queued, running, completed, failed, cancelled) | MVP | Admin RBAC |
| Job Management | ADMIN | POST | `/api/v1/admin/jobs/{jobId}/retry` | Safely retry a failed or partial_failure job (requires `Idempotency-Key`) | MVP | OAuth & Audit Logs |
| Job Management | ADMIN | GET | `/api/v1/admin/jobs/{jobId}` | Read detailed execution metadata and retry history for a job (privacy-safe) | MVP | Admin RBAC |
| Job Management | ADMIN | GET | `/api/v1/admin/jobs` | List all cleaning jobs with status, start/end times, failure reason, and retry eligibility | MVP | Admin RBAC |
| System Logs | ADMIN | GET | `/api/v1/admin/system-logs/{logId}` | Read sanitized technical details for a single system log entry | MVP | Admin RBAC |
| System Logs | ADMIN | GET | `/api/v1/admin/system-logs` | List operational activity and error logs across services/workers | MVP | Admin RBAC |
| System Notifications | ADMIN | GET | `/api/v1/admin/system-notifications/{notificationId}` | Read delivery counts and failure summary for a system email broadcast | MVP | Admin RBAC |
| System Notifications | ADMIN | GET | `/api/v1/admin/system-notifications` | List maintenance/incident system email notification broadcasts | MVP | Admin RBAC |
| System Notifications | ADMIN | POST | `/api/v1/admin/system-notifications` | Send maintenance/incident email broadcast to target users (requires `Idempotency-Key`) | MVP | User directory & Mail adapter |
| System Settings | ADMIN | PATCH | `/api/v1/admin/system-settings/maintenance-mode` | Toggle/update Maintenance Mode and scheduler pause state | MVP | Admin RBAC & Audit Logs |
| System Settings | ADMIN | GET | `/api/v1/admin/system-settings` | Read global default cleaning policies, system limits, and maintenance mode | MVP | Admin RBAC |
| System Settings | ADMIN | PUT | `/api/v1/admin/system-settings` | Replace global default cleaning policies and system limits | MVP | Admin RBAC & Audit Logs |
| Audit Logs | ADMIN | GET | `/api/v1/admin/audit-logs/{eventId}` | View administrative action | MVP | AdminActionExecuted |
| Audit Logs | ADMIN | GET | `/api/v1/admin/audit-logs` | List administrative actions | MVP | AdminActionExecuted |
| Classification Monitoring | ADMIN | GET | `/api/v1/admin/classification-statistics` | Inspect classification outcomes | MVP | Classifier outcomes |
| Connection Monitoring | ADMIN | GET | `/api/v1/admin/gmail-connections` | Inspect Gmail connection health | MVP | OAuth state |
| Email Categories | ADMIN | GET | `/api/v1/admin/email-categories/{categoryId}` | View category | MVP | Category catalog |
| Email Categories | ADMIN | PATCH | `/api/v1/admin/email-categories/{categoryId}` | Edit or deactivate category | MVP | Category catalog |
| Email Categories | ADMIN | GET | `/api/v1/admin/email-categories` | List categories | MVP | Category catalog |
| Email Categories | ADMIN | POST | `/api/v1/admin/email-categories` | Create a category | MVP | Category catalog |
| User Administration | ADMIN | PUT | `/api/v1/admin/users/{userId}/state` | Lock or unlock a user | MVP | Identity |
| User Administration | ADMIN | GET | `/api/v1/admin/users/{userId}` | View user account | MVP | Identity |
| User Administration | ADMIN | GET | `/api/v1/admin/users` | Search user accounts | MVP | Identity |

## Internal API

| Domain | Authorization | Method | Endpoint | Description | Priority | Dependencies |
|---|---|---|---|---|---|---|
| Automation and Reporting | InternalApiKey | POST | `/api/v1/internal/automation/dispatch` | Scheduler hook to dispatch due automatic cleaning jobs | MVP | OAuth Token & Mail Processing |
| Mail Processing | InternalApiKey | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/classifications` | Classify eligible candidates | MVP | orchestrator |
| Mail Processing | InternalApiKey | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/readiness` | Check mailbox readiness | MVP | orchestrator |
| Mail Processing | InternalApiKey | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/scan` | Scan candidate metadata | MVP | orchestrator |
| Mail Processing | InternalApiKey | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/trash` | Move approved messages to Trash | MVP | orchestrator |
