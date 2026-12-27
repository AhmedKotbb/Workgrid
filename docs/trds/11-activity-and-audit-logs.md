# Activity and Audit Logs Technical Design

## 1. Purpose

Implement project activity, task activity, and organization audit logs as defined in [PRD 11](../prds/11-activity-and-audit-logs.md). This module is SHOULD HAVE and can follow MVP.

## 2. Related Documents

- [PRD 11 Activity & Audit](../prds/11-activity-and-audit-logs.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [Data Model](./data-model.md)

## 3. Scope

SHOULD HAVE:

- Record project and task activity
- Show project and task activity feeds
- Record organization audit events
- Owner/Admin audit log list and filters

NICE TO HAVE:

- Export audit logs

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `ActivityService` | Write and list project/task activity |
| `AuditService` | Write and list organization audit logs |
| `ActivityRepository` | Activity persistence |
| `AuditRepository` | Audit persistence |

Feature services write activity after successful changes. Writes are append-only.

### 4.2 Activity events

- Project created, updated, archived, restored, deleted
- Project member added or removed
- Task created, updated, assigned, status changed, deleted
- Comment added or deleted

### 4.3 Audit events

- Member invited, role changed, removed
- Settings updated
- Ownership transferred
- Organization deleted
- Plan changed
- Super Admin suspend or restore

### 4.4 Actor snapshot

Store `actorUserId` and `actorName` at write time so history remains readable after a member leaves.

## 5. Data Model

Uses `ActivityRecord` and `AuditLog` from [data-model.md](./data-model.md).

Indexes:

- (`projectId`, `createdAt`)
- (`taskId`, `createdAt`)
- (`organizationId`, `createdAt`)

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `activity.listByProject` | Project access | Project activity feed |
| `activity.listByTask` | Project access | Task activity feed |
| `audit.list` | Owner or Admin | Organization audit logs |

All procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Activity reads follow project access.
- Audit reads require Owner or Admin.
- Members cannot read audit logs.
- Records are tenant-scoped and append-only.

## 8. Frontend Design

- Activity feed on project page and task detail
- Audit log page under organization settings for Owner/Admin
- Filters for actor, action, and date on audit logs

## 9. Validation Rules

- Optional filters: actor, action, date range
- Pagination default 20

## 10. Errors

| Case | Code |
| --- | --- |
| Member opens audit logs | `FORBIDDEN` |
| Hidden project activity | `NOT_FOUND` |

## 11. Testing

- Status change writes task activity
- Member cannot list audit logs
- Admin sees only current organization audit logs
- Activity remains after actor leaves, with name snapshot

## 12. Out of Scope

- Field-level diffs for every change
- External tamper-proof log storage
- Export in the first activity release

## 13. Dependencies

- Organizations, projects, tasks, comments, billing, Super Admin
- Implement after MVP core flows
