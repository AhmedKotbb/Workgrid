# Teams Technical Design

## 1. Purpose

Implement optional teams, team membership, and assigning teams to projects as defined in [PRD 05](../prds/05-teams.md).

## 2. Related Documents

- [PRD 05 Teams](../prds/05-teams.md)
- [TRD 02 Organizations](./02-organizations.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [TRD 06 Projects](./06-projects.md)

## 3. Scope

MVP:

- Create, update, delete teams
- Add and remove team members
- Assign and unassign teams on projects
- Adding a team to a project adds current team members as project members

Later:

- Auto-sync new team members to assigned projects

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `TeamService` | Team CRUD, membership, project assignment |
| `TeamRepository` | Team and team member persistence |
| `ProjectTeamRepository` | Project-team links |
| `ProjectMemberRepository` | Add project members during assignment |

### 4.2 Assign team to project

In one transaction:

1. Require Owner or Admin.
2. Load team and project in the current organization.
3. Create `ProjectTeam` if missing.
4. For each current team member, create `ProjectMember` if missing.

### 4.3 Unassign team

Delete `ProjectTeam` only. Keep existing project members.

### 4.4 Delete team

Delete team members and project-team links. Keep projects and project members.

## 5. Data Model

Uses `Team`, `TeamMember`, and `ProjectTeam`.

Constraints:

- Unique team name per organization
- Unique (`teamId`, `userId`)
- Unique (`projectId`, `teamId`)

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `team.create` | Owner or Admin | Create team |
| `team.list` | Organization member | List visible teams |
| `team.get` | Organization member with access | Get team and members |
| `team.update` | Owner or Admin | Update team |
| `team.delete` | Owner or Admin | Delete team |
| `team.addMember` | Owner or Admin | Add organization member |
| `team.removeMember` | Owner or Admin | Remove team member |
| `team.assignToProject` | Owner or Admin | Assign team and add members |
| `team.unassignFromProject` | Owner or Admin | Remove assignment |
| `team.listForProject` | Project access | List teams on a project |

All procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Owner and Admin manage teams.
- Members can list only teams they belong to.
- Team, user, and project must belong to the current organization.

## 8. Frontend Design

Pages:

- `/orgs/:orgSlug/teams`
- Team detail with members
- Project settings section for assigned teams

Behavior:

- Members see their teams
- Owner/Admin see all teams and management actions
- Assigning a team refreshes project member list

## 9. Validation Rules

- Team name: 2 to 80 characters, unique in organization
- Description: optional, max 500 characters
- Member must belong to the organization

## 10. Errors

| Case | Code |
| --- | --- |
| Member creates team | `FORBIDDEN` |
| Duplicate team name | `CONFLICT` |
| Add non-member to team | `BAD_REQUEST` |
| Cross-tenant team id | `NOT_FOUND` |

## 11. Testing

- Admin creates team; Member cannot
- Assigning a team adds current members to the project
- Unassign keeps project members
- Team from org A is hidden from org B

## 12. Out of Scope

- Nested teams
- Team roles
- Automatic membership sync after MVP team changes

## 13. Dependencies

- Organizations, RBAC, projects
