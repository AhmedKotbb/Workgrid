# Workgrid Implementation Tasks

Each task is a separate Markdown file so it can be implemented on its own.

## How to use these tasks

1. Open the next `todo` task in order.
2. Confirm its dependencies are `done`.
3. Implement only that task.
4. Check its acceptance criteria.
5. Set its status to `done`.

Start with [WG-1-00](./mvp/WG-1-00-initialize-the-monorepo.md).

## Task IDs

IDs use `WG-<group>-<task>`:

- `WG` means Workgrid
- the first number is the feature group
- the second number is the task inside that group, starting at `00`

Example: `WG-1-00` is the first Foundation task, `WG-1-01` is the second Foundation task, and `WG-2-00` is the first Authentication task.

## Scope

- `mvp/` contains MUST HAVE work.
- `later/` contains SHOULD HAVE and NICE TO HAVE work.
- Finish MVP before starting later tasks.

## Shared Done Definition

A task is done only when:

- Behavior matches the linked PRD
- Technical design matches the linked TRD
- Backend uses router → service class → repository class → Prisma
- Inputs are validated with Zod
- Tenant tasks enforce organization isolation
- The UI covers the happy path and the main error path
- Relevant unit or integration tests pass
- No secrets are committed

## Status

Use one of: `todo`, `in_progress`, `done`.

## MVP Tasks

### Foundation

- [WG-1-00 Initialize the monorepo](./mvp/WG-1-00-initialize-the-monorepo.md)
- [WG-1-01 Start local PostgreSQL and Mailpit](./mvp/WG-1-01-start-local-postgresql-and-mailpit.md)
- [WG-1-02 Create the API skeleton](./mvp/WG-1-02-create-the-api-skeleton.md)
- [WG-1-03 Create the Prisma foundation and seed plans](./mvp/WG-1-03-create-the-prisma-foundation-and-seed-plans.md)
- [WG-1-04 Create the web app skeleton](./mvp/WG-1-04-create-the-web-app-skeleton.md)
- [WG-1-05 Add the API test harness](./mvp/WG-1-05-add-the-api-test-harness.md)

### Authentication

- [WG-2-00 Register a user and start a session](./mvp/WG-2-00-register-a-user-and-start-a-session.md)
- [WG-2-01 Log in, restore session, and log out](./mvp/WG-2-01-log-in-restore-session-and-log-out.md)
- [WG-2-02 Verify email](./mvp/WG-2-02-verify-email.md)
- [WG-2-03 Reset a forgotten password](./mvp/WG-2-03-reset-a-forgotten-password.md)
- [WG-2-04 View and update profile](./mvp/WG-2-04-view-and-update-profile.md)

### Organizations

- [WG-3-00 Create an organization](./mvp/WG-3-00-create-an-organization.md)
- [WG-3-01 List and switch organizations](./mvp/WG-3-01-list-and-switch-organizations.md)
- [WG-3-02 View and update organization settings](./mvp/WG-3-02-view-and-update-organization-settings.md)
- [WG-3-03 Manage organization members](./mvp/WG-3-03-manage-organization-members.md)
- [WG-3-04 Leave an organization](./mvp/WG-3-04-leave-an-organization.md)
- [WG-3-05 Transfer ownership and soft-delete an organization](./mvp/WG-3-05-transfer-ownership-and-soft-delete-an-organization.md)

### RBAC

- [WG-4-00 Enforce organization and platform authorization](./mvp/WG-4-00-enforce-organization-and-platform-authorization.md)

### Invitations

- [WG-5-00 Invite a member by email](./mvp/WG-5-00-invite-a-member-by-email.md)
- [WG-5-01 Accept or reject an invitation](./mvp/WG-5-01-accept-or-reject-an-invitation.md)
- [WG-5-02 Expire, resend, and revoke invitations](./mvp/WG-5-02-expire-resend-and-revoke-invitations.md)

### Free Plan Limits

- [WG-6-00 Enforce Free plan usage limits](./mvp/WG-6-00-enforce-free-plan-usage-limits.md)

### Projects

- [WG-7-00 Create and list projects](./mvp/WG-7-00-create-and-list-projects.md)
- [WG-7-01 Update project details](./mvp/WG-7-01-update-project-details.md)
- [WG-7-02 Manage project members](./mvp/WG-7-02-manage-project-members.md)
- [WG-7-03 Archive, restore, and delete projects](./mvp/WG-7-03-archive-restore-and-delete-projects.md)

### Tasks

- [WG-8-00 Create, view, and edit tasks](./mvp/WG-8-00-create-view-and-edit-tasks.md)
- [WG-8-01 Assign tasks and update status, priority, and due date](./mvp/WG-8-01-assign-tasks-and-update-status-priority-and-due-date.md)
- [WG-8-02 Manage project labels](./mvp/WG-8-02-manage-project-labels.md)
- [WG-8-03 Manage subtasks](./mvp/WG-8-03-manage-subtasks.md)
- [WG-8-04 Delete tasks](./mvp/WG-8-04-delete-tasks.md)

### Teams

- [WG-9-00 Create and manage teams](./mvp/WG-9-00-create-and-manage-teams.md)
- [WG-9-01 Assign teams to projects](./mvp/WG-9-01-assign-teams-to-projects.md)

### Comments

- [WG-10-00 Comment on tasks](./mvp/WG-10-00-comment-on-tasks.md)

### Project Views

- [WG-11-00 Show a Kanban board](./mvp/WG-11-00-show-a-kanban-board.md)
- [WG-11-01 Show a list view with filter and sort](./mvp/WG-11-01-show-a-list-view-with-filter-and-sort.md)

### Notifications

- [WG-12-00 Deliver in-app notifications](./mvp/WG-12-00-deliver-in-app-notifications.md)

### Dashboards

- [WG-13-00 Build the personal dashboard](./mvp/WG-13-00-build-the-personal-dashboard.md)
- [WG-13-01 Build the organization dashboard](./mvp/WG-13-01-build-the-organization-dashboard.md)

### Super Admin

- [WG-14-00 Seed and protect Super Admin](./mvp/WG-14-00-seed-and-protect-super-admin.md)
- [WG-14-01 Manage organizations as Super Admin](./mvp/WG-14-01-manage-organizations-as-super-admin.md)
- [WG-14-02 Manage users as Super Admin](./mvp/WG-14-02-manage-users-as-super-admin.md)

## Later Tasks

- [WG-15-00 Change email and re-verify](./later/WG-15-00-change-email-and-re-verify.md)
- [WG-15-01 Log out of all sessions](./later/WG-15-01-log-out-of-all-sessions.md)
- [WG-15-02 Add an optional profile avatar](./later/WG-15-02-add-an-optional-profile-avatar.md)
- [WG-16-00 Add organization description](./later/WG-16-00-add-organization-description.md)
- [WG-16-01 Upload an organization logo](./later/WG-16-01-upload-an-organization-logo.md)
- [WG-17-00 Notify Owner and Admin when an invitation is answered](./later/WG-17-00-notify-owner-and-admin-when-an-invitation-is-answered.md)
- [WG-18-00 Sync new team members to assigned projects](./later/WG-18-00-sync-new-team-members-to-assigned-projects.md)
- [WG-19-00 Add project start date and list filters](./later/WG-19-00-add-project-start-date-and-list-filters.md)
- [WG-20-00 Add threaded comment replies](./later/WG-20-00-add-threaded-comment-replies.md)
- [WG-20-01 Mention project members in comments](./later/WG-20-01-mention-project-members-in-comments.md)
- [WG-20-02 Attach files to comments](./later/WG-20-02-attach-files-to-comments.md)
- [WG-20-03 Add comment reactions](./later/WG-20-03-add-comment-reactions.md)
- [WG-21-00 Add calendar view](./later/WG-21-00-add-calendar-view.md)
- [WG-21-01 Search tasks by title](./later/WG-21-01-search-tasks-by-title.md)
- [WG-21-02 Remember the last project view](./later/WG-21-02-remember-the-last-project-view.md)
- [WG-22-00 Send email notifications](./later/WG-22-00-send-email-notifications.md)
- [WG-22-01 Add notification preferences](./later/WG-22-01-add-notification-preferences.md)
- [WG-22-02 Send task reminders](./later/WG-22-02-send-task-reminders.md)
- [WG-22-03 Group repeated comment notifications](./later/WG-22-03-group-repeated-comment-notifications.md)
- [WG-23-00 Record project and task activity](./later/WG-23-00-record-project-and-task-activity.md)
- [WG-23-01 Record organization audit logs](./later/WG-23-01-record-organization-audit-logs.md)
- [WG-23-02 Export audit logs](./later/WG-23-02-export-audit-logs.md)
- [WG-24-00 Show project statistics](./later/WG-24-00-show-project-statistics.md)
- [WG-24-01 Show task completion metrics](./later/WG-24-01-show-task-completion-metrics.md)
- [WG-24-02 Add completion trend charts](./later/WG-24-02-add-completion-trend-charts.md)
- [WG-25-00 Simulate upgrade and downgrade](./later/WG-25-00-simulate-upgrade-and-downgrade.md)
- [WG-25-01 Show billing history](./later/WG-25-01-show-billing-history.md)
- [WG-25-02 Integrate a real payment provider](./later/WG-25-02-integrate-a-real-payment-provider.md)
- [WG-26-00 Manage plans as Super Admin](./later/WG-26-00-manage-plans-as-super-admin.md)
- [WG-26-01 Show platform statistics](./later/WG-26-01-show-platform-statistics.md)
- [WG-26-02 Deactivate a user account](./later/WG-26-02-deactivate-a-user-account.md)
- [WG-26-03 Record Super Admin platform audit history](./later/WG-26-03-record-super-admin-platform-audit-history.md)
- [WG-27-00 Add task dependencies](./later/WG-27-00-add-task-dependencies.md)
- [WG-27-01 Allow multiple task assignees](./later/WG-27-01-allow-multiple-task-assignees.md)

## MVP Exit Criteria

MVP is complete when:

- A verified user can create an organization, invite members, and switch organizations.
- Members can manage projects and tasks they can access.
- Kanban and list views work.
- In-app notifications and basic dashboards work.
- Free limits are enforced.
- Super Admin can manage organizations and users.
- Tenant isolation and RBAC tests pass.
