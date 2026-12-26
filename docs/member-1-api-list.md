# Member 1 API inventory

Shared authentication and profile operations are counted once under User. Worker operations implement the user-facing cleaning pipeline.

## Member 1 — User APIs

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 1 | Authentication | Public | POST | `/api/v1/user/auth/sign-up` | Register a user | MVP | Identity |
| 2 | Authentication | Public | POST | `/api/v1/user/auth/verify-email` | Verify account email | MVP | Identity |
| 3 | Authentication | Public | POST | `/api/v1/user/auth/login` | Start an application session | MVP | Identity |
| 4 | Authentication | USER / ADMIN | POST | `/api/v1/user/auth/logout` | End current session | MVP | Identity |
| 5 | Authentication | Public | POST | `/api/v1/user/auth/forgot-password` | Request password reset | MVP | Identity |
| 6 | Authentication | Public | POST | `/api/v1/user/auth/reset-password` | Reset password | MVP | Identity |
| 7 | Profile | USER / ADMIN | GET | `/api/v1/user/profile` | View own profile | MVP | Identity |
| 8 | Profile | USER / ADMIN | PATCH | `/api/v1/user/profile` | Update own profile | MVP | Identity |
| 9 | Profile | USER / ADMIN | POST | `/api/v1/user/profile/password` | Change own password | MVP | Identity |
| 10 | Gmail Connection | USER | POST | `/api/v1/user/gmail-connection/connect` | Connect or reconnect Gmail | MVP | Google OAuth |
| 11 | Gmail Connection | USER | POST | `/api/v1/user/gmail-connection/switch` | Switch Gmail account | MVP | Google OAuth |
| 12 | Gmail Connection | Public | GET | `/api/v1/user/gmail-connection/callback` | Complete Google authorization | MVP | Google OAuth |
| 13 | Gmail Connection | USER | GET | `/api/v1/user/gmail-connection` | View own Gmail connection | MVP | Google OAuth |
| 14 | Gmail Connection | USER | DELETE | `/api/v1/user/gmail-connection` | Disconnect Gmail | MVP | Google OAuth |
| 15 | Cleaning Preview | USER | POST | `/api/v1/user/cleaning-previews` | Preview a cleaning batch | MVP | Settings, sender rules, Gmail, Gemini |

## Member 1 — Admin APIs

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 20 | User Administration | ADMIN | GET | `/api/v1/admin/users` | Search user accounts | MVP | Identity |
| 21 | User Administration | ADMIN | GET | `/api/v1/admin/users/{userId}` | View user account | MVP | Identity |
| 22 | User Administration | ADMIN | PUT | `/api/v1/admin/users/{userId}/state` | Lock or unlock a user | MVP | Identity |
| 23 | Connection Monitoring | ADMIN | GET | `/api/v1/admin/gmail-connections` | Inspect Gmail connection health | MVP | OAuth state |
| 24 | Classification Monitoring | ADMIN | GET | `/api/v1/admin/classification-statistics` | Inspect classification outcomes | MVP | Classifier outcomes |
| 25 | Email Categories | ADMIN | GET | `/api/v1/admin/email-categories` | List categories | MVP | Category catalog |
| 26 | Email Categories | ADMIN | POST | `/api/v1/admin/email-categories` | Create a category | MVP | Category catalog |
| 27 | Email Categories | ADMIN | GET | `/api/v1/admin/email-categories/{categoryId}` | View category | MVP | Category catalog |
| 28 | Email Categories | ADMIN | PATCH | `/api/v1/admin/email-categories/{categoryId}` | Edit or deactivate category | MVP | Category catalog |
| 29 | Audit Logs | ADMIN | GET | `/api/v1/admin/audit-logs` | List administrative actions | MVP | AdminActionExecuted |
| 30 | Audit Logs | ADMIN | GET | `/api/v1/admin/audit-logs/{eventId}` | View administrative action | MVP | AdminActionExecuted |

## Member 1 — Internal APIs

| No. | Module | Role | HTTP Method | Endpoint | Description | Priority | Dependencies |
|---:|---|---|---|---|---|---|---|
| 16 | Mail Processing | Worker | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/readiness` | Check mailbox readiness | MVP | Member 2 orchestrator |
| 17 | Mail Processing | Worker | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/scan` | Scan candidate metadata | MVP | Member 2 orchestrator |
| 18 | Mail Processing | Worker | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/classifications` | Classify eligible candidates | MVP | Member 2 orchestrator |
| 19 | Mail Processing | Worker | POST | `/api/v1/internal/mailboxes/{mailboxId}/runs/{runId}/trash` | Move approved messages to Trash | MVP | Member 2 orchestrator |

Optional manual cleaning uses Member 2’s existing `POST /api/v1/user/automation/runs`. See [integration details](member-1-integrations.md).
