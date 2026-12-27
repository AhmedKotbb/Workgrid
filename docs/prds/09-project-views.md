# Project Views

## 1. Overview

Project views present the same project tasks in different layouts. MVP includes a Kanban board and a list view, plus basic filtering and sorting. Calendar view comes later.

Views do not create a second copy of tasks. They read and update the task records defined in [07-tasks.md](./07-tasks.md).

## 2. Goals

- Show project tasks on a Kanban board grouped by status. `MUST HAVE`
- Show project tasks in a list view. `MUST HAVE`
- Allow basic filtering and sorting. `MUST HAVE`
- Allow status changes from the board and list. `MUST HAVE`
- Show tasks on a calendar by due date. `SHOULD HAVE`
- Remember the last selected view per user and project. `NICE TO HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can open views for any project in the organization. |
| Admin | Can open views for any project in the organization. |
| Project member | Can open views for projects they belong to. |
| Member without project access | Cannot open that project's views. |

## 4. Functional Requirements

1. The system shall provide a Kanban board for a project. `MUST HAVE`
2. The system shall show Kanban columns for To Do, In Progress, In Review, and Done. `MUST HAVE`
3. The system shall allow authorized users to move a task to another status from the board. `MUST HAVE`
4. The system shall provide a list view of project tasks. `MUST HAVE`
5. The system shall allow filtering by status, priority, assignee, label, and due date. `MUST HAVE`
6. The system shall allow sorting by due date, priority, created date, and title. `MUST HAVE`
7. The system shall show task title, status, priority, assignee, due date, and labels in list view. `MUST HAVE`
8. The system shall apply the same project access rules to every view. `MUST HAVE`
9. The system shall hide subtasks from the default board and list, and show them on the parent task. `MUST HAVE`
10. The system shall provide a calendar view based on task due dates. `SHOULD HAVE`
11. The system shall allow search by task title. `SHOULD HAVE`
12. The system shall remember the user's last view for a project. `NICE TO HAVE`

## 5. Business Rules

1. Views are project-scoped and tenant-scoped.
2. A view shows only tasks from the selected project.
3. Default Kanban and list views show top-level tasks only.
4. Moving a card on the Kanban board updates the task status.
5. Status changes from a view follow the same task rules as [07-tasks.md](./07-tasks.md).
6. Archived projects can be viewed as read-only. Status cannot be changed until restore.
7. Filters combine with AND. Example: status = In Progress AND assignee = current user.
8. Default list sort is created date, newest first.
9. Tasks without a due date appear in list and board views, and appear in a "No due date" group in calendar view.
10. Calendar view uses the due date only. It does not use start date in MVP.
11. Filters do not change stored task data.
12. Empty filter results show an empty state, not an error.
13. Free and Pro plans use the same views. Plans do not hide view types.

## 6. User Stories

- As a project member, I want a Kanban board, so that I can see work by status.
- As a project member, I want to drag a task to another column, so that I can update status quickly.
- As a project member, I want a list view, so that I can scan many tasks at once.
- As a project member, I want to filter by assignee, so that I can see one person's work.
- As a project member, I want to sort by due date, so that urgent work is easy to find.
- As a project member, I want a calendar view, so that I can see deadlines by day.

## 7. Acceptance Criteria

1. **Kanban columns**
   - Given a project with tasks in different statuses
   - When a project member opens the board
   - Then tasks appear in the matching status columns.

2. **Move card**
   - Given a task in To Do
   - When a project member moves it to In Progress
   - Then the task status becomes In Progress.

3. **List view**
   - Given a project with tasks
   - When a project member opens list view
   - Then each top-level task is shown with title, status, priority, assignee, due date, and labels.

4. **Filter**
   - Given tasks with different assignees
   - When the user filters by one assignee
   - Then only that assignee's tasks are shown.

5. **Sort**
   - Given tasks with different due dates
   - When the user sorts by due date ascending
   - Then the earliest due dates appear first and tasks with no due date appear last.

6. **Access control**
   - Given a Member who cannot see the project
   - When they open the project board URL
   - Then the request is denied.

7. **Archived board**
   - Given an archived project
   - When a user opens the board
   - Then tasks are visible and status cannot be changed.

## 8. Data Requirements

Views use existing tenant-owned records:

- Project
- Task
- Label
- Project membership

**Optional user view preference** (tenant-owned, NICE TO HAVE)

- User identifier
- Project identifier
- Organization identifier
- Last view: `board`, `list`, `calendar`
- Last filters

No separate task copy is stored for a view.

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Get board tasks | Return project tasks grouped by status. |
| Get list tasks | Return project tasks with filter and sort options. |
| Update task status | Change status from board or list. |
| Get calendar tasks | Return tasks with due dates in a date range. SHOULD HAVE |
| Search tasks | Return tasks matching a title query. SHOULD HAVE |

Filter and sort can be query parameters on the list and board endpoints.

## 10. Security & Authorization

- View APIs require project access in the current organization.
- Filters cannot be used to read tasks from another project or organization.
- Status updates from a view use the same authorization as task updates.
- Archived projects reject status updates.

## 11. Out of Scope

- Custom board columns
- Saved shared filters
- Gantt view
- Timeline view
- Workload view
- Personal boards across projects, except the personal dashboard in [12-dashboard-and-analytics.md](./12-dashboard-and-analytics.md)

## 12. Dependencies

- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
