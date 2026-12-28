# WG-9-00 Create and manage teams

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Owner and Admin can create teams and manage team members.
- **PRD:** [Teams](../../prds/05-teams.md)
- **TRD:** [Teams TRD](../../trds/05-teams.md)
- **Dependencies:** [WG-4-00](WG-4-00-enforce-organization-and-platform-authorization.md)
- **Acceptance criteria:**
  - Owner and Admin can create, update, and delete teams.
  - Member cannot manage teams.
  - Members can list teams they belong to.
  - Only organization members can be added to a team.
  - Team names are unique in the organization.
- **Done definition:** Shared done definition, plus team management tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-8-04](./WG-8-04-delete-tasks.md) | [Task index](../README.md) | Next: [WG-9-01](./WG-9-01-assign-teams-to-projects.md)
