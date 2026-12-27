# WG-22-02 Send task reminders

- **Scope:** LATER
- **Priority:** SHOULD HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Assignees receive reminders before due dates and when tasks are overdue.
- **PRD:** [Notifications](../../prds/10-notifications.md)
- **TRD:** [Notifications TRD](../../trds/10-notifications.md)
- **Dependencies:** [WG-12-00](../mvp/WG-12-00-deliver-in-app-notifications.md), [WG-8-01](../mvp/WG-8-01-assign-tasks-and-update-status-priority-and-due-date.md)
- **Acceptance criteria:**
  - Reminder is sent 24 hours before due date.
  - Overdue reminder is sent for open tasks.
  - Unassigned or Done tasks do not send reminders.
- **Done definition:** Shared done definition.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-22-01](./WG-22-01-add-notification-preferences.md) | [Task index](../README.md) | Next: [WG-22-03](./WG-22-03-group-repeated-comment-notifications.md)
