# WG-3-04 Leave an organization

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Admin and Member can leave; Owner cannot leave.
- **PRD:** [Organizations](../../prds/02-organizations.md)
- **TRD:** [Organizations TRD](../../trds/02-organizations.md)
- **Dependencies:** [WG-3-03](WG-3-03-manage-organization-members.md)
- **Acceptance criteria:**
  - Admin and Member can leave.
  - Owner leave is rejected until ownership is transferred.
  - Leaving performs the same cleanup as member removal.
- **Done definition:** Shared done definition, plus leave tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-3-03](./WG-3-03-manage-organization-members.md) | [Task index](../README.md) | Next: [WG-3-05](./WG-3-05-transfer-ownership-and-soft-delete-an-organization.md)
