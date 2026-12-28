# WG-14-00 Seed and protect Super Admin

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** A seeded Super Admin can access the platform area.
- **PRD:** [Super Admin](../../prds/14-super-admin.md)
- **TRD:** [Super Admin TRD](../../trds/14-super-admin.md)
- **Dependencies:** [WG-2-01](WG-2-01-log-in-restore-session-and-log-out.md), [WG-1-03](WG-1-03-create-the-prisma-foundation-and-seed-plans.md)
- **Acceptance criteria:**
  - Seed creates Super Admin from environment variables.
  - Registration never grants Super Admin.
  - `/admin` and admin procedures reject organization Owners.
- **Done definition:** Shared done definition, plus Super Admin access tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-13-01](./WG-13-01-build-the-organization-dashboard.md) | [Task index](../README.md) | Next: [WG-14-01](./WG-14-01-manage-organizations-as-super-admin.md)
