# Workgrid Product Overview

## 1. Product Vision

Workgrid is a multi-tenant project management SaaS. Organizations use one shared platform to manage members, teams, projects, tasks, and collaboration, while each organization's data stays isolated.

A user account is global. The same person can belong to multiple organizations and hold a different role in each one.

This document set is written for a software engineering learning project. The product should be complete enough to teach real SaaS design, and small enough to implement without enterprise complexity.

## 2. Target Users

| User | Description |
| --- | --- |
| Individual contributor | Works on assigned projects and tasks, comments, and tracks personal work. |
| Organization Admin | Manages members, invitations, teams, projects, and organization settings. |
| Organization Owner | Controls the organization, including ownership transfer, billing, and deletion. |
| Super Admin | Operates the Workgrid platform: organizations, users, plans, and suspensions. |

## 3. Core Concepts

- **User**: A person with a Workgrid account. Users exist at platform level.
- **Organization**: A tenant. All tenant-owned resources belong to exactly one organization.
- **Membership**: The link between a user and an organization, including the user's organization role.
- **Current organization**: The organization context selected by the user. Tenant-scoped actions run in this context.
- **Team**: An optional group of organization members. Teams can be assigned to projects.
- **Project**: A tenant-owned workspace for related tasks. Access is limited to project members, except Organization Owners and Admins, who can see every project in the organization.
- **Task**: A unit of work inside a project. Tasks can have assignees, status, priority, due dates, labels, comments, and subtasks.
- **Role**: Organization roles are Owner, Admin, and Member. Super Admin is a platform role and is separate from organization roles.
- **Plan**: Free or Pro. Plans control usage limits for members, projects, and tasks.

See [glossary.md](./glossary.md) for full definitions.

## 4. Product Principles

1. **Tenant isolation first.** Every tenant-owned resource is scoped to one organization. Cross-tenant reads and writes are forbidden.
2. **One account, many organizations.** Identity is global. Authorization is organization-specific.
3. **Least privilege.** Members can do project work. Admins manage the organization. Owners control irreversible organization actions. Super Admins operate the platform.
4. **MVP before extras.** Build a working core first. Advanced collaboration, analytics, and paid billing come later.
5. **Consistent language.** Feature documents use the same terms, roles, statuses, and limits.

## 5. Confirmed Product Decisions

These decisions apply to every PRD:

| Topic | Decision |
| --- | --- |
| Authentication | Email and password only. |
| Email verification | Login is allowed before verification. Creating or joining an organization requires a verified email. |
| Organization roles | Owner, Admin, Member. |
| Organization creation | Any verified user can create an organization and becomes its Owner. |
| Ownership | One Owner per organization. Ownership can be transferred to an Admin or Member. |
| Leaving an organization | Admin and Member can leave. Owner must transfer ownership first. |
| Organization deletion | Only the Owner can delete. Deletion is a soft delete. Super Admin can restore it. |
| Invitations | Owner and Admin can invite. Invitations expire after 7 days. If the email has no account, the person registers, verifies email, then accepts. |
| Project visibility | Project members can see a project. Organization Owner and Admin can see all projects in the organization. |
| Project creation | Owner, Admin, and Member can create projects. The creator becomes a project member. |
| Project deletion | Archive first. Only Owner or Admin can permanently delete an archived project. |
| Teams | Optional. Projects can exist without teams. Owner and Admin manage teams. |
| Task assignment | Tasks can be assigned only to members of that project. |
| Task statuses | To Do, In Progress, In Review, Done. |
| Task labels | Labels belong to a project. |
| Subtasks | Included in MVP. |
| Task dependencies | Out of MVP. |
| Task editing | Any project member can create and edit tasks. |
| Task deletion | Allowed for the task creator, or for Organization Owner or Admin. |
| Sessions | Password minimum 8 characters. Sessions last 7 days. User can log out of the current session. |
| Plans | Free and Pro. Billing is simulated. No real payment provider. |
| Free limits | 5 members, 3 projects, 100 tasks per project. |
| Pro limits | Unlimited members, projects, and tasks. |
| Downgrade | Existing data is kept. New members, projects, or tasks are blocked until usage is within Free limits. |
| Super Admin | Platform-level role, separate from organization roles. The first Super Admin account is seeded. |
| Project settings | Owner, Admin, and the project creator can update a project and manage its members. Other project members can work on tasks. |
| Team assignment | Assigning a team to a project adds current team members as project members. Later team changes do not auto-sync in MVP. |
| Archived projects | Archived projects are read-only and still count toward the Free project limit. |
| Token expiry | Email verification tokens last 24 hours. Password reset tokens last 1 hour. |

## 6. MVP Scope

### MUST HAVE

- Registration, login, email verification, password reset, profile, and session management
- Organization create, settings, switching, membership, leave, ownership transfer, and soft delete
- Email invitations with accept, reject, expire, resend, and revoke
- Organization RBAC for Owner, Admin, and Member
- Teams, team membership, and assigning teams to projects
- Project create, update, archive, members, status, priority, and deadlines
- Tasks with assignment, status, priority, due dates, project labels, and subtasks
- Basic task comments
- Kanban board, list view, and basic filtering and sorting
- In-app notifications
- Personal dashboard and basic organization dashboard
- Free plan limits enforced by the platform
- Super Admin management of organizations and users, including suspend and restore

### SHOULD HAVE

- Threaded comment replies and mentions
- Comment attachments
- Calendar view
- Email notifications, notification preferences, and task reminders
- Project and task activity history
- Project statistics and task completion metrics
- Simulated Pro upgrade, downgrade, and billing history
- Super Admin plan management and platform statistics
- Organization audit logs

### NICE TO HAVE

- Comment reactions
- Task dependencies
- Advanced analytics
- Real payment provider integration

## 7. Tenant-Owned vs Platform-Level Resources

**Platform-level resources**

- User
- Session
- Super Admin
- Subscription plan definition
- Platform statistics

**Tenant-owned resources**

- Organization
- Organization membership
- Organization invitation
- Team
- Team membership
- Project
- Project membership
- Project-team assignment
- Task
- Subtask
- Label
- Comment
- Attachment
- Notification related to organization work
- Activity record
- Audit log
- Organization subscription and usage
- Billing history

Every tenant-owned resource must include an organization identifier and must be queried only inside that organization.

## 8. High-Level Module Map

```text
Authentication & Identity
        |
        v
Organizations & Membership ---- Invitations
        |
        v
Role-Based Access Control
        |
        +---- Teams
        |
        v
     Projects ---- Project Views
        |
        v
      Tasks ---- Comments & Collaboration
        |
        +---- Notifications
        +---- Activity & Audit
        +---- Dashboard & Analytics
        |
        v
Subscriptions & Billing
        |
        v
    Super Admin
```

## 9. Out of Product Scope

The following are outside this product:

- Social login
- Custom organization roles
- Public or guest project access
- Real-time chat
- Time tracking
- Native mobile apps
- Custom task statuses
- Real payment processing in the learning MVP

## 10. Document Index

Start with this overview and the [glossary](./glossary.md), then read the feature PRDs in numeric order. The [PRD README](./README.md) lists dependencies between documents.
