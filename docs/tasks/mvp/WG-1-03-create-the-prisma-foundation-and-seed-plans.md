# WG-1-03 Create the Prisma foundation and seed plans

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Connect Prisma to PostgreSQL and seed Free and Pro plans.
- **PRD:** [Subscriptions & Billing](../../prds/13-subscriptions-and-billing.md)
- **TRD:** [Data Model](../../trds/data-model.md)
- **Dependencies:** [WG-1-01](WG-1-01-start-local-postgresql-and-mailpit.md), [WG-1-02](WG-1-02-create-the-api-skeleton.md)
- **Acceptance criteria:**
  - Prisma schema includes UUID ids and the MVP platform tables needed for seed.
  - Free plan limits are 5 members, 3 projects, and 100 tasks per project.
  - Pro plan limits are unlimited.
  - Seed can be run repeatedly without creating duplicate plans.
- **Done definition:** Shared done definition, plus migrate and seed succeed against local PostgreSQL.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-02](./WG-1-02-create-the-api-skeleton.md) | [Task index](../README.md) | Next: [WG-1-04](./WG-1-04-create-the-web-app-skeleton.md)
