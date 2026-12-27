# WG-1-02 Create the API skeleton

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Boot Express with a tRPC endpoint and health check.
- **PRD:** [Product Overview](../../prds/product-overview.md)
- **TRD:** [Architecture Overview](../../trds/architecture-overview.md), [Coding Standards](../../trds/coding-standards.md)
- **Dependencies:** [WG-1-00](WG-1-00-initialize-the-monorepo.md), [WG-1-01](WG-1-01-start-local-postgresql-and-mailpit.md)
- **Acceptance criteria:**
  - `GET /health` returns success.
  - `/trpc` is mounted.
  - CORS allows the web origin with credentials.
  - Cookie parsing is enabled.
  - The API exports an `AppRouter` type.
- **Done definition:** Shared done definition, plus the API starts on the host and responds to `/health`.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-01](./WG-1-01-start-local-postgresql-and-mailpit.md) | [Task index](../README.md) | Next: [WG-1-03](./WG-1-03-create-the-prisma-foundation-and-seed-plans.md)
