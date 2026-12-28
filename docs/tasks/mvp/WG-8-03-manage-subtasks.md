# WG-8-03 Manage subtasks

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** A task can have subtasks in the same project.
- **PRD:** [Tasks](../../prds/07-tasks.md)
- **TRD:** [Tasks TRD](../../trds/07-tasks.md)
- **Dependencies:** [WG-8-00](WG-8-00-create-view-and-edit-tasks.md)
- **Acceptance criteria:**
  - Subtasks belong to one parent task.
  - Subtasks cannot have children.
  - Subtasks count toward the 100-task Free limit.
  - Deleting a parent deletes its subtasks.
- **Done definition:** Shared done definition, plus subtask tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-8-02](./WG-8-02-manage-project-labels.md) | [Task index](../README.md) | Next: [WG-8-04](./WG-8-04-delete-tasks.md)
