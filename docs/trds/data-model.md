# Data Model

## 1. Purpose

This document defines the PostgreSQL data model for Workgrid. Prisma is the ORM. Feature TRDs may add fields, but they must keep these entities, keys, and tenant rules.

## 2. Design Rules

1. Primary keys are UUIDs.
2. Tenant-owned tables include `organizationId`.
3. Platform tables do not belong to an organization.
4. Emails are stored lowercase.
5. Tokens are stored as hashes.
6. Mutable tables include `createdAt` and `updatedAt`.
7. Status and role values match `docs/prds/glossary.md`.

## 3. Platform Entities

### User

- `id`
- `name`
- `email` unique
- `passwordHash`
- `emailVerifiedAt`
- `isSuperAdmin`
- `isActive`
- `createdAt`
- `updatedAt`

### Session

- `id`
- `userId`
- `tokenHash` unique
- `expiresAt`
- `lastUsedAt`
- `createdAt`

### EmailVerificationToken

- `id`
- `userId`
- `tokenHash` unique
- `expiresAt`
- `usedAt`
- `createdAt`

### PasswordResetToken

- `id`
- `userId`
- `tokenHash` unique
- `expiresAt`
- `usedAt`
- `createdAt`

### Plan

- `id`
- `code` unique: `free`, `pro`
- `name`
- `memberLimit` nullable
- `projectLimit` nullable
- `tasksPerProjectLimit` nullable
- `isActive`

## 4. Tenant Entities

### Organization

- `id`
- `name`
- `slug` unique
- `description`
- `status`: `active`, `suspended`, `deleted`
- `ownerUserId`
- `planId`
- `deletedAt`
- `createdAt`
- `updatedAt`

### OrganizationMember

- `id`
- `organizationId`
- `userId`
- `role`: `owner`, `admin`, `member`
- `createdAt`
- Unique: (`organizationId`, `userId`)

### OrganizationInvitation

- `id`
- `organizationId`
- `email`
- `role`: `admin`, `member`
- `status`: `pending`, `accepted`, `rejected`, `expired`, `revoked`
- `tokenHash` unique
- `invitedByUserId`
- `expiresAt`
- `respondedAt`
- `lastSentAt`
- `createdAt`
- `updatedAt`

### Team

- `id`
- `organizationId`
- `name`
- `description`
- `createdAt`
- `updatedAt`
- Unique: (`organizationId`, `name`)

### TeamMember

- `id`
- `organizationId`
- `teamId`
- `userId`
- `createdAt`
- Unique: (`teamId`, `userId`)

### Project

- `id`
- `organizationId`
- `name`
- `description`
- `status`: `planning`, `active`, `on_hold`, `completed`
- `priority`: `low`, `medium`, `high`, `urgent`
- `startDate`
- `deadline`
- `isArchived`
- `archivedAt`
- `createdByUserId`
- `createdAt`
- `updatedAt`

### ProjectMember

- `id`
- `organizationId`
- `projectId`
- `userId`
- `createdAt`
- Unique: (`projectId`, `userId`)

### ProjectTeam

- `id`
- `organizationId`
- `projectId`
- `teamId`
- `createdAt`
- Unique: (`projectId`, `teamId`)

### Task

- `id`
- `organizationId`
- `projectId`
- `parentTaskId` nullable
- `title`
- `description`
- `status`: `todo`, `in_progress`, `in_review`, `done`
- `priority`: `low`, `medium`, `high`, `urgent`
- `dueDate`
- `assigneeUserId` nullable
- `createdByUserId`
- `completedAt`
- `createdAt`
- `updatedAt`

### Label

- `id`
- `organizationId`
- `projectId`
- `name`
- `color`
- `createdAt`
- `updatedAt`
- Unique: (`projectId`, `name`)

### TaskLabel

- `id`
- `organizationId`
- `taskId`
- `labelId`
- Unique: (`taskId`, `labelId`)

### Comment

- `id`
- `organizationId`
- `projectId`
- `taskId`
- `parentCommentId` nullable, used later for replies
- `authorUserId`
- `body`
- `createdAt`
- `updatedAt`

### Notification

- `id`
- `recipientUserId`
- `organizationId` nullable
- `type`
- `title`
- `body`
- `projectId` nullable
- `taskId` nullable
- `invitationId` nullable
- `isRead`
- `readAt`
- `createdAt`

### OrganizationSubscription

Plan is also stored on `Organization.planId` for simple reads. If both exist, they must stay in sync. MVP may keep plan only on `Organization` and usage as computed counts.

Recommended MVP approach:

- `Organization.planId` is the current plan
- Usage is counted from members, projects, and tasks
- `BillingHistory` is added when simulated billing is implemented

### BillingHistory

SHOULD HAVE

- `id`
- `organizationId`
- `actorUserId`
- `action`: `upgrade`, `downgrade`, `admin_change`
- `fromPlanId`
- `toPlanId`
- `createdAt`

### ActivityRecord

SHOULD HAVE

- `id`
- `organizationId`
- `projectId`
- `taskId` nullable
- `actorUserId`
- `actorName`
- `action`
- `metadata`
- `createdAt`

### AuditLog

SHOULD HAVE

- `id`
- `organizationId`
- `actorUserId`
- `actorName`
- `action`
- `targetType`
- `targetId`
- `metadata`
- `createdAt`

## 5. Relationships

```text
User 1---* Session
User 1---* OrganizationMember *---1 Organization
Organization 1---* OrganizationInvitation
Organization 1---* Team 1---* TeamMember
Organization 1---* Project 1---* ProjectMember
Project *---* Team through ProjectTeam
Project 1---* Task
Task 1---* Task (subtasks)
Project 1---* Label
Task *---* Label through TaskLabel
Task 1---* Comment
User 1---* Notification
Organization *---1 Plan
```

## 6. Indexes

Add indexes for:

- `Session.tokenHash`
- `Organization.slug`
- `OrganizationMember.userId`
- `OrganizationInvitation.email`
- `Project.organizationId`
- `ProjectMember.userId`
- `Task.projectId`
- `Task.assigneeUserId`
- `Task.parentTaskId`
- `Comment.taskId`
- `Notification.recipientUserId, isRead`

Every tenant table should be queryable by `organizationId`.

## 7. Delete and Cleanup Rules

| Action | Data effect |
| --- | --- |
| Logout | Delete current session |
| Password reset | Delete all sessions for the user |
| Remove or leave organization | Delete membership, team memberships, project memberships; unassign tasks |
| Unassign team from project | Delete `ProjectTeam`; keep project members |
| Delete team | Delete team members and project-team links; keep projects |
| Archive project | Set `isArchived`; keep tasks |
| Permanently delete project | Delete project members, teams links, tasks, labels, comments |
| Soft-delete organization | Set status `deleted`; keep rows |
| Delete parent task | Delete subtasks |

## 8. Seed Data

Seed must create:

- Free plan: 5 members, 3 projects, 100 tasks per project
- Pro plan: null limits
- Super Admin user from environment variables

## 9. Out of Scope

- Schema-per-tenant
- Database-per-tenant
- Attachment tables in MVP
- Reaction and mention tables in MVP
- Task dependency tables in MVP
