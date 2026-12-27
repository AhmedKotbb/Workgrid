# Tasks

## 1. Overview

Tasks are the main unit of work in a project. Project members can create and edit tasks, assign them to project members, and track status, priority, due dates, labels, and subtasks.

Task dependencies are out of MVP. Comments are defined in [08-comments-and-collaboration.md](./08-comments-and-collaboration.md). Views are defined in [09-project-views.md](./09-project-views.md).

## 2. Goals

- Allow project members to create, view, update, and complete tasks. `MUST HAVE`
- Assign tasks to project members. `MUST HAVE`
- Track status, priority, and due dates. `MUST HAVE`
- Support project labels. `MUST HAVE`
- Support subtasks. `MUST HAVE`
- Enforce tenant and project isolation. `MUST HAVE`
- Enforce Free plan task limits. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can view and manage tasks in any organization project. |
| Admin | Can view and manage tasks in any organization project. |
| Project member | Can create and edit tasks in that project. |
| Task creator | Can delete tasks they created, if they are still a project member. |
| Assignee | A project member assigned to the task. |
| Super Admin | No customer task management through organization APIs. |

## 4. Functional Requirements

1. The system shall allow a user who can access a project to create a task. `MUST HAVE`
2. The system shall require a task title. `MUST HAVE`
3. The system shall allow authorized users to update title, description, status, priority, due date, assignee, and labels. `MUST HAVE`
4. The system shall allow a task to be assigned to one project member. `MUST HAVE`
5. The system shall allow a task to be unassigned. `MUST HAVE`
6. The system shall support statuses To Do, In Progress, In Review, and Done. `MUST HAVE`
7. The system shall support priorities Low, Medium, High, and Urgent. `MUST HAVE`
8. The system shall allow an optional due date. `MUST HAVE`
9. The system shall allow Owner, Admin, and project members to create project labels. `MUST HAVE`
10. The system shall allow labels to be applied to tasks in the same project. `MUST HAVE`
11. The system shall allow authorized users to create, update, and complete subtasks. `MUST HAVE`
12. The system shall allow task deletion by the task creator, Owner, or Admin. `MUST HAVE`
13. The system shall list tasks for a project the user can access. `MUST HAVE`
14. The system shall reject task creation when the Free plan task limit is reached. `MUST HAVE`
15. The system shall prevent task changes on archived projects. `MUST HAVE`
16. The system shall support task dependencies. `NICE TO HAVE`
17. The system shall allow multiple assignees. `NICE TO HAVE`

## 5. Business Rules

1. Tasks are tenant-owned and belong to exactly one project and one organization.
2. Title is required and must be 1 to 200 characters.
3. Description is optional and limited to 5,000 characters.
4. Default status is `todo`.
5. Allowed statuses: `todo`, `in_progress`, `in_review`, `done`.
6. Default priority is `medium`.
7. Allowed priorities: `low`, `medium`, `high`, `urgent`.
8. A task may have zero or one assignee in MVP.
9. The assignee must be a member of the same project.
10. Owner and Admin can be assigned only if they are project members. Organization role alone does not make them assignable.
11. Labels belong to one project. A label cannot be used on a task in another project.
12. Label name is required, unique within the project, and 1 to 40 characters.
13. A task can have multiple labels.
14. A subtask belongs to one parent task in the same project.
15. Subtasks cannot have their own subtasks in MVP.
16. A parent task can be marked Done even if subtasks are open. The UI should show remaining open subtasks.
17. Completing all subtasks does not automatically complete the parent in MVP.
18. Deleting a parent task deletes its subtasks.
19. Task deletion is allowed for the task creator, Owner, or Admin.
20. Other project members can edit a task but cannot delete it unless they created it.
21. Free plan allows 100 tasks per project. Subtasks count toward this limit.
22. If a Pro organization downgrades while a project is over 100 tasks, existing tasks remain and new task creation in that project is blocked.
23. Archived projects are read-only. Tasks cannot be created, edited, assigned, or deleted until the project is restored.
24. Removing a user from a project unassigns their tasks in that project.
25. Removing a user from the organization unassigns their tasks in that organization.
26. Task dependencies are not part of MVP.

## 6. User Stories

- As a project member, I want to create a task, so that work is visible to the team.
- As a project member, I want to assign a task to a teammate, so that ownership is clear.
- As an assignee, I want to update task status, so that others can see progress.
- As a project member, I want to add a due date, so that deadlines are visible.
- As a project member, I want to label tasks, so that related work is easy to group.
- As a project member, I want to break a task into subtasks, so that large work is easier to track.
- As a task creator, I want to delete a task I created, so that mistaken work can be removed.

## 7. Acceptance Criteria

1. **Create task**
   - Given a project member in an active project below the task limit
   - When they create a task with a title
   - Then the task is stored in that project with status To Do.

2. **Assign task**
   - Given a project member and another member of the same project
   - When they assign the task to that member
   - Then the assignee is saved.

3. **Assign outsider block**
   - Given an organization member who is not a project member
   - When a user tries to assign a task to them
   - Then the request is rejected.

4. **Status update**
   - Given a project member
   - When they change a task from To Do to In Progress
   - Then the new status is saved.

5. **Labels**
   - Given a label in Project A
   - When a user tries to apply it to a task in Project B
   - Then the request is rejected.

6. **Subtask**
   - Given a parent task
   - When a project member creates a subtask
   - Then the subtask is linked to the parent and the same project.

7. **Delete permission**
   - Given a project member who did not create the task and is not Owner or Admin
   - When they try to delete the task
   - Then the request is denied.

8. **Free task limit**
   - Given a Free project with 100 tasks
   - When a user tries to create another task or subtask
   - Then creation is blocked.

9. **Archived project**
   - Given an archived project
   - When a user tries to edit a task
   - Then the request is rejected.

## 8. Data Requirements

**Task** (tenant-owned)

- Unique identifier
- Organization identifier
- Project identifier
- Parent task identifier, empty for top-level tasks
- Title
- Description
- Status
- Priority
- Due date
- Assignee user identifier
- Created by user identifier
- Created timestamp
- Updated timestamp
- Completed timestamp

**Label** (tenant-owned)

- Unique identifier
- Organization identifier
- Project identifier
- Name
- Color
- Created timestamp

**Task label** (tenant-owned)

- Task identifier
- Label identifier
- Organization identifier

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Create task | Create a task or subtask in a project. |
| List project tasks | Return tasks for a project. |
| Get task | Return task details, labels, and subtasks. |
| Update task | Update task fields, including status, assignee, and due date. |
| Delete task | Delete a task and its subtasks. |
| Assign task | Set or clear the assignee. |
| Create label | Create a project label. |
| List labels | Return labels for a project. |
| Update label | Rename or recolor a label. |
| Delete label | Delete a label and remove it from tasks. |
| Add task label | Apply a project label to a task. |
| Remove task label | Remove a label from a task. |
| List subtasks | Return subtasks of a parent task. |

## 10. Security & Authorization

- Task APIs require authentication, organization membership, and project access.
- Members can access tasks only in projects they belong to.
- Owner and Admin can access tasks in any project in the organization.
- Assignee, label, parent task, and project must belong to the same organization and project.
- Cross-tenant task identifiers return not found.
- Delete checks follow the task deletion rule in this document.

## 11. Out of Scope

- Task dependencies
- Multiple assignees
- Recurring tasks
- Time tracking
- Custom statuses
- Checklists separate from subtasks
- Moving a task to another project

## 12. Dependencies

- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
- Comments: [08-comments-and-collaboration.md](./08-comments-and-collaboration.md)
- Views: [09-project-views.md](./09-project-views.md)
- Assignment notifications: [10-notifications.md](./10-notifications.md)
