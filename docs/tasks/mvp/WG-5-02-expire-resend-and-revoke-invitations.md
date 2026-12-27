# WG-5-02 Expire, resend, and revoke invitations

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Invitations expire after 7 days and can be resent or revoked.
- **PRD:** [Invitations](../../prds/03-organization-invitations.md)
- **TRD:** [Invitations TRD](../../trds/03-organization-invitations.md)
- **Dependencies:** [WG-5-00](WG-5-00-invite-a-member-by-email.md)
- **Acceptance criteria:**
  - Pending invitations older than 7 days cannot be accepted.
  - A cron job marks expired invitations.
  - Resend issues a new token and extends expiry by 7 days.
  - Revoke makes the old link unusable.
  - Owner and Admin can see pending invitations in settings.
- **Done definition:** Shared done definition, plus expiry/resend/revoke tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-5-01](./WG-5-01-accept-or-reject-an-invitation.md) | [Task index](../README.md) | Next: [WG-6-00](./WG-6-00-enforce-free-plan-usage-limits.md)
