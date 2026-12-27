# Automated Mail Cleaner API

OpenAPI 3.1 contracts for application identity, Gmail processing, cleaning configuration, automation, reporting and administration. The [API inventory](docs/api-inventory.md) lists each operation by audience and domain. The [integration contracts](docs/integration-contracts.md) define shared decisions and internal events.

## Review locally

Open this directory in VS Code and choose **Open with Live Server** on `index.html`. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` here and visit http://127.0.0.1:8000/. Swagger UI loads pinned assets from a CDN and needs internet access. Filter by tag or expand an operation to inspect its examples.

## Structure and validation

Start at `openapi.yaml`. Path modules live in `paths/user`, `paths/admin` and `paths/internal`. Public authentication and the browser OAuth callback are under the user namespace. Each operation documents its actual access requirements. Domain schemas and examples live under `components/`; parameters, responses and security definitions are shared. Resolve references relative to the containing file.

Use Node.js 22 and run:

```sh
npm ci
npm run lint
node tests/contracts.cjs
```

Update the inventory and examples with every operation change. Review the [API guidelines](docs/api-guidelines.md), [identity and mail processing](docs/identity-and-mail-processing.md), [automation and reporting](docs/automation-and-reporting.md), [asynchronous updates](docs/asynchronous-api.md) and [domain assignments](docs/member-assignments.md).

## Hosting

For GitHub Pages, publish the contents of this directory at the root of the publishing branch, including `.nojekyll`. Select that branch and root in **Settings > Pages**. All specification paths are relative. To connect a live backend service, add its approved HTTPS origin to the root `servers` array in `openapi.yaml` and configure CORS on that service.

## Operational decisions still open

The report provider, transient-failure pause threshold and optional real-time status transport remain open. MVP clients poll run history. Cleaning moves eligible messages to Gmail Trash. Sender rules and safety protections apply to both manual and scheduled runs.
