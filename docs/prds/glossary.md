# Workgrid Glossary

Use these terms consistently across all PRDs and implementation work.

## Identity and Access

| Term | Definition |
| --- | --- |
| **User** | A person with a Workgrid account. A user exists at platform level and can belong to many organizations. |
| **Verified user** | A user whose email address has been confirmed. Verification is required before creating or joining an organization. |
| **Session** | An authenticated login period. MVP sessions last 7 days and end when the user logs out of the current session. |
| **Profile** | The user's platform-level identity data, such as name and email. |
| **Super Admin** | A platform operator. Super Admin is not an organization role and does not grant membership in customer organizations. |
| **Platform permission** | A permission that applies to Workgrid itself, such as suspending an organization. Only Super Admin has platform permissions. |
| **Organization permission** | A permission that applies inside one organization, such as inviting a member or creating a project. |

## Tenancy

| Term | Definition |
| --- | --- |
| **Organization** | A tenant. Organizations own members, teams, projects, tasks, settings, and subscription state. |
| **Tenant** | Another name for an organization in isolation rules. Tenant-owned data must never leak across organizations. |
| **Tenant-owned resource** | Any record that belongs to exactly one organization and must be isolated by organization identifier. |
| **Current organization** | The organization the user is currently working in. Tenant-scoped screens and APIs use this context. |
| **Organization switching** | Changing the current organization to another organization the user belongs to. |
| **Membership** | A user's relationship to one organization, including role and status. |
| **Organization role** | The user's role in one organization: Owner, Admin, or Member. |
| **Owner** | The single organization role with full control, including billing, ownership transfer, and organization deletion. |
| **Admin** | An organization role that can manage members, invitations, teams, projects, and settings. Admin cannot transfer ownership, delete the organization, or manage billing. |
| **Member** | An organization role that can create projects and work on projects they belong to. |
| **Invitation** | An email offer to join an organization with a chosen role. Invitations expire after 7 days. |

## Work Management

| Term | Definition |
| --- | --- |
| **Team** | An optional named group of organization members. Teams are tenant-owned. |
| **Team membership** | The link between a team and an organization member. |
| **Project** | A tenant-owned container for tasks, members, labels, and project views. |
| **Project member** | A user who has been added to a project and can see and work on it. |
| **Project visibility** | Project members can see a project. Organization Owner and Admin can see every project in the organization. |
| **Project status** | Planning, Active, On Hold, or Completed. |
| **Project priority** | Low, Medium, High, or Urgent. |
| **Archive** | A reversible project state that hides the project from active work. Permanent deletion is allowed only after archive. |
| **Task** | A tenant-owned unit of work that belongs to exactly one project. |
| **Assignee** | A project member assigned to a task. A task may have one assignee in MVP. |
| **Task status** | To Do, In Progress, In Review, or Done. |
| **Task priority** | Low, Medium, High, or Urgent. |
| **Due date** | An optional date by which a task or project should be finished. |
| **Label** | A named tag that belongs to one project and can be applied to tasks in that project. |
| **Subtask** | A child task that belongs to a parent task in the same project. |
| **Task dependency** | A relationship that blocks one task until another task is done. Dependencies are out of MVP. |
| **Comment** | A text note on a task, written by a project member. |
| **Threaded reply** | A comment posted in response to another comment. |
| **Mention** | A reference to a project member inside a comment. |
| **Reaction** | An emoji response to a comment. |
| **Attachment** | A file uploaded to a comment. |

## Views, Notifications, and History

| Term | Definition |
| --- | --- |
| **Kanban board** | A project view that groups tasks into status columns. |
| **List view** | A project view that shows tasks as a sortable, filterable list. |
| **Calendar view** | A project view that places tasks on dates using due dates. |
| **In-app notification** | A notification stored in Workgrid and shown in the product UI. |
| **Email notification** | A notification sent to the user's email address. |
| **Notification preference** | A user setting that controls which notification types are delivered. |
| **Task reminder** | A notification sent because a task due date is approaching or overdue. |
| **Activity** | A project-level or task-level history of important work events. |
| **Audit log** | An organization-level record of sensitive administrative actions. |
| **Personal dashboard** | A user view of assigned tasks, upcoming due dates, and projects across the current organization. |
| **Organization dashboard** | An Owner or Admin view of organization-level project and task counts. |

## SaaS Management

| Term | Definition |
| --- | --- |
| **Plan** | A subscription package. Workgrid has Free and Pro. |
| **Free plan** | Default plan. Limits: 5 members, 3 projects, 100 tasks per project. |
| **Pro plan** | Paid plan with unlimited members, projects, and tasks. Payment is simulated. |
| **Usage limit** | A plan restriction on members, projects, or tasks. |
| **Simulated billing** | Plan changes recorded by Workgrid without a real payment provider. |
| **Billing history** | A list of simulated plan changes and billing events for an organization. |
| **Suspend** | A Super Admin action that blocks access to an organization without deleting its data. |
| **Soft delete** | Marking an organization as deleted so it is inaccessible, while keeping data so Super Admin can restore it. |
| **Restore** | A Super Admin action that returns a suspended or soft-deleted organization to active use. |

## Status Values

### Organization status

- `active`
- `suspended`
- `deleted`

### Invitation status

- `pending`
- `accepted`
- `rejected`
- `expired`
- `revoked`

### Project status

- `planning`
- `active`
- `on_hold`
- `completed`

### Task status

- `todo`
- `in_progress`
- `in_review`
- `done`

### Priority

Used by both projects and tasks:

- `low`
- `medium`
- `high`
- `urgent`
