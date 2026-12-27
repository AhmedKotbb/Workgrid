# WG-5-00 Invite a member by email

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Owner and Admin can invite a person as Admin or Member.
- **PRD:** [Invitations](../../prds/03-organization-invitations.md)
- **TRD:** [Invitations TRD](../../trds/03-organization-invitations.md)
- **Dependencies:** [WG-4-00](WG-4-00-enforce-organization-and-platform-authorization.md), [WG-1-01](WG-1-01-start-local-postgresql-and-mailpit.md)
- **Acceptance criteria:**
  - Member cannot invite.
  - Invitation email is visible in Mailpit.
  - Duplicate pending invitation for the same email is rejected.
  - Existing members cannot be invited again.
  - Invitations cannot grant Owner.
- **Done definition:** Shared done definition, plus invite tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-4-00](./WG-4-00-enforce-organization-and-platform-authorization.md) | [Task index](../README.md) | Next: [WG-5-01](./WG-5-01-accept-or-reject-an-invitation.md)
