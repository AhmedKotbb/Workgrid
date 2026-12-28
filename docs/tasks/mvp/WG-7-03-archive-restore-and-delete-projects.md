# WG-7-03 Archive, restore, and delete projects

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Projects can be archived, restored, and permanently deleted after archive.
- **PRD:** [Projects](../../prds/06-projects.md)
- **TRD:** [Projects TRD](../../trds/06-projects.md)
- **Dependencies:** [WG-7-01](WG-7-01-update-project-details.md)
- **Acceptance criteria:**
  - Authorized users can archive and restore.
  - Archived projects are read-only.
  - Permanent delete is allowed only for archived projects and only by Owner or Admin.
  - Permanent delete removes project tasks and related project data.
  - Archived projects still count toward the Free project limit.
- **Done definition:** Shared done definition, plus archive/delete tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-7-02](./WG-7-02-manage-project-members.md) | [Task index](../README.md) | Next: [WG-8-00](./WG-8-00-create-view-and-edit-tasks.md)
