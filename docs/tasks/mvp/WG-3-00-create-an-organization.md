# WG-3-00 Create an organization

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** A verified user can create an organization and become Owner.
- **PRD:** [Organizations](../../prds/02-organizations.md)
- **TRD:** [Organizations TRD](../../trds/02-organizations.md)
- **Dependencies:** [WG-2-02](WG-2-02-verify-email.md), [WG-1-03](WG-1-03-create-the-prisma-foundation-and-seed-plans.md)
- **Acceptance criteria:**
  - Unverified users cannot create an organization.
  - Creator becomes the only Owner.
  - Organization starts on the Free plan.
  - Slug is unique and URL-safe.
  - After create, the UI navigates to `/orgs/:orgSlug`.
- **Done definition:** Shared done definition, plus create-organization tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-2-04](./WG-2-04-view-and-update-profile.md) | [Task index](../README.md) | Next: [WG-3-01](./WG-3-01-list-and-switch-organizations.md)
