# Workgrid PRDs

This folder contains the product requirements for Workgrid, a multi-tenant project management SaaS.

Read these documents first:

1. [Product Overview](./product-overview.md)
2. [Glossary](./glossary.md)

Then implement feature PRDs in the order below.

## Feature Documents

| Order | Document | Purpose | MVP focus |
| --- | --- | --- | --- |
| 01 | [Authentication & Identity](./01-authentication.md) | Accounts, verification, sessions, and profile | MUST HAVE |
| 02 | [Organizations](./02-organizations.md) | Tenants, settings, switching, and membership | MUST HAVE |
| 03 | [Organization Invitations](./03-organization-invitations.md) | Invite, accept, expire, resend, and revoke | MUST HAVE |
| 04 | [Role-Based Access Control](./04-role-based-access-control.md) | Organization roles and authorization rules | MUST HAVE |
| 05 | [Teams](./05-teams.md) | Optional groups of members assigned to projects | MUST HAVE |
| 06 | [Projects](./06-projects.md) | Project lifecycle, members, status, and deadlines | MUST HAVE |
| 07 | [Tasks](./07-tasks.md) | Task lifecycle, assignment, labels, and subtasks | MUST HAVE |
| 08 | [Comments & Collaboration](./08-comments-and-collaboration.md) | Task comments and later collaboration features | Comments MUST HAVE |
| 09 | [Project Views](./09-project-views.md) | Kanban, list, calendar, filtering, and sorting | Kanban and list MUST HAVE |
| 10 | [Notifications](./10-notifications.md) | In-app and email notifications, preferences, reminders | In-app MUST HAVE |
| 11 | [Activity & Audit Logs](./11-activity-and-audit-logs.md) | Project activity, task activity, and org audit logs | SHOULD HAVE |
| 12 | [Dashboard & Analytics](./12-dashboard-and-analytics.md) | Personal dashboard, org dashboard, and metrics | Basic dashboards MUST HAVE |
| 13 | [Subscriptions & Billing](./13-subscriptions-and-billing.md) | Plans, limits, simulated upgrade and downgrade | Free limits MUST HAVE |
| 14 | [Super Admin](./14-super-admin.md) | Platform management of orgs, users, and plans | Org and user management MUST HAVE |

## Dependency Map

```text
01 Authentication
 └── 02 Organizations
      ├── 03 Invitations
      ├── 04 RBAC
      │    ├── 05 Teams
      │    └── 06 Projects
      │         ├── 07 Tasks
      │         │    ├── 08 Comments
      │         │    ├── 09 Project Views
      │         │    ├── 10 Notifications
      │         │    └── 11 Activity
      │         └── 12 Dashboard
      └── 13 Subscriptions
           └── 14 Super Admin
```

## Dependency Table

| PRD | Depends on |
| --- | --- |
| 01 Authentication | None |
| 02 Organizations | 01 Authentication |
| 03 Invitations | 01 Authentication, 02 Organizations, 04 RBAC, 13 Subscriptions |
| 04 RBAC | 01 Authentication, 02 Organizations |
| 05 Teams | 02 Organizations, 04 RBAC |
| 06 Projects | 02 Organizations, 04 RBAC, 05 Teams, 13 Subscriptions |
| 07 Tasks | 06 Projects, 04 RBAC, 13 Subscriptions |
| 08 Comments | 07 Tasks, 04 RBAC |
| 09 Project Views | 06 Projects, 07 Tasks |
| 10 Notifications | 01 Authentication, 03 Invitations, 07 Tasks, 08 Comments |
| 11 Activity & Audit | 02 Organizations, 06 Projects, 07 Tasks, 04 RBAC |
| 12 Dashboard | 06 Projects, 07 Tasks, 04 RBAC |
| 13 Subscriptions | 02 Organizations, 04 RBAC |
| 14 Super Admin | 01 Authentication, 02 Organizations, 13 Subscriptions |

## Shared Rules

- Tenant-owned resources always belong to one organization.
- Organization roles and Super Admin permissions stay separate.
- Requirements marked `MUST HAVE` are MVP.
- Later documents should reference earlier documents instead of restating their rules.
- Terminology must match [glossary.md](./glossary.md).

Implementation tasks live in [docs/tasks](../tasks/README.md).

## Suggested Implementation Sequence

1. Authentication and sessions
2. Organizations, membership, and current-organization switching
3. RBAC checks
4. Invitations
5. Free plan limits
6. Projects and project membership
7. Tasks, labels, and subtasks
8. Teams
9. Comments
10. Kanban and list views
11. In-app notifications
12. Basic dashboards
13. Super Admin organization and user management
14. SHOULD HAVE and NICE TO HAVE features
