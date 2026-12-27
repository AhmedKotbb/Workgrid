# WG-6-00 Enforce Free plan usage limits

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Enforce Free limits for members, with the limit service ready for projects and tasks.
- **PRD:** [Subscriptions & Billing](../../prds/13-subscriptions-and-billing.md)
- **TRD:** [Billing TRD](../../trds/13-subscriptions-and-billing.md)
- **Dependencies:** [WG-3-00](WG-3-00-create-an-organization.md), [WG-5-01](WG-5-01-accept-or-reject-an-invitation.md)
- **Acceptance criteria:**
  - `UsageLimitService` counts members, projects, and tasks per project.
  - A Free organization with 5 members cannot accept another invitation.
  - Members can see the current plan name.
  - Owner and Admin can see plan and usage.
  - Limit failures return a clear error.
- **Done definition:** Shared done definition, plus member-limit tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-5-02](./WG-5-02-expire-resend-and-revoke-invitations.md) | [Task index](../README.md) | Next: [WG-7-00](./WG-7-00-create-and-list-projects.md)
