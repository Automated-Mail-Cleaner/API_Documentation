# Member 2 integration interfaces

## Scheduled automatic cleaning worker

A background cron scheduler (or cloud scheduler) invokes `POST /api/v1/internal/automation/dispatch` on a fixed cadence (e.g. every 5 or 15 minutes) using `X-Internal-Api-Key`.

1. Query `CleaningSettings` where `automationEnabled = true` and `nextScheduledRunAt <= scheduledAt`.
2. Enforce single active run per mailbox (skip users who already have a `queued` or `running` job).
3. Verify mailbox OAuth token readiness with Member 1. If the refresh token is revoked or expired, mark the run `failed` with an actionable `errorSummary` (e.g. `"Gmail OAuth token expired; reconnect mailbox"`) and advance `nextScheduledRunAt` or pause automation after consecutive auth failures (exact threshold TBD).
4. Enqueue the cleaning run and atomically advance `nextScheduledRunAt` to the next valid occurrence in the user's configured IANA `timezone`.
5. Worker executes the pipeline: Scan Emails (Member 1) -> Apply Safety Filters & Whitelist/Blacklist (Member 2) -> AI Classification for remaining emails (Member 1) -> Move to Trash (Member 1) -> Persist `CleaningRunDetail` & `ProcessedEmailItem` records -> Update `hitCount` on matched sender rules.

## Post-cleaning email report adapter

When a cleaning run finishes (`completed` or `partial_failure`) and `sendReportEmail` is `true` (or when a user calls `POST /api/v1/user/cleaning-history/{runId}/report-email`), Member 2 submits a delivery job to a private mail adapter.

| Trigger | Template | Recipient and trusted data |
|---|---|---|
| `CleaningRunCompleted` (`completed` / `partial_failure`) | `cleaning_report_summary` | `reportEmailAddress` (or connected `mailboxEmail`), run timestamps, `totalScanned`, `totalCleaned`, `storageFreedBytes`, `categoryBreakdown`, rule savings (`totalWhitelistedKept`, `totalBlacklistedCleaned`), and a deep link to `/cleaning-history/{runId}`. |
| `CleaningRunFailed` (optional, TBD) | `cleaning_run_failed` | Connected `mailboxEmail`, failure reason (e.g. Gmail token expired), and reconnect link. |

The adapter input contains `deliveryId`, `runId`, `template`, `recipientEmail`, and summary metrics loaded from the persisted `CleaningRunDetail`. The adapter returns `sent` (with `providerMessageId`), `transient_failure`, or `permanent_failure`. Use a stable `deliveryId` across retries with capped exponential backoff (e.g. 3 retries). Provider choice (SMTP, SendGrid, Resend, or Gmail API send) is a team decision.
