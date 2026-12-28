# WG-11-00 Show a Kanban board

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Project tasks appear on a board grouped by status.
- **PRD:** [Project Views](../../prds/09-project-views.md)
- **TRD:** [Project Views TRD](../../trds/09-project-views.md)
- **Dependencies:** [WG-8-01](WG-8-01-assign-tasks-and-update-status-priority-and-due-date.md)
- **Acceptance criteria:**
  - Board columns are To Do, In Progress, In Review, and Done.
  - Default board shows top-level tasks only.
  - Users can change status by drag and drop with dnd-kit.
  - A status dropdown is available as fallback.
  - Archived boards are read-only.
- **Done definition:** Shared done definition, plus board status-change tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-10-00](./WG-10-00-comment-on-tasks.md) | [Task index](../README.md) | Next: [WG-11-01](./WG-11-01-show-a-list-view-with-filter-and-sort.md)
