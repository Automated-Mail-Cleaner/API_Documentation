# Asynchronous run status updates

Cleaning runs (`POST /api/v1/user/automation/runs` and scheduled automatic runs) execute asynchronously because scanning, AI classification, and Gmail batch trash operations can take several seconds to minutes depending on inbox volume.

## Recommended MVP transport: HTTP polling

After calling `POST /api/v1/user/automation/runs` (which returns `202 Accepted` with `runId` and `status: queued`), clients poll `GET /api/v1/user/cleaning-history/{runId}` (or `GET /api/v1/user/automation/status` for dashboard banners) every 3 to 5 seconds while `status` is `queued` or `running`. Stop polling once `status` reaches a terminal state (`completed`, `partial_failure`, `failed`, or `cancelled`). Pause polling in background browser tabs and back off on transient network errors.

## Optional real-time upgrade: WebSocket / SSE

If the team adopts real-time push notifications later, expose an authenticated stream (e.g. `/api/v1/events` over WSS or SSE) emitting:

| Event | Proposed payload fields |
|---|---|
| `cleaning.run.updated` | `eventId`, `occurredAt`, `runId`, `mailboxId`, `status`, `totalScanned`, `totalCleaned` |
| `cleaning.run.completed` | `eventId`, `occurredAt`, `runId`, `mailboxId`, `status`, `totalCleaned`, `storageFreedBytes` |
| `cleaning.report.sent` | `eventId`, `occurredAt`, `runId`, `deliveryId`, `status` |

All REST read endpoints remain the source of truth for initial page load, reconnect refresh, and fallback polling.
