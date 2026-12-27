# Tasks Technical Design

## 1. Purpose

Implement tasks, assignment, status, priority, due dates, labels, and subtasks as defined in [PRD 07](../prds/07-tasks.md).

## 2. Related Documents

- [PRD 07 Tasks](../prds/07-tasks.md)
- [TRD 06 Projects](./06-projects.md)
- [TRD 09 Project Views](./09-project-views.md)
- [TRD 13 Billing](./13-subscriptions-and-billing.md)

## 3. Scope

MVP:

- Task CRUD
- Assignment to one project member
- Status, priority, due date
- Project labels
- Subtasks
- Free plan task limit

Later:

- Dependencies
- Multiple assignees

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `TaskService` | Task and subtask lifecycle, assignment |
| `LabelService` | Project labels and task labels |
| `TaskRepository` | Task persistence |
| `LabelRepository` | Label persistence |
| `UsageLimitService` | Tasks-per-project limit |
| `ProjectAccessService` | Project access and writable checks |

### 4.2 Create task

1. Require project access.
2. Require project not archived.
3. Count tasks and subtasks in the project against plan limit.
4. Create task with default `todo` and `medium`.
5. If `parentTaskId` is set, parent must be a top-level task in the same project.

### 4.3 Assignment

- Assignee must be a `ProjectMember`.
- Owner/Admin can be assigned only if they are project members.
- `assigneeUserId = null` unassigns the task.

### 4.4 Delete

Allowed for task creator, Owner, or Admin. Deleting a parent deletes subtasks.

### 4.5 Labels

Labels belong to one project. Applying a label requires the label and task to share `projectId` and `organizationId`.

## 5. Data Model

Uses `Task`, `Label`, and `TaskLabel`.

Indexes:

- `projectId`
- `assigneeUserId`
- `parentTaskId`

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `task.create` | Project access | Create task or subtask |
| `task.listByProject` | Project access | List tasks with filters |
| `task.get` | Project access | Get task, labels, subtasks |
| `task.update` | Project access | Update task fields |
| `task.delete` | Creator, Owner, or Admin | Delete task |
| `task.assign` | Project access | Set or clear assignee |
| `label.create` | Project access | Create project label |
| `label.list` | Project access | List project labels |
| `label.update` | Project access | Update label |
| `label.delete` | Project access | Delete label |
| `task.addLabel` | Project access | Apply label |
| `task.removeLabel` | Project access | Remove label |

All procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Task access follows project access.
- Cross-project label use is rejected.
- Archived projects reject writes.
- Cross-tenant task ids return not found.

## 8. Frontend Design

- Task create/edit dialog or page
- Task detail at `/orgs/:orgSlug/projects/:projectId/tasks/:taskId`
- Assignee picker limited to project members
- Label manager on project settings or task form
- Subtask list on task detail

Views are specified in TRD 09.

## 9. Validation Rules

- Title: 1 to 200 characters
- Description: optional, max 5,000 characters
- Status: `todo`, `in_progress`, `in_review`, `done`
- Priority: `low`, `medium`, `high`, `urgent`
- Label name: 1 to 40 characters, unique in project
- Subtasks cannot have children

## 10. Errors

| Case | Code |
| --- | --- |
| Task limit reached | `PRECONDITION_FAILED` |
| Assignee not a project member | `BAD_REQUEST` |
| Unauthorized delete | `FORBIDDEN` |
| Archived project write | `BAD_REQUEST` |

## 11. Testing

- Project member can create and edit tasks
- Assignment to non-project member fails
- Non-creator Member cannot delete another user's task
- Free project with 100 tasks cannot create another task or subtask
- Archived project rejects task updates

## 12. Out of Scope

- Dependencies
- Multiple assignees
- Recurring tasks
- Moving tasks across projects

## 13. Dependencies

- Projects, RBAC, billing
- Comments, views, notifications
