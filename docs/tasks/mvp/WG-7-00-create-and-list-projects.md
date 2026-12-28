# WG-7-00 Create and list projects

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Organization members can create projects and see only the projects they are allowed to see.
- **PRD:** [Projects](../../prds/06-projects.md)
- **TRD:** [Projects TRD](../../trds/06-projects.md)
- **Dependencies:** [WG-4-00](WG-4-00-enforce-organization-and-platform-authorization.md), [WG-6-00](WG-6-00-enforce-free-plan-usage-limits.md)
- **Acceptance criteria:**
  - Owner, Admin, and Member can create a project.
  - Creator becomes a project member.
  - Member sees a project only if they are a project member.
  - Owner and Admin see every project in the organization.
  - A Free organization with 3 projects cannot create another.
  - Archived projects are hidden from the default list.
- **Done definition:** Shared done definition, plus project visibility and limit tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-6-00](./WG-6-00-enforce-free-plan-usage-limits.md) | [Task index](../README.md) | Next: [WG-7-01](./WG-7-01-update-project-details.md)
