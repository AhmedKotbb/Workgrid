# WG-14-01 Manage organizations as Super Admin

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Super Admin can list, inspect, suspend, and restore organizations.
- **PRD:** [Super Admin](../../prds/14-super-admin.md)
- **TRD:** [Super Admin TRD](../../trds/14-super-admin.md)
- **Dependencies:** [WG-14-00](WG-14-00-seed-and-protect-super-admin.md), [WG-3-05](WG-3-05-transfer-ownership-and-soft-delete-an-organization.md)
- **Acceptance criteria:**
  - Super Admin can list organizations with status, plan, and member count.
  - Suspend blocks member access.
  - Restore returns a suspended or soft-deleted organization to active.
- **Done definition:** Shared done definition, plus suspend/restore tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-14-00](./WG-14-00-seed-and-protect-super-admin.md) | [Task index](../README.md) | Next: [WG-14-02](./WG-14-02-manage-users-as-super-admin.md)
