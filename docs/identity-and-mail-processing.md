# Identity and mail processing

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

The rule evaluator checks safety filters, then whitelist (exact sender before domain), then blacklist (exact sender before domain). Persist the eligibility decision against the run and candidate ID. Only remaining candidates may reach Gemini. Send the minimum classification input, excluding message IDs, addresses and bodies from prompts where possible. Validate model output against active category IDs and confidence in [0,1]. A classified item carries both fields. Uncertain, invalid and unavailable results are kept. An active settings category and confidence at or above the saved threshold are required for AI-directed trash. Blacklist decisions bypass AI.

Trash rechecks ownership, safety, current grant and run decisions. Journal actions by run and message before provider calls. After an ambiguous timeout reconcile Gmail labels with the journal before retrying. Persist item outcomes and update history once per message. Count confirmed new moves only. An already-trashed message never increases freed bytes. An unrecoverable item maps to failed in history. Identical idempotent requests replay the recorded result for 24 hours. Concurrent or changed input under the same key returns 409.

Preview uses the same evaluations synchronously for one page. Manual execution uses the existing triggerCleaningRun, mailbox concurrency guard, history detail, per-email history and polling. The worker records manual and automatic outcomes through the same history writer. The orchestrator owns run completion and reporting.

## Dynamic catalog

Seed the catalog with immutable IDs `spam`, `promotions`, `social`, `newsletters`, `updates`, `forums` and `notifications`. Additional records are equally eligible. IDs are unique, never reassigned and independent of display names. USER reads active entries; ADMIN manages names, descriptions and activation. Read existing selections unchanged, including inactive IDs. PUT validates the difference from saved selections; PATCH with categoryIds uses the same rule. Omitting categoryIds in PATCH preserves it. Reject new inactive or unknown IDs with 422. Explicit removal, including an empty selection, is valid. Only an explicit reset replaces the selection with active system defaults. Settings responses include selectedCategories with the current name and active state for each saved ID. Use categoryIds for writes and the active-only catalog for new selections. Reset reads the current Admin policy, forces starred protection on, disables automation, and preserves sender rules and the saved excludeWithAttachments value.

Serialize catalog deactivation and default changes against the same invariant: at least one active system default must survive every commit. Reject invalid default selections with 422; reject retiring the last effective default with 409 and ask the administrator to configure a replacement first.

Preview and both run triggers follow the [integration contract](integration-contracts.md). For category-based statistics aggregate by categoryId and use stored categoryNameAtProcessing for historical display. Preserve the per-item snapshot across renames. Reports read persisted run breakdowns.

## Classification validation examples

With threshold 0.85, `{"gmailMessageId":"m1","status":"classified","categoryId":"subscriptions","confidenceScore":0.62}` is valid and the message is kept. `{"gmailMessageId":"m2","status":"uncertain"}` is also valid. Missing categoryId or confidenceScore on a classified result, a score of 1.1, or an unavailable result carrying an actionable category is invalid. Schema validation checks shape and range. The worker checks that the ID is active, selected and eligible for this run.

Invalid response fragment (missing categoryId):

```json
{"gmailMessageId":"m3","status":"classified","confidenceScore":0.95}
```
