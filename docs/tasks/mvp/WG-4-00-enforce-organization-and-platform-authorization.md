# WG-4-00 Enforce organization and platform authorization

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Centralize permission checks for Owner, Admin, Member, and Super Admin.
- **PRD:** [RBAC](../../prds/04-role-based-access-control.md)
- **TRD:** [RBAC TRD](../../trds/04-role-based-access-control.md)
- **Dependencies:** [WG-3-01](WG-3-01-list-and-switch-organizations.md)
- **Acceptance criteria:**
  - Procedure types exist for public, authenticated, verified, organization, and Super Admin access.
  - `AuthorizationService` implements the PRD permission matrix.
  - Missing session returns unauthorized.
  - Authenticated but forbidden actions return forbidden.
  - Cross-tenant or non-member access returns not found.
  - Frontend route guards hide unauthorized areas, and the server still enforces the same rules.
- **Done definition:** Shared done definition, plus RBAC integration tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-3-05](./WG-3-05-transfer-ownership-and-soft-delete-an-organization.md) | [Task index](../README.md) | Next: [WG-5-00](./WG-5-00-invite-a-member-by-email.md)
