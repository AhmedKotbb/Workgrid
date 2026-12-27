# WG-3-03 Manage organization members

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Owner and Admin can list members, change roles, and remove members.
- **PRD:** [Organizations](../../prds/02-organizations.md)
- **TRD:** [Organizations TRD](../../trds/02-organizations.md)
- **Dependencies:** [WG-3-01](WG-3-01-list-and-switch-organizations.md)
- **Acceptance criteria:**
  - Member list shows name, email, and role.
  - Owner and Admin can change a member between Admin and Member.
  - Admin can remove a Member.
  - Owner can remove an Admin.
  - Admin cannot remove the Owner.
  - Removing a member deletes that user's team and project memberships in the organization and unassigns their tasks.
- **Done definition:** Shared done definition, plus membership management tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-3-02](./WG-3-02-view-and-update-organization-settings.md) | [Task index](../README.md) | Next: [WG-3-04](./WG-3-04-leave-an-organization.md)
