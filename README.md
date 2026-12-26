# MailCleaner API documentation (Members 1 and 2)

Review the [Member 1 API inventory](docs/member-1-api-list.md), [Member 1 integration contracts](docs/member-1-integrations.md) and the [Member 2 API inventory](docs/member-2-api-list.md). This design-first project uses OpenAPI 3.1, modular YAML and the open-source Swagger UI. The original 40 draft operations cover Member 2's **User Configuration & Automation** (22 User + 1 Internal) and **Admin System Administration, Job Management & Monitoring** (17 Admin) scopes.

## Review locally

Open this directory in VS Code and choose **Open with Live Server** on `index.html`. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` here and visit http://127.0.0.1:8000/. Swagger UI loads pinned assets from a CDN and needs internet access. Filter by tag or expand an operation to inspect its examples.

## Layout and collaboration

- `openapi.yaml` indexes role-specific Path Items under `paths/` (`paths/user/` for authenticated user endpoints `/api/v1/user/...`, `paths/admin/` for admin endpoints `/api/v1/admin/...`, and `paths/internal/` for background scheduler endpoints `/api/v1/internal/...`).
- Each feature has its own path module, with matching files in `components/schemas/` and `components/examples/`. For example, profile operations live in `paths/user/profile.yaml`, with their models and examples in the corresponding `profile.yaml` files. Features reference shared components directly, including pagination, security schemes and error responses.
- `docs/` contains the Member 2 API inventory, API guidelines, Member 1 <-> Member 2 integration contracts, outbound email/scheduler interfaces, and asynchronous job update conventions.

Work on a feature branch per module. Add a named Path Item in the appropriate `paths/` module, reference it from `openapi.yaml`, and update the owning member’s API inventory in the same pull request. Give each method a unique `operationId`. Add reusable models in `components/schemas` and examples in `components/examples`. Resolve `$ref` paths relative to the containing file. Validate with `spectral lint openapi.yaml --fail-severity=error` and inspect Swagger UI before merging. Use `/api/v1`, plural resource nouns, kebab-case paths and camelCase JSON fields.

## Hosting

For GitHub Pages, publish the contents of this directory at the root of the publishing branch, including `.nojekyll`. Select that branch and root in **Settings > Pages**. All specification paths are relative. To connect a live backend service, add its approved HTTPS origin to the root `servers` array in `openapi.yaml` and configure CORS on that service.

## Confirmed decisions & open reviews

Confirmed:
- **Cleaning action (MVP):** Matched emails are moved to Gmail Trash (`move_to_trash`), never permanently hard-deleted.
- **Whitelist/Blacklist priority:** Whitelist rules always win and bypass AI classification (keep); Blacklist rules bypass AI classification (clean) to save AI inference cost and latency.
- **Error validation:** `Error` schema includes optional `fieldErrors` (`[{ field, message }]`) for `400`/`422` responses.
- **Idempotency:** Triggering cleaning runs and resending report emails require `Idempotency-Key` (24-hour retention).

Still open for review with Member 1:
- Exact internal contract between Member 2's Automation Orchestrator and Member 1's Mail Processing service (Scan, AI Classification, Move to Trash, OAuth Token refresh). See [integration contracts](docs/integration-contracts.md) and [Member 2 integrations](docs/member-2-integrations.md).
- Email report delivery provider (SMTP vs Gmail API vs transactional mail service) and retry policy.
- Real-time run progress updates (WebSocket vs HTTP polling). See [asynchronous updates](docs/asynchronous-api.md).
