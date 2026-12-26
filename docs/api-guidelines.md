# API conventions

Use plural resource names, kebab-case paths, camelCase JSON and unique verb-led operation IDs. Keep major version in `/api/v1`. Place authenticated user endpoints under `paths/user/` and internal service/scheduler endpoints under `paths/internal/`. Bearer JWT authentication (issued by Member 1) and mailbox ownership checks apply on every user request. Return `403` for disallowed access and `404` for inaccessible or missing records.

Timestamps use RFC 3339 (UTC `Z` format). User schedules store an explicit IANA timezone (e.g. `Asia/Ho_Chi_Minh`) so daylight saving time and local hours are evaluated accurately. Storage metrics use non-negative integer bytes (`storageFreedBytes`, `sizeBytes`). Lists default to `page=0` and `size=20`, with maximum `size=100`. Return an empty `items` array for an empty page. Apply ownership before counting, filtering or selecting fields. IDs are opaque strings. Field selection (`fields`) permits only the documented enum values.

Error responses return `{ code, message }` and may include an optional `fieldErrors` array (`[{ field, message }]`) for field-level validation failures on `400` and `422` responses.

Triggering an asynchronous cleaning run (`POST /api/v1/automation/runs`) and sending/resending a report email (`POST /api/v1/cleaning-history/{runId}/report-email`) require `Idempotency-Key`. Proposed retention is 24 hours per principal, method and target. Reserve keys atomically. Replay the original response for identical input; concurrent requests and changed payloads return `409`.
