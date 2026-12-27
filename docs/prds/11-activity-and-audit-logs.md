# Activity & Audit Logs

## 1. Overview

Activity and audit logs record important events. Project and task activity help members understand what changed in the work. Organization audit logs help Owner and Admin review sensitive administrative actions.

This module is SHOULD HAVE. MVP can ship without it, but the events listed here should be designed so they can be added without changing core task and project behavior.

## 2. Goals

- Record project activity. `SHOULD HAVE`
- Record task activity. `SHOULD HAVE`
- Show activity to users who can access the related project. `SHOULD HAVE`
- Record organization audit logs for administrative actions. `SHOULD HAVE`
- Allow Owner and Admin to view organization audit logs. `SHOULD HAVE`
- Keep activity and audit data tenant-isolated. `SHOULD HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can view project activity, task activity, and organization audit logs. |
| Admin | Can view project activity, task activity, and organization audit logs. |
| Project member | Can view activity for projects they belong to. Cannot view organization audit logs. |
| Member | Cannot view audit logs. |
| Super Admin | Can view organization audit logs from the platform area when investigating a tenant. |

## 4. Functional Requirements

1. The system shall record project created, updated, archived, restored, and deleted events. `SHOULD HAVE`
2. The system shall record project member added and removed events. `SHOULD HAVE`
3. The system shall record task created, updated, assigned, status changed, and deleted events. `SHOULD HAVE`
4. The system shall record comment added and deleted events. `SHOULD HAVE`
5. The system shall show a project activity feed. `SHOULD HAVE`
6. The system shall show a task activity feed. `SHOULD HAVE`
7. The system shall record organization audit events for member, invitation, role, settings, billing, ownership, and deletion actions. `SHOULD HAVE`
8. The system shall allow Owner and Admin to list organization audit logs. `SHOULD HAVE`
9. The system shall allow filtering audit logs by actor, action, and date. `SHOULD HAVE`
10. The system shall retain activity and audit records after the actor leaves the organization. `SHOULD HAVE`
11. The system shall export audit logs. `NICE TO HAVE`

## 5. Business Rules

1. Activity and audit records are tenant-owned.
2. Activity records store actor, action, target, timestamp, and organization identifier.
3. Project members can read activity for projects they can access.
4. Members cannot read organization audit logs.
5. Audit logs are append-only. Users cannot edit or delete them.
6. If the actor is later removed, the log keeps the actor identifier and the name captured at event time.
7. Permanent project deletion removes project and task activity for that project. Organization audit logs keep a record that the project was deleted.
8. Soft-deleted organizations keep audit logs for Super Admin restore and investigation.
9. Activity feeds are newest first.
10. Self-service profile changes are not organization audit events.
11. Login events are not organization audit events.
12. Super Admin suspend and restore actions are platform events and also appear in the organization audit log.

## 6. User Stories

- As a project member, I want to see project activity, so that I know what changed.
- As an assignee, I want to see task activity, so that I can follow status and assignment changes.
- As an Admin, I want an organization audit log, so that I can review invitations, role changes, and deletions.
- As an Owner, I want audit records to remain after a member leaves, so that history stays complete.

## 7. Acceptance Criteria

1. **Task status activity**
   - Given activity logging is enabled
   - When a project member changes a task from To Do to Done
   - Then the task activity feed shows the status change, actor, and time.

2. **Project member activity**
   - Given activity logging is enabled
   - When a project creator adds a member
   - Then the project activity feed shows the member addition.

3. **Member cannot view audit log**
   - Given a Member
   - When they request organization audit logs
   - Then the request is denied.

4. **Admin can view audit log**
   - Given an Admin
   - When they open organization audit logs
   - Then administrative events for the current organization are returned.

5. **Tenant isolation**
   - Given an Admin in Organization A
   - When they request audit logs
   - Then events from Organization B are not returned.

6. **Actor left**
   - Given a member who performed an action and later left the organization
   - When an Admin views the audit log
   - Then the event is still visible with the original actor name.

## 8. Data Requirements

**Activity record** (tenant-owned)

- Unique identifier
- Organization identifier
- Project identifier
- Task identifier, empty for project-only events
- Actor user identifier
- Actor name snapshot
- Action
- Metadata
- Created timestamp

**Audit log** (tenant-owned)

- Unique identifier
- Organization identifier
- Actor user identifier
- Actor name snapshot
- Action
- Target type
- Target identifier
- Metadata
- Created timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| List project activity | Return activity for one project. |
| List task activity | Return activity for one task. |
| List organization audit logs | Return administrative events for the current organization. |

Activity and audit writes are internal. Feature modules record events after successful changes.

## 10. Security & Authorization

- Activity reads require project access.
- Audit log reads require Owner or Admin.
- Records from another organization must not be returned.
- Audit logs cannot be updated or deleted through organization APIs.
- Super Admin access to tenant audit logs uses platform permissions.

## 11. Out of Scope

- Full field-level diffs for every change
- User-facing export in MVP
- Tamper-proof external log storage
- Activity for Super Admin platform browsing of every customer task

## 12. Dependencies

- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- [08-comments-and-collaboration.md](./08-comments-and-collaboration.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
- [14-super-admin.md](./14-super-admin.md)
