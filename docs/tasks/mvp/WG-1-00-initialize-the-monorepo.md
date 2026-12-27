# WG-1-00 Initialize the monorepo

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Create the npm workspaces monorepo with `apps/api` and `apps/web`.
- **PRD:** [Product Overview](../../prds/product-overview.md)
- **TRD:** [Architecture Overview](../../trds/architecture-overview.md)
- **Dependencies:** none
- **Acceptance criteria:**
  - Root `package.json` defines npm workspaces for `apps/api` and `apps/web`.
  - Both apps use TypeScript strict mode.
  - Node.js 22 is documented as the target runtime.
  - ESLint and Prettier run in both apps.
- **Done definition:** Shared done definition, plus `npm install` succeeds from the repo root.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

[Task index](../README.md) | Next: [WG-1-01](./WG-1-01-start-local-postgresql-and-mailpit.md)
