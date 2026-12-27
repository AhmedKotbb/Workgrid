# Project Views Technical Design

## 1. Purpose

Implement Kanban board, list view, filtering, and sorting as defined in [PRD 09](../prds/09-project-views.md). Calendar view comes later.

## 2. Related Documents

- [PRD 09 Project Views](../prds/09-project-views.md)
- [TRD 06 Projects](./06-projects.md)
- [TRD 07 Tasks](./07-tasks.md)

## 3. Scope

MVP:

- Kanban board with four status columns
- Drag and drop status changes with dnd-kit
- Status dropdown fallback
- List view
- Filter and sort
- Top-level tasks only in default views

Later:

- Calendar view
- Title search
- Remember last view

## 4. Backend Design

Views reuse task APIs. No separate task copies.

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `TaskService` | List tasks with filter and sort; update status |
| `TaskRepository` | Query tasks by project, status, assignee, label, due date |

### 4.2 List query

`task.listByProject` accepts:

- `status`
- `priority`
- `assigneeUserId`
- `labelId`
- `dueDateFrom`, `dueDateTo`
- `sortBy`: `dueDate`, `priority`, `createdAt`, `title`
- `sortDir`: `asc`, `desc`

Default sort: `createdAt desc`.

Filters combine with AND. Query always includes `organizationId`, `projectId`, and `parentTaskId = null`.

### 4.3 Status update

Board drag and list dropdown both call `task.update` or a dedicated `task.updateStatus`. Archived projects reject the write.

## 5. Data Model

No new tables for MVP views.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `task.listByProject` | Project access | Board and list data |
| `task.updateStatus` | Project access | Change status from a view |

`task.listByProject` can return a flat list. The board groups by status on the client, or the API can return grouped columns. Either is acceptable if filters stay server-side.

## 7. Authorization and Tenancy

- View access equals project access.
- Filters cannot read another project or organization.
- Archived projects are read-only.

## 8. Frontend Design

Project page:

- View switcher: Board | List
- Board columns: To Do, In Progress, In Review, Done
- dnd-kit for moving cards between columns
- Status dropdown on each card or row
- Filter bar and sort control
- Empty state when filters match nothing

Subtasks appear on task detail, not as default board cards.

## 9. Validation Rules

- Filter enums must match glossary values
- Sort fields limited to the allowed list
- `projectId` required

## 10. Errors

| Case | Code |
| --- | --- |
| Hidden project | `NOT_FOUND` |
| Invalid filter | `BAD_REQUEST` |
| Status change on archived project | `BAD_REQUEST` |

## 11. Testing

- Board list returns only current project top-level tasks
- Status update from board persists
- Filter by assignee returns only that assignee
- Member without project access cannot load the board
- Archived board rejects status changes

## 12. Out of Scope for MVP

- Calendar
- Custom columns
- Saved shared filters
- Gantt or timeline

## 13. Dependencies

- Projects and tasks
- dnd-kit on the frontend
