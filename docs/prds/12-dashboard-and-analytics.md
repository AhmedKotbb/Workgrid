# Dashboard & Analytics

## 1. Overview

Dashboards give users a summary of work. The personal dashboard shows the current user's tasks and projects in the current organization. The organization dashboard shows Owner and Admin a simple overview of organization work.

Project statistics and completion metrics are SHOULD HAVE. Advanced analytics are out of MVP.

## 2. Goals

- Provide a personal dashboard for the current organization. `MUST HAVE`
- Provide a basic organization dashboard for Owner and Admin. `MUST HAVE`
- Show project statistics. `SHOULD HAVE`
- Show task completion metrics. `SHOULD HAVE`
- Keep dashboard data tenant-scoped and permission-scoped. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Member | Can view their personal dashboard for the current organization. |
| Admin | Can view the personal dashboard and the organization dashboard. |
| Owner | Can view the personal dashboard and the organization dashboard. |
| Super Admin | Uses platform statistics in [14-super-admin.md](./14-super-admin.md), not customer dashboards. |

## 4. Functional Requirements

1. The system shall show the current user's assigned open tasks in the current organization. `MUST HAVE`
2. The system shall show the current user's overdue tasks. `MUST HAVE`
3. The system shall show the current user's upcoming due dates. `MUST HAVE`
4. The system shall show projects the current user can access. `MUST HAVE`
5. The system shall show Owner and Admin the count of projects by status. `MUST HAVE`
6. The system shall show Owner and Admin the count of tasks by status. `MUST HAVE`
7. The system shall show Owner and Admin the member count. `MUST HAVE`
8. The system shall prevent Members from opening the organization dashboard. `MUST HAVE`
9. The system shall show project statistics such as open tasks, completed tasks, and overdue tasks. `SHOULD HAVE`
10. The system shall show task completion metrics for a selected date range. `SHOULD HAVE`
11. The system shall show personal completed-task counts. `SHOULD HAVE`
12. The system shall show charts for completion trends. `NICE TO HAVE`

## 5. Business Rules

1. Dashboard data is limited to the current organization.
2. Personal dashboard task lists include only tasks assigned to the current user.
3. Personal dashboard project lists follow project visibility rules.
4. Open tasks are tasks whose status is not Done.
5. Overdue tasks are open tasks with a due date before today.
6. Upcoming due dates are open tasks due in the next 7 days.
7. Archived projects are excluded from default dashboard counts.
8. Organization dashboard counts include all projects and tasks in the organization, including projects the Admin is not a member of.
9. Member cannot see organization-wide counts.
10. Completion metrics count tasks moved to Done.
11. Subtasks are included in task counts.
12. Dashboard numbers must match the underlying project and task records.
13. Suspended or deleted organizations do not show dashboards to members.

## 6. User Stories

- As a Member, I want a personal dashboard, so that I can see my assigned work in one place.
- As a Member, I want to see overdue tasks, so that I can catch missed deadlines.
- As an Admin, I want an organization dashboard, so that I can see overall project and task status.
- As a project member, I want project statistics, so that I can see how much work is done.
- As an Owner, I want completion metrics, so that I can understand delivery over time.

## 7. Acceptance Criteria

1. **Personal tasks**
   - Given a user with assigned tasks in the current organization
   - When they open the personal dashboard
   - Then only their assigned open tasks in that organization are listed.

2. **Organization switch**
   - Given a user with tasks in Organization A and Organization B
   - When they switch to Organization B
   - Then the personal dashboard shows only Organization B work.

3. **Overdue tasks**
   - Given an open task assigned to the user with a due date of yesterday
   - When they open the personal dashboard
   - Then the task appears in the overdue list.

4. **Organization dashboard access**
   - Given a Member
   - When they open the organization dashboard
   - Then the request is denied.

5. **Admin organization dashboard**
   - Given an Admin
   - When they open the organization dashboard
   - Then project counts, task counts, and member count are shown for the current organization.

6. **Project statistics**
   - Given project statistics are enabled and a project member opens a project
   - When they view project statistics
   - Then open, completed, and overdue task counts are shown for that project.

## 8. Data Requirements

Dashboards read existing tenant-owned records:

- Organization membership
- Project
- Project membership
- Task

**Optional metric snapshot** (tenant-owned, NICE TO HAVE)

- Organization identifier
- Project identifier
- Date
- Open task count
- Completed task count
- Overdue task count

MVP can compute dashboard numbers on read.

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Get personal dashboard | Return assigned tasks, overdue tasks, upcoming due dates, and accessible projects. |
| Get organization dashboard | Return organization project, task, and member counts. |
| Get project statistics | Return task counts for one project. SHOULD HAVE |
| Get completion metrics | Return completion counts for a date range. SHOULD HAVE |

## 10. Security & Authorization

- Dashboard APIs require authentication and current organization membership.
- Personal dashboard returns only the current user's assigned work and visible projects.
- Organization dashboard requires Owner or Admin.
- Project statistics require project access.
- Dashboard queries must filter by organization identifier.
- Members must not receive organization-wide totals through personal dashboard APIs.

## 11. Out of Scope

- Custom dashboard widgets
- Cross-organization personal dashboard
- Time tracking reports
- Burndown charts in MVP
- Exportable analytics reports

## 12. Dependencies

- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- Platform statistics: [14-super-admin.md](./14-super-admin.md)
