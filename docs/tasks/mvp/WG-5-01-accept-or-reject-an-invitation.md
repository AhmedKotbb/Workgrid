# WG-5-01 Accept or reject an invitation

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** The invited user can accept or reject after email verification.
- **PRD:** [Invitations](../../prds/03-organization-invitations.md)
- **TRD:** [Invitations TRD](../../trds/03-organization-invitations.md)
- **Dependencies:** [WG-5-00](WG-5-00-invite-a-member-by-email.md), [WG-2-02](WG-2-02-verify-email.md)
- **Acceptance criteria:**
  - Accept requires a verified email matching the invitation.
  - A guest can register from the invitation, verify, then accept.
  - Accept creates membership with the invited role.
  - Reject does not create membership.
  - Unverified users cannot accept.
- **Done definition:** Shared done definition, plus accept/reject tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-5-00](./WG-5-00-invite-a-member-by-email.md) | [Task index](../README.md) | Next: [WG-5-02](./WG-5-02-expire-resend-and-revoke-invitations.md)
