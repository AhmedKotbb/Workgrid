# WG-12-00 Deliver in-app notifications

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** done
- **Goal:** Users receive in-app notifications for core MVP events.
- **PRD:** [Notifications](../../prds/10-notifications.md)
- **TRD:** [Notifications TRD](../../trds/10-notifications.md)
- **Dependencies:** [WG-5-01](WG-5-01-accept-or-reject-an-invitation.md), [WG-7-02](WG-7-02-manage-project-members.md), [WG-8-01](WG-8-01-assign-tasks-and-update-status-priority-and-due-date.md), [WG-10-00](WG-10-00-comment-on-tasks.md)
- **Acceptance criteria:**
  - Notifications are created for task assignment, project membership, invitation receipt for existing users, and comments on assigned tasks.
  - Users are not notified of their own actions.
  - Users can list notifications, see unread count, mark one read, and mark all read.
  - Users can access only their own notifications.
- **Done definition:** Shared done definition, plus notification tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-11-01](./WG-11-01-show-a-list-view-with-filter-and-sort.md) | [Task index](../README.md) | Next: [WG-13-00](./WG-13-00-build-the-personal-dashboard.md)
