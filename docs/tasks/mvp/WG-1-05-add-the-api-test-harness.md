# WG-1-05 Add the API test harness

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Make service unit tests and API integration tests runnable.
- **PRD:** [Product Overview](../../prds/product-overview.md)
- **TRD:** [Coding Standards](../../trds/coding-standards.md)
- **Dependencies:** [WG-1-02](WG-1-02-create-the-api-skeleton.md), [WG-1-03](WG-1-03-create-the-prisma-foundation-and-seed-plans.md)
- **Acceptance criteria:**
  - Vitest runs in `apps/api`.
  - Integration tests use a test database separate from development data.
  - A sample health or public procedure test passes.
- **Done definition:** Shared done definition, plus `npm test` works for the API package.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-04](./WG-1-04-create-the-web-app-skeleton.md) | [Task index](../README.md) | Next: [WG-2-00](./WG-2-00-register-a-user-and-start-a-session.md)
