# WG-3-01 List and switch organizations

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** A user can see their organizations and switch by URL slug.
- **PRD:** [Organizations](../../prds/02-organizations.md)
- **TRD:** [Organizations TRD](../../trds/02-organizations.md)
- **Dependencies:** [WG-3-00](WG-3-00-create-an-organization.md)
- **Acceptance criteria:**
  - `/orgs` lists organizations the user belongs to.
  - Opening `/orgs/:orgSlug` loads that tenant.
  - A user cannot open an organization they do not belong to.
  - Tenant procedures require `organizationSlug`.
- **Done definition:** Shared done definition, plus tenant isolation tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-3-00](./WG-3-00-create-an-organization.md) | [Task index](../README.md) | Next: [WG-3-02](./WG-3-02-view-and-update-organization-settings.md)
