# Dashboard Technical Design

## 1. Purpose

Implement personal and organization dashboards as defined in [PRD 12](../prds/12-dashboard-and-analytics.md). Project statistics and completion metrics come later.

## 2. Related Documents

- [PRD 12 Dashboard](../prds/12-dashboard-and-analytics.md)
- [TRD 06 Projects](./06-projects.md)
- [TRD 07 Tasks](./07-tasks.md)

## 3. Scope

MVP:

- Personal dashboard: assigned open tasks, overdue tasks, upcoming due dates, accessible projects
- Organization dashboard: project counts by status, task counts by status, member count

Later:

- Project statistics
- Completion metrics
- Charts

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `DashboardService` | Build personal and organization dashboard DTOs |
| `TaskRepository` | Assigned, overdue, and upcoming queries |
| `ProjectRepository` | Visible project lists and status counts |
| `MembershipRepository` | Member counts |

Dashboard numbers are computed on read for MVP. No snapshot table is required.

### 4.2 Personal dashboard rules

- Current organization only
- Assigned tasks for current user
- Open means status is not `done`
- Overdue means open and `dueDate` before today
- Upcoming means open and due in the next 7 days
- Projects follow visibility rules
- Archived projects excluded

### 4.3 Organization dashboard rules

- Owner or Admin only
- Counts include all organization projects and tasks
- Archived projects excluded from default counts

## 5. Data Model

Reads existing `Task`, `Project`, `ProjectMember`, and `OrganizationMember` tables.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `dashboard.personal` | Organization member | Personal dashboard |
| `dashboard.organization` | Owner or Admin | Organization dashboard |
| `dashboard.projectStats` | Project access | Project statistics, later |
| `dashboard.completion` | Owner or Admin | Completion metrics, later |

All procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Personal dashboard never returns organization-wide totals to Members.
- Organization dashboard requires Owner or Admin.
- Queries filter by resolved `organizationId`.

## 8. Frontend Design

- `/orgs/:orgSlug` personal dashboard
- Organization dashboard section or page for Owner/Admin
- Cards for overdue, upcoming, assigned tasks, and projects
- Links into project and task pages

## 9. Validation Rules

- `organizationSlug` required
- Later date-range inputs must be valid dates

## 10. Errors

| Case | Code |
| --- | --- |
| Member opens organization dashboard | `FORBIDDEN` |
| Suspended organization | `NOT_FOUND` |

## 11. Testing

- Personal dashboard returns only current user's assigned tasks in current org
- Switching org changes dashboard data
- Overdue task appears in overdue list
- Member cannot load organization dashboard
- Admin organization dashboard counts match stored records

## 12. Out of Scope for MVP

- Custom widgets
- Cross-organization dashboard
- Charts and exports

## 13. Dependencies

- Projects, tasks, RBAC
- Super Admin platform statistics are separate
