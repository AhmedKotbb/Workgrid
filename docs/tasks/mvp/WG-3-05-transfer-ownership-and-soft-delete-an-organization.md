# WG-3-05 Transfer ownership and soft-delete an organization

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Owner can transfer ownership and soft-delete the organization.
- **PRD:** [Organizations](../../prds/02-organizations.md)
- **TRD:** [Organizations TRD](../../trds/02-organizations.md)
- **Dependencies:** [WG-3-03](WG-3-03-manage-organization-members.md)
- **Acceptance criteria:**
  - Ownership can be transferred only to an existing Admin or Member.
  - After transfer, the previous Owner becomes Admin.
  - Only Owner can soft-delete.
  - Soft-deleted organizations are inaccessible to members.
- **Done definition:** Shared done definition, plus ownership and delete tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-3-04](./WG-3-04-leave-an-organization.md) | [Task index](../README.md) | Next: [WG-4-00](./WG-4-00-enforce-organization-and-platform-authorization.md)
