# WG-1-04 Create the web app skeleton

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Boot the React app with routing, Tailwind, and the tRPC client.
- **PRD:** [Product Overview](../../prds/product-overview.md)
- **TRD:** [Architecture Overview](../../trds/architecture-overview.md)
- **Dependencies:** [WG-1-00](WG-1-00-initialize-the-monorepo.md), [WG-1-02](WG-1-02-create-the-api-skeleton.md)
- **Acceptance criteria:**
  - Vite React TypeScript app runs on the host.
  - Tailwind is configured.
  - React Router renders a public shell.
  - tRPC client imports `AppRouter` and sends cookies.
  - TanStack Query is wired to tRPC.
- **Done definition:** Shared done definition, plus the web app loads and can call a public tRPC procedure.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-03](./WG-1-03-create-the-prisma-foundation-and-seed-plans.md) | [Task index](../README.md) | Next: [WG-1-05](./WG-1-05-add-the-api-test-harness.md)
