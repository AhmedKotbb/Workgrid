# WG-8-00 Create, view, and edit tasks

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Users with project access can create and edit tasks.
- **PRD:** [Tasks](../../prds/07-tasks.md)
- **TRD:** [Tasks TRD](../../trds/07-tasks.md)
- **Dependencies:** [WG-7-00](WG-7-00-create-and-list-projects.md)
- **Acceptance criteria:**
  - Task title is required.
  - Default status is To Do and default priority is Medium.
  - Project members can edit tasks.
  - Owner and Admin can edit tasks in any organization project.
  - Archived projects reject task writes.
  - A Free project with 100 tasks cannot create another task.
- **Done definition:** Shared done definition, plus task CRUD tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-7-03](./WG-7-03-archive-restore-and-delete-projects.md) | [Task index](../README.md) | Next: [WG-8-01](./WG-8-01-assign-tasks-and-update-status-priority-and-due-date.md)
