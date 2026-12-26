# Integration contracts for review (Member 1 <-> Member 2)

| Owner | Proposed inputs / capabilities | Member 2 use |
|---|---|---|
| Member 1 | `userId`, verified account email, active `mailboxId`, `mailboxEmail`, OAuth `connectionState` (`connected` / `token_expired` / `disconnected`) | Resolve principal and target mailbox on every request; verify mailbox readiness before enabling or dispatching automatic cleaning. |
| Member 1 | Valid Gmail Access Token (auto-refreshed via Member 1 Token Management) | Required by the Mail Processing pipeline during scheduled background runs when the user is offline. |
| Member 1 | Scan Emails API / service (filtered by age, starred/unread/attachment flags, max batch size) | Fetch candidate email metadata (`gmailMessageId`, `senderEmail`, `senderDomain`, `subject`, `receivedAt`, `sizeBytes`) for a cleaning run. |
| Member 1 | AI Email Classification service (accepts batch of email metadata/snippets, returns `category` + `confidenceScore`) | Only invoked for emails that do **not** match Member 2's active Whitelist or Blacklist rules, reducing AI inference cost and latency. |
| Member 1 | Move Emails to Trash service (accepts list of `gmailMessageId`) | Execute `move_to_trash` action for blacklisted emails and AI-classified emails meeting `categories` and `confidenceThreshold`. |

## Rule evaluation precedence (during Automatic Cleaning)

To minimize AI model calls and guarantee user control, Member 2 evaluates scanned emails in strict order:

1. **Safety filters:** Exclude starred, unread, or attachment-bearing emails if enabled in `CleaningSettings.safetyFilters` (`classificationSource = safety_filter`, `actionTaken = kept_safety_filter`).
2. **Whitelist rules (exact email, then domain):** If matched, keep immediately without calling AI (`classificationSource = whitelist_rule`, `actionTaken = kept_whitelisted`). Whitelist always overrides blacklist if a domain is blacklisted while a specific email on that domain is whitelisted.
3. **Blacklist rules (exact email, then domain):** If matched, queue for `move_to_trash` immediately without calling AI (`classificationSource = blacklist_rule`, `actionTaken = moved_to_trash`).
4. **AI Classification (Member 1):** Send only remaining emails to Member 1's AI classifier. If `category` is in `CleaningSettings.categories` and `confidenceScore >= confidenceThreshold`, move to Trash (`classificationSource = ai_model`, `actionTaken = moved_to_trash`); otherwise keep (`kept_below_threshold`).

## Proposed internal events

| Event | Producer -> Consumer | Proposed payload fields |
|---|---|---|
| `MailboxDisconnected` / `MailboxSwitched` | Member 1 -> Member 2 | `eventId`, `occurredAt`, `userId`, `mailboxId`, `reason` — Member 2 pauses active automation or updates `mailboxConnectionState`. |
| `CleaningRunCompleted` | Member 2 worker -> Member 2 Reporting | `eventId`, `occurredAt`, `runId`, `userId`, `mailboxId`, `status`, `totalCleaned`, `storageFreedBytes` — Triggers post-cleaning email report if `sendReportEmail` is enabled. |
| `ManualCleaningCompleted` | Member 1 -> Member 2 (if Member 1 owns Manual Cleaning) | `eventId`, `occurredAt`, `userId`, `mailboxId`, `processedEmails[]` — Allows Member 2's Cleaning History and Dashboard Statistics to reflect manual runs alongside automatic runs. |
| `UserAccountLocked` | Member 1 -> Member 2 | `eventId`, `occurredAt`, `userId`, `lockedByAdminId` — Member 2 automatically pauses scheduled automation for the locked user. |
| `AdminActionExecuted` | Member 2 Admin -> Member 1 Audit Logs | `eventId`, `occurredAt`, `adminId`, `action` (`UPDATE_SYSTEM_SETTINGS`, `TOGGLE_MAINTENANCE_MODE`, `RETRY_FAILED_JOB`, `SEND_SYSTEM_NOTIFICATION`), `targetId`, `summary` — Recorded by Member 1's View Audit Logs module. |
| `ExternalApiCallRecorded` | Member 1 (Gmail / Gemini clients) -> Member 2 API Usage | `provider` (`gmail` / `gemini`), `httpStatus`, `latencyMs`, `inputTokens`, `outputTokens`, `occurredAt` — Aggregated by Member 2's Monitor API Usage and Admin Dashboard. |

## Privacy boundary for Admin Monitoring

Member 2's Admin endpoints (`GET /api/v1/admin/jobs/{jobId}`, `GET /api/v1/admin/system-logs/{logId}`) expose only aggregate counts, execution timestamps, error codes, and sanitized technical metadata. Personal email subjects, senders, bodies, and OAuth tokens are never exposed to Admin roles.
