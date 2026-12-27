# WG-23-01 Record organization audit logs

- **Scope:** LATER
- **Priority:** SHOULD HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Owner and Admin can review administrative actions.
- **PRD:** [Activity & Audit](../../prds/11-activity-and-audit-logs.md)
- **TRD:** [Activity TRD](../../trds/11-activity-and-audit-logs.md)
- **Dependencies:** [WG-4-00](../mvp/WG-4-00-enforce-organization-and-platform-authorization.md), [WG-3-05](../mvp/WG-3-05-transfer-ownership-and-soft-delete-an-organization.md)
- **Acceptance criteria:**
  - Members cannot view audit logs.
  - Logs are append-only and tenant-scoped.
  - Actor name remains visible after the member leaves.
- **Done definition:** Shared done definition.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-23-00](./WG-23-00-record-project-and-task-activity.md) | [Task index](../README.md) | Next: [WG-23-02](./WG-23-02-export-audit-logs.md)
