# Automation and reporting

## Scheduled automatic cleaning worker

A background cron scheduler (or cloud scheduler) invokes `POST /api/v1/internal/automation/dispatch` on a fixed cadence (e.g. every 5 or 15 minutes) using `X-Internal-Api-Key`.

1. Query `CleaningSettings` where `automationEnabled = true` and `nextScheduledRunAt <= scheduledAt`.
2. Enforce single active run per mailbox (skip users who already have a `queued` or `running` job).
3. Verify mailbox OAuth token readiness with the Gmail connection service. If the refresh token is revoked or expired, mark the run `failed` with an actionable `errorSummary` (e.g. `"Gmail OAuth token expired; reconnect mailbox"`) and advance `nextScheduledRunAt` or pause automation after consecutive auth failures (exact threshold TBD).
4. Enqueue the cleaning run and atomically advance `nextScheduledRunAt` to the next valid occurrence in the user's configured IANA `timezone`.
5. Worker executes the pipeline: Scan Emails -> Apply Safety Filters & Whitelist/Blacklist -> AI Classification for remaining emails -> Move to Trash -> Persist `CleaningRunDetail` & `ProcessedEmailItem` records -> Update `hitCount` on matched sender rules.

## Post-cleaning email report adapter

When a cleaning run finishes (`completed` or `partial_failure`) and `sendReportEmail` is `true` (or when a user calls `POST /api/v1/user/cleaning-history/{runId}/report-email`), the reporting service submits a delivery job to a private mail adapter.

| Trigger | Template | Recipient and trusted data |
|---|---|---|
| `CleaningRunCompleted` (`completed` / `partial_failure`) | `cleaning_report_summary` | `reportEmailAddress` (or connected `mailboxEmail`), run timestamps, `totalScanned`, `totalCleaned`, `storageFreedBytes`, `categoryBreakdown`, rule savings (`totalWhitelistedKept`, `totalBlacklistedCleaned`), and a deep link to `/cleaning-history/{runId}`. |
| `CleaningRunFailed` (optional, TBD) | `cleaning_run_failed` | Connected `mailboxEmail`, failure reason (e.g. Gmail token expired), and reconnect link. |

The adapter input contains `deliveryId`, `runId`, `template`, `recipientEmail`, and summary metrics loaded from the persisted `CleaningRunDetail`. The adapter returns `sent` (with `providerMessageId`), `transient_failure`, or `permanent_failure`. Use a stable `deliveryId` across retries with capped exponential backoff (e.g. 3 retries). Provider choice (SMTP, SendGrid, Resend, or Gmail API send) is a team decision.

Use the [integration contracts](integration-contracts.md) for event payloads and ordering. Build report category labels from persisted categoryNameAtProcessing and aggregate by categoryId. Count all kept outcomes in skipped totals, with zero cleaned messages and zero freed bytes for that item.

## Disconnected status and onboarding

The default automation status request returns 200 for an authenticated user without a linked mailbox.
Clients use the disconnected state to show Gmail onboarding. Both mailbox identity fields are null
when no mailbox is linked. A disconnected account cannot enable automation or start a run and has
no next run or active run. Existing enable and trigger operations return 422 when the default mailbox
context is disconnected. An explicit status lookup for a missing or inaccessible mailbox returns 404.
