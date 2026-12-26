# Member 1 integration contracts

## Principal and sessions

Sign-up creates an unverified USER. Login requires verified email. Provision ADMIN accounts out of band. Public requests cannot assign a role. Both roles use the same login, logout, password recovery and own-profile operations. Only USER accounts can link mailboxes. Administrative APIs verify ADMIN before resolving a target. A user management target must be a USER.

Use TLS. Hash passwords with a salted adaptive password hash such as Argon2id. Redact password, reset proof, authorization code, authorization URL and credential fields from logs. Rate-limit authentication and proof delivery. Application JWTs expire after 900 seconds. Validate signature, issuer, audience, expiry, subject, role and active session ID on every protected call. Login again after expiry. This design has no application refresh token. Logout revokes the current session immediately. Password change, password reset and account locking revoke every session. Expired or revoked application credentials return 401.

## Gmail authorization and readiness

The backend starts Google's authorization code flow using a registered HTTPS callback, offline access, a random single-use state and a secure HttpOnly SameSite=Lax transaction cookie. Bind both proofs to the initiating session, requested operation, mailbox revision and ten-minute deadline. Validate them on success and denial. Exchange the code on the backend and verify granted scopes and the mailbox identity returned by Gmail. Reject a mailbox already bound to another user with 409. Preserve a valid existing refresh token only for the same grant and owner. Require fresh consent when offline access cannot be established. See [Google's web server flow](https://developers.google.com/identity/protocols/oauth2/web-server).

Request https://www.googleapis.com/auth/gmail.modify for the cleaning pipeline. It covers metadata reads and moving messages to Trash. Store Google credentials encrypted under a managed key with service-only access. Google access tokens, refresh tokens and raw provider errors stay on the backend. See [Gmail message trash permissions](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages/trash).

Before every Gmail call, check account state, run lease, active mailbox revision, grant scopes and token expiry. Refresh just before expiry under a per-grant lock, re-read the latest token after acquiring it, and atomically save the result only for the same grant revision. A provider 401 permits one refresh and retry. Revoked or expired grants transition to token_expired and require reconnection. A transient provider failure returns 503, quota exhaustion returns 429 with Retry-After, missing scope returns 403. Disconnect clears the grant and marks disconnected. Switch commits a new mailbox binding only after successful exchange. Fence old runs before further writes, pause old schedules and require explicit re-enable for the new mailbox. Never transfer rules, settings or history between mailbox identities.

## Processing and dry runs

The private worker network accepts InternalApiKey authentication. The public gateway must exclude internal routes. A trusted run record binds userId, mailboxId, connection revision and the worker lease. Resolve identity from this record and validate ownership on every batch. Before a run exists the scheduler may consult the same in-process readiness service with its authorized userId and mailboxId. Its result is connected, token_expired or disconnected plus a sanitized reason. After a run exists the HTTP readiness operation performs the same check with a run fence.

Scan Gmail message IDs in pages of at most 100 and fetch only the documented metadata. The opaque cursor binds the Google page token, owner, mailbox revision and filters. Expired or mismatched cursors return 400. Deduplicate message IDs across pages because mailbox contents may change. The effective age and safety policy must be at least as restrictive as the saved settings. Preview retains safety-excluded candidates for explanation. Omit bodies, attachments and snippets.

Member 2 evaluates safety filters, then whitelist (exact sender before domain), then blacklist (exact sender before domain). Persist the eligibility decision against the run and candidate ID. Only remaining candidates may reach Gemini. Send the minimum classification input, excluding message IDs, addresses and bodies from prompts where possible. Validate model output against active category IDs and confidence in [0,1]. A classified item carries both fields. Uncertain, invalid and unavailable results are kept. An active settings category and confidence at or above the saved threshold are required for AI-directed trash. Blacklist decisions bypass AI.

Trash rechecks ownership, safety, current grant and run decisions. Journal actions by run and message before provider calls. After an ambiguous timeout reconcile Gmail labels with the journal before retrying. Persist item outcomes and update history once per message. Count confirmed new moves only. An already-trashed message never increases freed bytes. An unrecoverable item maps to failed in history. Identical idempotent requests replay the recorded result for 24 hours. Concurrent or changed input under the same key returns 409.

Preview uses the same evaluations synchronously for one page. Manual execution uses Member 2's existing triggerCleaningRun, mailbox concurrency guard, history detail, per-email history and polling. The worker records manual and automatic outcomes through the same history writer. Member 2 owns run completion and reporting.

## Catalog compatibility

Seed the seven existing EmailCategory wire values as immutable category IDs. Display names can change independently. Member 2 cleaning settings, history and dashboard responses continue to use that enum. Additional catalog IDs can be classified and previewed, but cannot be selected or emitted through Member 2 enum fields until both owners agree a schema migration. Restrict run classification to the compatible catalog subset. Deactivation removes a category from future decisions even when saved settings still contain its ID. Preserve historical counts and names as recorded.

## Events and monitoring

Commit state changes and outbox records together. Deliver at least once and deduplicate by eventId. Consumers check the current mailbox revision before applying a delayed event. Timestamps are UTC. Keep runtime diagnostics in Member 2 system logs.

| Event | Required payload | Consumer behavior |
|---|---|---|
| UserAccountLocked | eventId, occurredAt, userId, lockedByAdminId | Pause schedules and fence queued or active work before the next write. |
| MailboxDisconnected | eventId, occurredAt, userId, mailboxId, revision, reason | Pause the affected mailbox. |
| MailboxSwitched | eventId, occurredAt, userId, mailboxId (old), newMailboxId, revision, reason | Fence the old mailbox and resolve readiness for the new one. |
| AdminActionExecuted | eventId, occurredAt, adminId, action, targetId, summary | Append an immutable audit record for account, category, settings, maintenance, job retry and notification actions. Allowlist summary fields and exclude free-form secrets. |
| ExternalApiCallRecorded | eventId, occurredAt, provider, httpStatus, latencyMs, inputTokens and outputTokens when applicable | Member 2 aggregates actual provider attempts, including retries. Exclude prompts, addresses, subjects, IDs of messages and credentials. |

Member 1 classification monitoring aggregates item outcomes, including low-confidence results and invalid model output. Member 2 owns provider quota, latency, tokens and dashboard metrics. Admin connection monitoring reads sanitized stored state. Audit reads identify the administrator and target of each action. System logs describe service events.

## Decisions for cross-team review

Confirm the rollout of extensible category IDs, the operational threshold for pausing schedules after transient failures, and the existing open reporting-provider decision. These do not change the current Member 2 wire contracts.
