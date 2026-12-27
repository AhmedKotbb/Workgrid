# Projects Technical Design

## 1. Purpose

Implement project lifecycle, membership, status, priority, deadlines, archive, and delete as defined in [PRD 06](../prds/06-projects.md).

## 2. Related Documents

- [PRD 06 Projects](../prds/06-projects.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [TRD 05 Teams](./05-teams.md)
- [TRD 13 Billing](./13-subscriptions-and-billing.md)

## 3. Scope

MVP:

- Create, list, get, update
- Project members
- Archive, restore, permanent delete
- Free plan project limit

Later:

- Start date
- Filter projects by status and priority

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `ProjectService` | Project lifecycle and membership |
| `ProjectAccessService` | Visibility and archived checks |
| `ProjectRepository` | Project persistence |
| `ProjectMemberRepository` | Project membership persistence |
| `UsageLimitService` | Project limit check |

### 4.2 Create project

In one transaction:

1. Require organization member.
2. Check Free project limit, counting archived projects.
3. Create project with default `planning` and `medium`.
4. Add creator as project member.

### 4.3 Visibility query

- Owner/Admin: all projects in organization
- Member: projects with `ProjectMember` for current user
- Default lists exclude archived projects

### 4.4 Manage project

Update, archive, restore, and member management require Owner, Admin, or project creator who is still a project member.

Permanent delete requires Owner or Admin and `isArchived = true`. Delete removes project-owned rows.

### 4.5 Archived projects

Archived projects are readable and otherwise read-only. Task and comment writes must call `ProjectAccessService.assertProjectWritable()`.

## 5. Data Model

Uses `Project` and `ProjectMember`.

Indexes:

- `organizationId`
- (`projectId`, `userId`)

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `project.create` | Organization member | Create project |
| `project.list` | Organization member | List visible projects |
| `project.listArchived` | Organization member | List visible archived projects |
| `project.get` | Project access | Get project |
| `project.update` | Project manager | Update fields |
| `project.archive` | Project manager | Archive project |
| `project.restore` | Project manager | Restore project |
| `project.delete` | Owner or Admin | Permanently delete archived project |
| `project.listMembers` | Project access | List members |
| `project.addMember` | Project manager | Add organization member |
| `project.removeMember` | Project manager | Remove member |

All procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Member cannot open a project without membership.
- Owner/Admin can open any project in the organization.
- Project members must be organization members.
- Cross-tenant project ids return not found.

## 8. Frontend Design

Pages:

- `/orgs/:orgSlug/projects`
- `/orgs/:orgSlug/projects/:projectId`
- Project settings for members, archive, restore, delete

Behavior:

- Create project form available to all members
- Archived projects live in a separate list
- Permanent delete is available only after archive and only to Owner/Admin

## 9. Validation Rules

- Name: 2 to 120 characters
- Description: optional, max 2,000 characters
- Status: `planning`, `active`, `on_hold`, `completed`
- Priority: `low`, `medium`, `high`, `urgent`
- Deadline cannot be earlier than start date when both exist

## 10. Errors

| Case | Code |
| --- | --- |
| Project limit reached | `PRECONDITION_FAILED` |
| Member opens hidden project | `NOT_FOUND` |
| Delete non-archived project | `BAD_REQUEST` |
| Write to archived project | `BAD_REQUEST` |

## 11. Testing

- Create adds creator as member
- Member cannot see unassigned project
- Admin can see all projects
- Free org with 3 projects cannot create another
- Permanent delete fails until archive

## 12. Out of Scope

- Templates
- Public projects
- Custom statuses
- Project roles

## 13. Dependencies

- Organizations, RBAC, billing
- Teams assignment
- Tasks belong to projects
