# Cross-module integration contracts

## Pipeline handoff

Resolve the authenticated subject, verified account email, active mailbox ID, address and connection state. Check grant readiness before enabling or dispatching automation. Private workers bind every request to the run, mailbox revision, owner and lease. The Gmail client refreshes grants internally. Scan bounded metadata pages; retain the candidate and rule decision for each message.

Apply safety filters first, then whitelist (exact email, then domain), then blacklist (exact email, then domain). Whitelist wins across overlapping matches. Protected messages are kept. Eligible blacklist matches may move to Trash independently of AI settings. Send only remaining eligible candidates for AI classification. An empty effective selection prevents AI-directed Trash. A valid prediction retains its categoryId, categoryNameAtProcessing and confidenceScore in processing history, including below-threshold results. Only a selected, active category meeting the threshold authorizes an AI move. Recheck safety, ownership and grant at execution and revalidate the category immediately before an AI move. If it became inactive, record kept_category_inactive, retain the decision, increment skipped and add zero to cleaned or freed bytes. Unknown categories never authorize an AI action. Preview applies decisions without writes. Manual and scheduled runs use the same history and completion flow.

## History decisions and statistics

Record safety and whitelist keeps with kept_safety_filter and kept_whitelisted respectively. Blacklist decisions remain independent and record moved_to_trash or failed without an AI status. For AI decisions, use kept_classification_uncertain, kept_classification_invalid or kept_classification_unavailable with the matching status and no category or confidence. A valid classification keeps its category snapshot and score. Record kept_below_threshold for a score below the configured threshold, kept_category_not_selected for a valid active category outside the effective selection, and kept_category_inactive when an otherwise eligible category is retired before the write. Only an eligible classified result that passes the execution checks can record an AI move or write failure. All kept outcomes increment skipped totals once and contribute zero cleaned messages and zero freed bytes. Operational provider counters continue to count actual calls independently.

## Internal events

Every row requires a unique opaque eventId and UTC occurredAt in addition to the required fields below. IDs refer to persisted records. Publish state changes and their outbox records together. Retry transient delivery failures with the original eventId; consumers accept repeat delivery and atomically record eventId with their effect. Do not acknowledge unprocessed events as successful. Surface persistent failures for operational review. Timestamps are for observation; validate current authoritative state before acting on delayed events. No global ordering is required. Only the named internal producers and consumers exchange these payloads.

| Event | Producer → consumer and trigger | Required event-specific fields | Optional fields; consumer effect and ordering |
|---|---|---|---|
| MailboxDisconnected | Gmail connection → automation after disconnect commits | userId, mailboxId (detached mailbox), revision (monotonic binding revision), reason (sanitized code) | None. Fence that binding and pause its schedule. Ignore superseded revisions. |
| MailboxSwitched | Gmail connection → automation after a replacement binding commits | userId, oldMailboxId, newMailboxId, revision (new binding revision), reason | None. Fence old work; re-read current binding and revision. Discard stale events. Never enable either schedule from this event. Require explicit enable for the new mailbox. |
| UserAccountLocked | Account administration → automation when a USER is locked | userId, lockedByAdminId | None. Re-read current lock state and fence queued/active writes. Duplicate delivery never resumes automation. |
| AdminActionExecuted | Administrative modules → audit log after a settings, maintenance, job retry, notification, lock/unlock or catalog mutation | adminId (actor), action (operation code), targetId, summary (allowlisted outcome) | None. Append once per eventId. Include UPDATE_SYSTEM_SETTINGS, TOGGLE_MAINTENANCE_MODE, RETRY_FAILED_JOB and SEND_SYSTEM_NOTIFICATION as applicable. |
| ExternalApiCallRecorded | Gmail/Gemini adapters → API usage after each provider attempt | provider (gmail or gemini), httpStatus (provider status when available; null on transport failure), latencyMs (nonnegative elapsed milliseconds) | inputTokens, outputTokens when measured. Count real retries as distinct attempts, deduplicate redelivery. Order independent. |
| CleaningRunCompleted | Run worker → reporting after completed or partial_failure history commits | runId, userId, mailboxId, status, totalCleaned (count), storageFreedBytes | None. Re-read terminal history, check report settings and schedule one delivery per completion. Deduplicate before sending. |
| CleaningRunFailed (optional notification) | Run worker → reporting after a failed terminal run, if failure notifications are adopted | runId, userId, mailboxId, status (failed) | Sanitized errorSummary. Confirm terminal status before dispatch; same delivery deduplication as completion. |

Use sanitized summaries and technical metrics. Never put email bodies, subjects, sender addresses, prompts, raw model output, grants or API credentials into audit or telemetry. Reporting resolves recipient and content from authorized stored run data. Admin monitoring reads aggregate counts or sanitized operational records. Per-message details remain owner scoped. See [automation and reporting](automation-and-reporting.md) for delivery retries and [asynchronous API](asynchronous-api.md) for client polling.

## Optional client stream

If adopted, the run worker or report delivery service publishes the following owner-scoped notifications to the authenticated client on progress changes, terminal completion or successful report delivery respectively. The listed fields are required. Counters are nonnegative, status is the persisted run or delivery status. Enforce mailbox ownership, deduplicate eventId and refresh the REST resource after reconnect, delayed delivery or a missing update. These proposed notifications do not drive mailbox state or replace the internal completion event. Polling remains the MVP transport.

| Event | Proposed payload fields |
|---|---|
| `cleaning.run.updated` | `eventId`, `occurredAt`, `runId`, `mailboxId`, `status`, `totalScanned`, `totalCleaned` |
| `cleaning.run.completed` | `eventId`, `occurredAt`, `runId`, `mailboxId`, `status`, `totalCleaned`, `storageFreedBytes` |
| `cleaning.report.sent` | `eventId`, `occurredAt`, `runId`, `deliveryId`, `status` |
